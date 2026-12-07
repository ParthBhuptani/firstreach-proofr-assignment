import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { researchCompany, researchLocation, researchWeb } from './research.js';
import { generatePersonalizedDraft } from './email-utils.js';

const ROOT = fileURLToPath(new URL('.', import.meta.url));

async function loadLocalEnvironment() {
  try {
    const contents = await readFile(join(ROOT, '.env'), 'utf8');
    for (const line of contents.split(/\r?\n/)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const match = trimmed.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
      if (!match || process.env[match[1]]) continue;
      let value = match[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

await loadLocalEnvironment();
const PORT = Number(process.env.PORT || 4173);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

let founders = [];
try {
  founders = JSON.parse(await readFile(join(ROOT, 'data', 'founders.json'), 'utf8'));
} catch (error) {
  console.error('Could not load data/founders.json:', error);
  process.exit(1);
}

const send = (res, status, body, headers = {}) => {
  const payload = typeof body === 'string' ? body : JSON.stringify(body);
  res.writeHead(status, {
    'Content-Type': typeof body === 'string' ? 'text/plain; charset=utf-8' : 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    ...headers
  });
  res.end(payload);
};

const readBody = async (req) => {
  let raw = '';
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 1_000_000) throw new Error('Request body is too large.');
  }
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { throw new Error('Invalid JSON request body.'); }
};

const words = (value) => String(value || '')
  .toLowerCase()
  .replace(/[^a-z0-9+#.\s-]/g, ' ')
  .split(/[\s,;/|]+/)
  .filter(Boolean);

const overlap = (a, b) => {
  const left = new Set(words(a));
  const right = new Set(words(b));
  const common = [...left].filter((item) => right.has(item));
  return common.filter((item) => item.length > 2 || ['ai', 'ml', 'ui', 'ux', 'hr', 'qa'].includes(item));
};

function calculateMatch(profile, founder) {
  const profileSkills = (profile.skills || '').toLowerCase();
  const profileInterests = (profile.interests || '').toLowerCase();
  const skillMatches = overlap(profileSkills, founder.skillTags.join(' '));
  const interestMatches = overlap(profileInterests, `${founder.sector} ${founder.sectorTags.join(' ')}`);
  const skillScore = founder.skillTags.length ? Math.min(100, (skillMatches.length / Math.min(3, founder.skillTags.length)) * 100) : 0;
  const interestScore = interestMatches.length ? Math.min(100, 55 + interestMatches.length * 15) : 35;
  const experienceMatches = overlap(`${profile.projects || ''} ${profile.experience || ''} ${profile.education || ''}`, `${founder.skillTags.join(' ')} ${founder.sectorTags.join(' ')}`);
  const experienceScore = experienceMatches.length ? Math.min(100, 55 + experienceMatches.length * 15) : ((profile.projects || '').trim() ? 58 : ((profile.experience || '').trim() ? 50 : 35));
  const sectorScore = interestMatches.length ? 85 : 48;
  const locationScore = profile.locationPreference && !profile.locationPreference.toLowerCase().includes('anywhere')
    ? (founder.location.toLowerCase().includes(profile.locationPreference.toLowerCase()) ? 100 : 35)
    : 70;
  const score = Math.round(skillScore * 0.35 + interestScore * 0.25 + experienceScore * 0.20 + sectorScore * 0.10 + locationScore * 0.10);

  const reasons = [];
  if (skillMatches.length) reasons.push(`Your ${skillMatches.slice(0, 2).join(' and ')} background overlaps with the company's product and engineering focus.`);
  if (experienceMatches.length) reasons.push(`Your listed project or experience context includes ${experienceMatches.slice(0, 2).join(' and ')}, which is relevant to this company's work.`);
  if (interestMatches.length) reasons.push(`The ${founder.sector.toLowerCase()} space aligns with your stated interests.`);
  if (!reasons.length) reasons.push(`This is a ${founder.sector.toLowerCase()} company in your India-focused founder discovery list. Review its work to decide whether it fits your goals.`);
  return { ...founder, matchScore: Math.min(99, Math.max(25, score)), reasons, matchedSkills: skillMatches.slice(0, 4), matchedInterests: interestMatches.slice(0, 4) };
}


const server = http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); }
  catch { return send(res, 400, { error: 'Invalid URL path.' }); }

  if (req.method === 'GET' && pathname === '/api/health') {
    const configuredSearchProviders = [process.env.SERPER_API_KEY ? 'Google Search via Serper' : '', process.env.TAVILY_API_KEY ? 'Tavily' : '', process.env.FIRSTREACH_SEARX_URL ? 'Configured SearXNG' : ''].filter(Boolean);
    return send(res, 200, { ok: true, name: 'FirstReach API', founderCount: founders.length, configuredSearchProviders, hasReliableSearchProvider: Boolean(process.env.SERPER_API_KEY || process.env.TAVILY_API_KEY) });
  }
  if (req.method === 'GET' && pathname === '/api/founders') {
    return send(res, 200, founders);
  }
  if (req.method === 'POST' && pathname === '/api/research/web') {
    try {
      const { query, mode = 'all' } = await readBody(req);
      const result = await researchWeb(query, mode);
      return send(res, 200, result);
    } catch (error) {
      const message = error.message || 'Public web search failed.';
      return send(res, /Enter a company|location to search/i.test(message) ? 422 : 503, { error: message });
    }
  }
  if (req.method === 'POST' && pathname === '/api/research/company') {
    try {
      const { query } = await readBody(req);
      const result = await researchCompany(query);
      return send(res, 200, result);
    } catch (error) {
      return send(res, 422, { error: error.message || 'Company research failed.' });
    }
  }
  if (req.method === 'POST' && pathname === '/api/research/location') {
    try {
      const { location } = await readBody(req);
      const result = await researchLocation(location);
      return send(res, 200, result);
    } catch (error) {
      return send(res, 422, { error: error.message || 'Location research failed.' });
    }
  }
  if (req.method === 'POST' && pathname === '/api/matches') {
    try {
      const payload = await readBody(req);
      const profile = payload.profile || payload;
      const supplied = Array.isArray(payload.founders) ? payload.founders.slice(0, 100) : founders;
      const safeFounders = supplied.filter(item => item && typeof item.id === 'string' && typeof item.name === 'string' && typeof item.company === 'string').map(item => ({
        ...item,
        skillTags: Array.isArray(item.skillTags) ? item.skillTags : [],
        sectorTags: Array.isArray(item.sectorTags) ? item.sectorTags : []
      }));
      const ranked = safeFounders.map(founder => calculateMatch(profile, founder)).sort((a, b) => b.matchScore - a.matchScore);
      return send(res, 200, ranked);
    } catch (error) {
      return send(res, 400, { error: error.message });
    }
  }
  if (req.method === 'POST' && pathname === '/api/generate') {
    try {
      const { profile = {}, founderId, founder: suppliedFounder, tone = 'warm' } = await readBody(req);
      const founder = (suppliedFounder && typeof suppliedFounder.id === 'string')
        ? suppliedFounder
        : founders.find(item => item.id === founderId);
      if (!founder) return send(res, 404, { error: 'Founder not found.' });
      if (!profile.name || !profile.skills) return send(res, 400, { error: 'Complete your profile name and skills before generating a draft.' });
      return send(res, 200, generatePersonalizedDraft(profile, founder, tone));
    } catch (error) {
      return send(res, 400, { error: error.message });
    }
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return send(res, 405, { error: 'Method not allowed.' }, { Allow: 'GET, HEAD, POST' });
  }

  const relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const segments = relative.split(/[\\/]+/).filter(Boolean);
  if (segments.some(segment => segment.toLowerCase() === '.env' || segment.toLowerCase().startsWith('.env.') || segment === '.git' || segment === 'node_modules')) {
    return send(res, 404, 'Not found');
  }
  const filePath = resolve(ROOT, relative);
  const rootPrefix = ROOT.endsWith(sep) ? ROOT : `${ROOT}${sep}`;
  if (filePath !== ROOT && !filePath.startsWith(rootPrefix)) return send(res, 403, 'Forbidden');
  try {
    const content = await readFile(filePath);
    res.writeHead(200, {
      'Content-Type': MIME[extname(filePath)] || 'application/octet-stream',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': extname(filePath) === '.html' ? 'no-cache' : 'public, max-age=300'
    });
    return req.method === 'HEAD' ? res.end() : res.end(content);
  } catch {
    return send(res, 404, 'Not found');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`FirstReach is running at http://localhost:${PORT}`);
});
