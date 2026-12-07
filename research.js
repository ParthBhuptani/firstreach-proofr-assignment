import { lookup } from 'node:dns/promises';
import { resolveMx } from 'node:dns/promises';
import { isIP } from 'node:net';

const USER_AGENT = 'FirstReachResearch/1.1 (student assignment; source-backed public company research)';
const WIKIDATA_API = 'https://www.wikidata.org/w/api.php';
const WDQS_ENDPOINT = 'https://query-next.wikidata.org/sparql';
const CACHE_TTL_MS = 30 * 60 * 1000;
const researchCache = new Map();
const mxCache = new Map();

function cleanText(value = '') {
  return String(value)
    .replace(/&amp;/gi, '&').replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
}

function slug(value = '') {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'company';
}

function getClaimValues(entity, property) {
  return (entity?.claims?.[property] || [])
    .map(claim => claim?.mainsnak?.datavalue?.value)
    .filter(Boolean);
}

function getItemIds(entity, property) {
  return getClaimValues(entity, property).map(value => value?.id).filter(value => /^Q\d+$/.test(value || ''));
}

function getStringValues(entity, property) {
  return getClaimValues(entity, property).filter(value => typeof value === 'string');
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 12000) {
  const response = await fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
    headers: {
      'User-Agent': USER_AGENT,
      'Accept': options.headers?.Accept || 'application/json,text/html;q=0.9,*/*;q=0.5',
      ...options.headers
    }
  });
  return response;
}

async function getJson(url, options = {}) {
  const response = await fetchWithTimeout(url, options);
  if (!response.ok) throw new Error(`Research source returned HTTP ${response.status}.`);
  return response.json();
}

async function wikidataSearch(query) {
  const url = new URL(WIKIDATA_API);
  url.searchParams.set('action', 'wbsearchentities');
  url.searchParams.set('search', query);
  url.searchParams.set('language', 'en');
  url.searchParams.set('uselang', 'en');
  url.searchParams.set('type', 'item');
  url.searchParams.set('limit', '8');
  url.searchParams.set('format', 'json');
  const data = await getJson(url);
  return Array.isArray(data.search) ? data.search : [];
}

async function wikidataEntities(ids) {
  const cleanIds = [...new Set(ids.filter(id => /^Q\d+$/.test(id || '')))].slice(0, 50);
  if (!cleanIds.length) return {};
  const url = new URL(WIKIDATA_API);
  url.searchParams.set('action', 'wbgetentities');
  url.searchParams.set('ids', cleanIds.join('|'));
  url.searchParams.set('props', 'labels|descriptions|claims');
  url.searchParams.set('languages', 'en');
  url.searchParams.set('format', 'json');
  const data = await getJson(url);
  return data.entities || {};
}

function chooseCompanyCandidate(results, query) {
  const normalizedQuery = query.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const candidates = results.map(item => {
    const label = String(item.label || '').toLowerCase();
    const description = String(item.description || '').toLowerCase();
    let score = 0;
    if (label === normalizedQuery) score += 100;
    else if (label.includes(normalizedQuery) || normalizedQuery.includes(label)) score += 50;
    if (/company|business|software|technology|startup|corporation|enterprise|manufacturer|platform|bank|firm/.test(description)) score += 25;
    if (/human|film|song|book|school|university|city|village|district/.test(description)) score -= 80;
    return { ...item, score };
  }).sort((a, b) => b.score - a.score);
  return candidates[0]?.score > 0 ? candidates[0] : null;
}

async function resolveCompanyEntity(query) {
  const results = await wikidataSearch(query);
  const candidate = chooseCompanyCandidate(results, query);
  if (!candidate) return null;
  const entities = await wikidataEntities([candidate.id]);
  const entity = entities[candidate.id];
  if (!entity || entity.missing !== undefined) return null;
  const founderIds = getItemIds(entity, 'P112');
  const hqIds = getItemIds(entity, 'P159');
  const industryIds = getItemIds(entity, 'P452');
  const related = await wikidataEntities([...founderIds, ...hqIds, ...industryIds]);
  const labelOf = id => related[id]?.labels?.en?.value || id;
  return {
    qid: candidate.id,
    name: entity.labels?.en?.value || candidate.label,
    description: entity.descriptions?.en?.value || candidate.description || '',
    website: getStringValues(entity, 'P856')[0] || '',
    hq: hqIds.map(labelOf).join(', '),
    founders: founderIds.map(id => ({
      id,
      name: labelOf(id),
      description: related[id]?.descriptions?.en?.value || ''
    })),
    industries: industryIds.map(labelOf),
    sourceUrl: `https://www.wikidata.org/wiki/${candidate.id}`
  };
}

function isPrivateIPv4(address) {
  const parts = address.split('.').map(Number);
  if (parts.length !== 4 || parts.some(part => !Number.isInteger(part) || part < 0 || part > 255)) return true;
  const [a, b] = parts;
  return a === 0 || a === 10 || a === 127 || a >= 224 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && (b === 0 || b === 168)) ||
    (a === 198 && (b === 18 || b === 19));
}

function isPublicAddress(address) {
  const version = isIP(address);
  if (version === 4) return !isPrivateIPv4(address);
  if (version === 6) {
    const lower = address.toLowerCase();
    if (lower.startsWith('::ffff:')) {
      const mapped = lower.slice(7);
      return isIP(mapped) === 4 && !isPrivateIPv4(mapped);
    }
    // Permit global unicast only; block loopback, link-local, unique-local and multicast.
    return /^2[0-9a-f]{3}:/i.test(lower);
  }
  return false;
}

async function validatePublicHost(hostname) {
  const host = hostname.toLowerCase().replace(/^\[|\]$/g, '');
  if (!host || host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) {
    throw new Error('Please enter a public company website, not a local or private address.');
  }
  if (isIP(host)) throw new Error('Enter a company domain name rather than an IP address.');
  let addresses;
  try { addresses = await lookup(host, { all: true, verbatim: true }); }
  catch { throw new Error('The company website domain could not be resolved. Check the URL and try again.'); }
  if (!addresses.length || addresses.some(item => !isPublicAddress(item.address))) {
    throw new Error('That website does not resolve to a public address, so it cannot be researched.');
  }
}

function normalizeWebsite(value) {
  let url;
  try { url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`); }
  catch { throw new Error('Enter a valid company website, such as example.com.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || !url.hostname) {
    throw new Error('Only public HTTP or HTTPS company websites are supported.');
  }
  if (url.port && !['80', '443'].includes(url.port)) throw new Error('Only standard website ports are supported.');
  url.hash = '';
  url.search = '';
  return url;
}

async function readLimited(response, maxBytes = 850_000) {
  const declared = Number(response.headers.get('content-length') || 0);
  if (declared > maxBytes) throw new Error('The company page is too large to inspect safely.');
  if (!response.body) return '';
  const reader = response.body.getReader();
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error('The company page exceeded the research size limit.');
    }
    chunks.push(value);
  }
  const combined = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) { combined.set(chunk, offset); offset += chunk.byteLength; }
  return new TextDecoder('utf-8', { fatal: false }).decode(combined);
}


async function loadRobotsRules(website) {
  const base = normalizeWebsite(website);
  const robotsUrl = new URL('/robots.txt', base);
  await validatePublicHost(robotsUrl.hostname);
  try {
    const response = await fetchWithTimeout(robotsUrl, { redirect: 'manual', headers: { Accept: 'text/plain' } }, 5000);
    if (response.status === 404 || response.status === 410) return [];
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const target = response.headers.get('location');
      if (!target) return [{ agent: '*', path: '/', allow: false }];
      const redirected = normalizeWebsite(new URL(target, robotsUrl).toString());
      const sameDomainRedirect = redirected.hostname.replace(/^www\./i, '') === base.hostname.replace(/^www\./i, '');
      if (!sameDomainRedirect) return [{ agent: '*', path: '/', allow: false }];
      await validatePublicHost(redirected.hostname);
      const redirectedResponse = await fetchWithTimeout(redirected, { redirect: 'manual', headers: { Accept: 'text/plain' } }, 5000);
      if (redirectedResponse.status === 404 || redirectedResponse.status === 410) return [];
      if (!redirectedResponse.ok) return [{ agent: '*', path: '/', allow: false }];
      return parseRobots(await readLimited(redirectedResponse, 100_000));
    }
    if (!response.ok) return [{ agent: '*', path: '/', allow: false }];
    return parseRobots(await readLimited(response, 100_000));
  } catch {
    // Fail closed when robots.txt cannot be checked: do not automate a crawl that cannot be checked.
    return [{ agent: '*', path: '/', allow: false }];
  }
}

export function parseRobots(text) {
  const groups = [];
  let current = null;
  for (const rawLine of String(text || '').split(/\r?\n/)) {
    const line = rawLine.split('#')[0].trim();
    if (!line) continue;
    const agent = line.match(/^user-agent:\s*(.+)$/i);
    if (agent) {
      if (!current || current.hasRules) { current = { agents: [], rules: [], hasRules: false }; groups.push(current); }
      current.agents.push(agent[1].trim().toLowerCase());
      continue;
    }
    const rule = line.match(/^(allow|disallow):\s*(.*)$/i);
    if (rule && current) {
      current.hasRules = true;
      if (rule[2]) current.rules.push({ path: rule[2].trim(), allow: rule[1].toLowerCase() === 'allow' });
    }
  }
  const selectedGroups = groups.filter(group => group.agents.includes('*') || group.agents.includes('firstreachresearch'));
  return selectedGroups.flatMap(group => group.rules);
}

export function isRobotsAllowed(rules, url) {
  const path = `${url.pathname}${url.search}`;
  let winner = null;
  for (const rule of rules) {
    if (!rule.path) continue;
    const pattern = rule.path.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*');
    let matches = false;
    try { matches = new RegExp(`^${pattern}`).test(path); } catch { /* ignore malformed rules */ }
    if (!matches) continue;
    const specificity = rule.path.replace(/\*/g, '').length;
    if (!winner || specificity > winner.specificity || (specificity === winner.specificity && rule.allow)) {
      winner = { specificity, allow: rule.allow };
    }
  }
  return winner ? winner.allow : true;
}

async function safeFetchHtml(startUrl) {
  let url = normalizeWebsite(startUrl);
  for (let redirects = 0; redirects <= 3; redirects += 1) {
    await validatePublicHost(url.hostname);
    const response = await fetchWithTimeout(url, { redirect: 'manual', headers: { Accept: 'text/html,application/xhtml+xml' } }, 8000);
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      if (!location || redirects === 3) throw new Error('The company website redirected too many times.');
      const target = normalizeWebsite(new URL(location, url).toString());
      const redirectRules = await loadRobotsRules(target);
      if (!isRobotsAllowed(redirectRules, target)) throw new Error('The redirected company website disallows automated access in robots.txt.');
      url = target;
      continue;
    }
    if (!response.ok) throw new Error(`The company website returned HTTP ${response.status}.`);
    const contentType = response.headers.get('content-type') || '';
    if (!/text\/html|application\/xhtml\+xml/i.test(contentType)) throw new Error('The company website did not return an HTML page.');
    return { url: url.toString(), html: await readLimited(response) };
  }
  throw new Error('Could not safely reach the company website.');
}

export function extractEmails(html) {
  const found = new Set();
  const mailto = [...html.matchAll(/href\s*=\s*["']mailto:([^"'?#\s]+)/gi)].map(match => match[1]);
  const visibleText = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ');
  const decoded = visibleText
    .replace(/&#64;|&commat;/gi, '@').replace(/&#46;|&period;/gi, '.')
    .replace(/\s*\[at\]\s*|\s*\(at\)\s*/gi, '@').replace(/\s*\[dot\]\s*|\s*\(dot\)\s*/gi, '.');
  const matches = [...decoded.matchAll(/[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+/gi)].map(match => match[0]);
  for (const raw of [...mailto, ...matches]) {
    const email = raw.replace(/[),.;:]+$/g, '').trim().toLowerCase();
    if (email.length > 254 || email.includes('example.') || email.includes('yourdomain') || email.endsWith('.png') || email.endsWith('.jpg')) continue;
    if (/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(email)) found.add(email);
  }
  return [...found];
}

function extractPageLinks(html, baseUrl) {
  const links = [];
  const anchorRegex = /<a\b[^>]*href\s*=\s*(["'])(.*?)\1[^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of html.matchAll(anchorRegex)) {
    const href = match[2].trim();
    const label = cleanText(match[3]);
    if (!href || href.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(href)) continue;
    let url;
    try { url = new URL(href, baseUrl); } catch { continue; }
    if (url.origin !== new URL(baseUrl).origin) continue;
    if (!['http:', 'https:'].includes(url.protocol)) continue;
    const marker = `${url.pathname} ${label}`.toLowerCase();
    if (!/(contact|about|team|founder|leadership|career|jobs|work-with-us|join-us|people)/.test(marker)) continue;
    if (/\.(pdf|png|jpe?g|svg|zip|docx?)($|\?)/i.test(url.pathname)) continue;
    url.hash = '';
    if (!links.some(item => item.url === url.toString())) links.push({ url: url.toString(), label: label || url.pathname });
  }
  const priority = link => /career|jobs|join|work-with-us|talent/.test(`${link.url} ${link.label}`.toLowerCase()) ? 0 : /founder|leadership|team|people/.test(`${link.url} ${link.label}`.toLowerCase()) ? 1 : /contact/.test(`${link.url} ${link.label}`.toLowerCase()) ? 2 : 3;
  return links.sort((a, b) => priority(a) - priority(b)).slice(0, 3);
}


function founderNameNearEmail(html, email, founders) {
  const text = cleanText(html).toLowerCase();
  const at = text.indexOf(email.toLowerCase());
  const context = at >= 0 ? text.slice(Math.max(0, at - 220), at + email.length + 220) : '';
  return founders.find(founder => {
    const parts = founder.name.toLowerCase().split(/\s+/).filter(part => part.length > 2);
    const fullName = founder.name.toLowerCase();
    const emailLocal = email.split('@')[0].toLowerCase();
    const nameInContext = context.includes(fullName) || (parts.length > 1 && parts.every(part => context.includes(part)));
    const nameInAddress = parts.length > 1 && (emailLocal.includes(parts[0]) && emailLocal.includes(parts.at(-1)));
    return nameInContext || nameInAddress;
  }) || null;
}

async function mxStatus(email) {
  const domain = email.split('@')[1]?.toLowerCase();
  if (!domain) return 'not-checked';
  if (mxCache.has(domain)) return mxCache.get(domain);
  let result = 'not-established';
  let timer;
  try {
    const records = await Promise.race([resolveMx(domain), new Promise((_, reject) => { timer = setTimeout(() => reject(new Error('MX lookup timed out')), 2500); })]);
    result = records.length ? 'mx-records-found-domain-only' : 'no-mx-record-found';
  } catch { result = 'mx-lookup-unavailable'; }
  finally { if (timer) clearTimeout(timer); }
  mxCache.set(domain, result);
  return result;
}

async function inspectOfficialWebsite(website, founders = []) {
  const contacts = new Map();
  const pages = [];
  let homepage;
  try {
    const robots = await loadRobotsRules(website);
    const initialUrl = normalizeWebsite(website);
    if (!isRobotsAllowed(robots, initialUrl)) {
      throw new Error('The company website robots.txt disallows automated access to its homepage. No pages were crawled.');
    }
    homepage = await safeFetchHtml(website);
    pages.push({ ...homepage, label: 'Official company homepage' });
    const effectiveRobots = homepage.url ? await loadRobotsRules(homepage.url) : robots;
    homepage.robots = effectiveRobots;
  } catch (error) {
    return { contacts: [], careersUrl: '', websiteTitle: '', pagesChecked: [], warning: error.message };
  }
  const links = extractPageLinks(homepage.html, homepage.url);
  const careersUrl = links.find(link => /career|jobs|join|work-with-us|talent/.test(`${link.url} ${link.label}`.toLowerCase()))?.url || '';
  for (const link of links) {
    try {
      const robots = homepage.robots || [];
      if (!isRobotsAllowed(robots, new URL(link.url))) continue;
      const page = await safeFetchHtml(link.url);
      pages.push({ ...page, label: link.label || new URL(page.url).pathname });
    } catch { /* A blocked or unavailable secondary page should not stop other research. */ }
  }
  const titleMatch = homepage.html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const websiteTitle = titleMatch ? cleanText(titleMatch[1]) : '';
  for (const page of pages) {
    const emails = extractEmails(page.html);
    for (const address of emails) {
      const matchedFounder = founderNameNearEmail(page.html, address, founders);
      const kind = matchedFounder ? 'founder' : (/career|jobs|join|work-with-us|talent|recruit/.test(`${page.url} ${page.label}`.toLowerCase()) || /^(careers?|jobs?|hiring|talent|hr|recruitment)([._+-].*)?$/.test(address.split('@')[0]) ? 'careers' : 'company');
      const current = contacts.get(address);
      if (!current || (kind === 'founder' && current.kind !== 'founder')) {
        contacts.set(address, {
          address,
          kind,
          founderName: matchedFounder?.name || '',
          sourceUrl: page.url,
          sourceLabel: page.label || 'Official company website',
          publicationStatus: 'published-on-official-site'
        });
      }
    }
  }
  const resultContacts = [];
  for (const contact of contacts.values()) {
    resultContacts.push({ ...contact, mxStatus: await mxStatus(contact.address) });
  }
  return {
    contacts: resultContacts,
    careersUrl,
    websiteTitle,
    pagesChecked: pages.map(page => ({ url: page.url, label: page.label })),
    warning: ''
  };
}

function normalizeRecord(company, founder, contacts, researchMeta = {}) {
  const companyName = company.name || researchMeta.name || 'Company';
  const founderName = founder?.name || 'Company team';
  const founderContact = contacts.find(contact => contact.kind === 'founder' && (!contact.founderName || contact.founderName === founderName));
  const companyContacts = contacts.filter(contact => contact.kind !== 'founder');
  const founderDesc = founder?.description || '';
  const sector = company.industries?.[0] || sectorFromDescription(company.description);
  return {
    id: `live-${slug(companyName)}-${slug(founder?.id || founderName)}`,
    name: founderName,
    role: founder ? 'Founder (Wikidata record)' : 'Founder details not listed in source',
    company: companyName,
    sector,
    location: company.hq || 'India / location not listed',
    summary: company.description || 'Company listing found in Wikidata. Review its official website for current product and hiring information.',
    companyUrl: company.website || '',
    founderUrl: founder ? `https://www.wikidata.org/wiki/${founder.id}` : company.sourceUrl || '',
    sourceLabel: company.qid ? 'Wikidata company and founder record' : 'Official company website',
    sourceType: company.qid ? 'Open knowledge graph (Wikidata)' : 'User-supplied official website',
    skillTags: [sector, ...(company.industries || [])].filter(Boolean),
    sectorTags: [sector, companyName].filter(Boolean),
    email: founderContact?.address || '',
    emailStatus: founderContact?.publicationStatus || 'not-found-on-official-site',
    emailNote: founderContact ? 'This address was published on the official company website and was associated with the founder name. MX records were checked at the domain level only; mailbox delivery was not tested.' : 'No founder-specific address was found on the official pages inspected. No address has been guessed.',
    emailSourceUrl: founderContact?.sourceUrl || '',
    emailSourceLabel: founderContact?.sourceLabel || '',
    companyContacts,
    careersUrl: researchMeta.careersUrl || '',
    background: founderDesc || 'No separate founder biography was available in the Wikidata record. Open the source to review the available information.',
    backgroundSourceUrl: founder ? `https://www.wikidata.org/wiki/${founder.id}` : company.sourceUrl || '',
    backgroundSourceLabel: 'Wikidata founder record',
    liveLookup: true,
    researchSource: company.sourceUrl || 'Official company website',
    pagesChecked: researchMeta.pagesChecked || []
  };
}

function sectorFromDescription(description = '') {
  const value = description.toLowerCase();
  if (/artificial intelligence|machine learning|language model|generative ai/.test(value)) return 'AI & Technology';
  if (/software|developer|cloud|technology|saas/.test(value)) return 'Software & SaaS';
  if (/finance|payment|bank|investment/.test(value)) return 'Fintech';
  if (/education|learning|school/.test(value)) return 'Education';
  if (/health|medical|biotech/.test(value)) return 'Health technology';
  if (/electric|mobility|vehicle|automotive/.test(value)) return 'Mobility';
  return 'Technology / Other';
}

function cacheGet(key) {
  const value = researchCache.get(key);
  if (!value) return null;
  if (Date.now() - value.savedAt > CACHE_TTL_MS) { researchCache.delete(key); return null; }
  return value.data;
}
function cacheSet(key, data) { researchCache.set(key, { savedAt: Date.now(), data }); }



// Public-web discovery. Search engines surface public pages; FirstReach never logs into
// or crawls LinkedIn, Google Search, job-board accounts, or private member data.
const DEFAULT_SEARX_INSTANCES = [
  'https://priv.au',
  'https://searx.tiekoetter.com',
  'https://baresearch.org'
];

function decodeSearchUrl(raw = '') {
  let value = String(raw).trim();
  try {
    if (value.startsWith('//')) value = `https:${value}`;
    const parsed = new URL(value, 'https://duckduckgo.com');
    const redirect = parsed.searchParams.get('uddg');
    // URLSearchParams already decodes the redirect target once. Avoid double-decoding it.
    if (redirect) value = redirect;
  } catch { /* keep original value */ }
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    if (/(^|\.)duckduckgo\.com$/i.test(url.hostname)) return '';
    url.hash = '';
    return url.toString();
  } catch { return ''; }
}

export function classifySearchUrl(input = '') {
  let host = '';
  try { host = new URL(input).hostname.replace(/^www\./i, '').toLowerCase(); } catch { return 'web'; }
  if ((host === 'echai.ventures' || host.endsWith('.echai.ventures')) && (/\/founders\//i.test(input) || /\/speakers\//i.test(input))) return 'founder-directory-profile';
  if (host === 'aipost.in' && /\/people\//i.test(input)) return 'founder-directory-profile';
  if (host === 'linkedin.com' || host.endsWith('.linkedin.com')) {
    if (/\/in\//i.test(input)) return 'linkedin-profile';
    if (/\/(?:jobs|job)\//i.test(input)) return 'careers';
    return 'linkedin';
  }
  if (/wellfound\.com/.test(host) && /\/jobs?\//i.test(input)) return 'careers';
  if (/ycombinator\.com/.test(host) && /\/companies\//i.test(input)) return 'startup-directory';
  if (/jobs\.ashbyhq\.com|greenhouse\.io|lever\.co|naukri\.com|internshala\.com|indeed\.com|workatastartup\.com|cutshort\.io|instahyre\.com|hirist\.com|wellfound\.com/.test(host)) return 'careers';
  if (/inc42\.com|yourstory\.com|entrackr\.com|techcrunch\.com|economictimes\.indiatimes\.com|vccircle\.com/.test(host)) return 'news-directory';
  if (/echai\.ventures/.test(host) && /\/(?:ahmedabad|bengaluru|mumbai|pune|surat|india)\//i.test(input)) return 'startup-directory';
  return 'company-web';
}

export function searchQueryPlan(query, mode = 'all') {
  const safe = query.replace(/["\\]/g, ' ').replace(/\s+/g, ' ').trim();
  const citySlug = slug(safe);
  if (mode === 'location') return [
    `Indian startup founders and co-founders based in ${safe}; technology companies, SaaS startups and AI startups with official websites`,
    `site:echai.ventures/founders "${safe}" founder OR co-founder OR CEO`,
    `site:echai.ventures/${citySlug}/people founders startups companies ${safe}`,
    `site:linkedin.com/in founder OR co-founder OR CEO startup ${safe} India`,
    `site:aipost.in/people founder startup ${safe} India AI technology`
  ];
  if (mode === 'industry') return [
    `Indian ${safe} startups founders co-founders CEOs company websites`,
    `site:echai.ventures/founders ${safe} founder OR co-founder`,
    `site:linkedin.com/in founder OR co-founder ${safe} startup India`,
    `India ${safe} startup companies accelerator portfolio founders official websites`,
    `site:aipost.in/people ${safe} founder India startup`
  ];
  if (mode === 'company') return [
    `"${safe}" founder co-founder CEO leadership team official company`,
    `site:echai.ventures/founders "${safe}" founder OR co-founder`,
    `site:linkedin.com/in "${safe}" founder OR co-founder OR CEO OR CTO`,
    `"${safe}" official website about team leadership careers contact`,
    `"${safe}" founder interview company profile India`
  ];
  if (mode === 'careers') return [
    `${safe} jobs careers hiring vacancies India`,
    `site:wellfound.com/jobs OR site:jobs.ashbyhq.com OR site:boards.greenhouse.io OR site:jobs.lever.co ${safe}`,
    `site:linkedin.com/jobs ${safe}`,
    `site:naukri.com OR site:internshala.com OR site:cutshort.io OR site:instahyre.com ${safe} jobs`
  ];
  return [
    `Indian startup founders co-founders CEOs ${safe} company websites`,
    `site:echai.ventures/founders ${safe} founder OR co-founder`,
    `site:linkedin.com/in founder OR co-founder startup ${safe} India`,
    `Indian startup ecosystem ${safe} founders companies accelerator portfolio`,
    `site:aipost.in/people startup founder ${safe} India`
  ];
}

const JOB_AGGREGATOR_DOMAINS = [
  'workindia.in', 'internshala.com', 'naukri.com', 'indeed.com',
  'glassdoor.co.in', 'shine.com', 'foundit.in'
];

function scoreResearchResult(item, query, mode) {
  const text = `${item.title} ${item.snippet} ${item.company} ${item.role}`.toLowerCase();
  let score = 0;
  if (item.type === 'linkedin-profile') score += item.isFounderCandidate ? 120 : 65;
  if (item.type === 'founder-directory-profile') score += item.isFounderCandidate ? 145 : 55;
  if (item.type === 'startup-directory') score += 75;
  if (item.type === 'company-web') score += 38;
  if (item.type === 'news-directory') score += 48;
  if (item.type === 'linkedin') score += 32;
  if (item.type === 'careers') score += mode === 'careers' ? 85 : -90;
  if (/founder|co-founder|cofounder|chief executive|\bceo\b|founding team/.test(text)) score += 34;
  if (/startup|venture|saas|technology|artificial intelligence|\bAI\b/.test(text)) score += 18;
  if (/job alert|apply online|vacancies|part time jobs|work from home jobs|jobs in .{2,40} vacancies/.test(text)) score -= 65;
  if (JOB_AGGREGATOR_DOMAINS.some(domain => item.domain === domain || item.domain.endsWith(`.${domain}`)) && mode !== 'careers') score -= 100;
  if (mode === 'location' || mode === 'industry') {
    if (item.type === 'linkedin-profile' && item.isFounderCandidate) score += 35;
    if (item.type === 'careers') score -= 100;
  }
  const tokens = query.toLowerCase().split(/[^a-z0-9]+/).filter(token => token.length > 2);
  const matched = tokens.filter(token => text.includes(token));
  score += Math.min(20, matched.length * 4);
  return score;
}

function extractLinkedInFacts(title, snippet) {
  const cleanTitle = cleanText(title).replace(/\s*\|\s*LinkedIn\s*$/i, '').trim();
  const parts = cleanTitle.split(/\s+[–—|·-]\s+/).map(part => part.trim()).filter(Boolean);
  const personName = (parts[0] || '').replace(/^View\s+/i, '').replace(/'s profile$/i, '').trim();
  const titleContext = parts.slice(1).join(' · ').replace(/\s+/g, ' ').trim();
  const context = `${titleContext} ${snippet}`.replace(/\s+/g, ' ').trim();
  const roleMatch = context.match(/\b(co[- ]?founder|founder|chief executive officer|chief technology officer|chief product officer|CEO|CTO|CPO|managing director|owner|founding engineer|founding partner)\b/i);
  const role = roleMatch ? roleMatch[0].replace(/\bco[- ]?founder\b/i, 'Co-founder').replace(/\bfounder\b/i, 'Founder') : 'Professional profile — role to verify';
  const companyContext = titleContext || snippet;
  const companyMatch = companyContext.match(/\b(?:at|@|of)\s+(.+?)(?=\s*(?:\||·|,|;|\.|$))/i);
  const company = companyMatch?.[1]?.trim().replace(/[.,;]+$/, '') || '';
  const founderRole = Boolean(roleMatch && /founder|chief executive|\bCEO\b|managing director|owner/i.test(roleMatch[0]));
  return { personName, role, company, isFounderCandidate: founderRole };
}

function extractFounderDirectoryFacts(title, snippet) {
  const cleanTitle = cleanText(title)
    .replace(/\s*[–—|·-]\s*(?:eChai(?: Ventures)?|AI Post(?: India)?)\s*$/i, '')
    .replace(/\s*[–—|·-]\s*(?:speaker profile|founder profile)\s*$/i, '')
    .trim();
  const titleParts = cleanTitle.split(/\s+[–—|·]\s+/).map(part => part.trim()).filter(Boolean);
  const personName = (titleParts[0] || cleanTitle).replace(/^(?:image:\s*)/i, '').trim();
  const context = `${cleanTitle} ${snippet}`.replace(/\s+/g, ' ').trim();
  const roleMatch = context.match(/\b(co[- ]?founder|cofounder|founder|chief executive officer|chief technology officer|chief business officer|CEO|CTO|CBO|managing director)\b/i);
  const isFounderCandidate = Boolean(roleMatch && /founder|chief executive|\bCEO\b|managing director/i.test(roleMatch[0]));
  let role = roleMatch ? roleMatch[0].replace(/cofounder/i, 'Co-Founder').replace(/co[- ]?founder/i, 'Co-Founder').replace(/^founder$/i, 'Founder') : 'Founder — review source';
  const segments = context.split(/[·|]/).map(part => part.trim()).filter(Boolean);
  const roleSegmentIndex = segments.findIndex(part => /\b(co[- ]?founder|cofounder|founder)\b/i.test(part));
  let company = '';
  if (roleSegmentIndex >= 0 && segments[roleSegmentIndex + 1]) {
    company = segments[roleSegmentIndex + 1]
      .replace(/\b(?:pre[- ]?seed|seed|series\s+[a-z]|profitable|bootstrapped|in\s+(?:AI|SaaS|healthtech|fintech|edtech|deeptech|deep tech).*)\b[\s\S]*$/i, '')
      .replace(/\bBuilding\b[\s\S]*$/i, '')
      .trim();
  }
  if (!company) {
    const atMatch = context.match(/\b(?:at|for)\s+([A-Z][A-Za-z0-9.&' -]{1,65}?)(?=\s*(?:[.|,;]|building|based|in\s+(?:Ahmedabad|India|Surat|Pune|Bengaluru)|$))/);
    if (atMatch) company = atMatch[1].trim();
  }
  company = company.replace(/\s+(?:pre[- ]?seed|seed|profitable|bootstrapped)$/i, '').replace(/[.,;:]+$/, '').trim();
  return { personName, role, company, isFounderCandidate };
}

export function normalizeWebResult(item, query, provider = 'Public web search') {
  const url = decodeSearchUrl(item.url || item.href || item.link || '');
  if (!url) return null;
  const title = cleanText(item.title || item.name || 'Untitled result').slice(0, 240) || new URL(url).hostname;
  const snippet = cleanText(item.content || item.snippet || item.description || item.body || '').slice(0, 1400);
  const type = classifySearchUrl(url);
  const domain = new URL(url).hostname.replace(/^www\./i, '');
  const emptyFacts = { personName: '', role: '', company: '', isFounderCandidate: false };
  const personFacts = type === 'linkedin-profile'
    ? extractLinkedInFacts(title, snippet)
    : type === 'founder-directory-profile'
      ? extractFounderDirectoryFacts(title, snippet)
      : emptyFacts;
  const linkedinUrl = type === 'linkedin-profile' ? url : '';
  return {
    id: `web-${Buffer.from(url).toString('base64url').slice(0, 36)}`,
    title,
    snippet,
    url,
    domain,
    type,
    typeLabel: ({
      'linkedin-profile': personFacts.isFounderCandidate ? 'Founder profile' : 'Professional profile',
      'founder-directory-profile': personFacts.isFounderCandidate ? 'Founder directory profile' : 'People directory profile',
      linkedin: 'LinkedIn page', careers: 'Jobs / careers', 'startup-directory': 'Startup directory',
      'news-directory': 'Startup news / ecosystem', 'company-web': 'Company / ecosystem source', web: 'Web result'
    })[type] || 'Web result',
    provider,
    query,
    personName: personFacts.personName,
    role: personFacts.role,
    company: personFacts.company,
    isFounderCandidate: personFacts.isFounderCandidate,
    linkedinUrl,
    founderUrl: type === 'founder-directory-profile' ? url : '',
    relevanceScore: Number.isFinite(item.score) ? item.score : null
  };
}

export function parseSearxHtml(html, query, provider = 'Public web search') {
  const results = [];
  const anchors = [...html.matchAll(/<a\b([^>]*href\s*=\s*(["'])(.*?)\2[^>]*)>([\s\S]*?)<\/a>/gi)];
  for (let index = 0; index < anchors.length; index++) {
    const anchor = anchors[index];
    const attrs = anchor[1];
    if (!/result__title|result__a|url_header|result-link|result-url/i.test(attrs)) continue;
    const url = decodeSearchUrl(anchor[3]);
    if (!url) continue;
    const title = cleanText(anchor[4]);
    const after = html.slice(anchor.index + anchor[0].length, anchor.index + anchor[0].length + 1800);
    const snippetMatch = after.match(/<(?:p|div|span)\b[^>]*class=["'][^"']*(?:content|snippet|result-content|result__snippet|result-content__content)[^"']*["'][^>]*>([\s\S]*?)<\/(?:p|div|span)>/i);
    const snippet = snippetMatch ? cleanText(snippetMatch[1]) : '';
    results.push({ title, url, content: snippet });
    if (results.length >= 12) break;
  }
  return results.map(item => normalizeWebResult(item, query, provider)).filter(Boolean);
}

async function searchSearxInstance(base, query) {
  const endpoint = new URL('/search', base);
  endpoint.searchParams.set('q', query);
  endpoint.searchParams.set('format', 'json');
  endpoint.searchParams.set('language', 'all');
  endpoint.searchParams.set('safesearch', '1');
  let response = await fetchWithTimeout(endpoint, { headers: { Accept: 'application/json,text/html;q=0.8' } }, 6500);
  if (response.ok) {
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('json')) {
      const data = await response.json();
      const results = (Array.isArray(data.results) ? data.results : [])
        .map(item => normalizeWebResult(item, query, 'SearXNG')).filter(Boolean);
      if (results.length) return results;
    } else {
      const html = await response.text();
      const results = parseSearxHtml(html, query, 'SearXNG');
      if (results.length) return results;
    }
  }
  // Many public SearXNG instances disable JSON output. Retry their regular HTML search page.
  endpoint.searchParams.delete('format');
  response = await fetchWithTimeout(endpoint, { headers: { Accept: 'text/html' } }, 6500);
  if (!response.ok) throw new Error(`SearXNG returned HTTP ${response.status}`);
  const html = await response.text();
  const results = parseSearxHtml(html, query, 'SearXNG');
  if (results.length) return results;
  throw new Error('SearXNG did not return parseable results.');
}

async function searchDuckDuckGo(query) {
  const endpoint = new URL('https://html.duckduckgo.com/html/');
  endpoint.searchParams.set('q', query);
  endpoint.searchParams.set('kl', 'wt-wt');
  const response = await fetchWithTimeout(endpoint, {
    headers: { Accept: 'text/html', 'User-Agent': 'Mozilla/5.0 (compatible; FirstReach/1.0; public-web-research)' }
  }, 6500);
  if (!response.ok) throw new Error(`DuckDuckGo returned HTTP ${response.status}`);
  const html = await response.text();
  const results = parseSearxHtml(html, query, 'DuckDuckGo');
  // DuckDuckGo uses result__a/result__snippet outside article blocks; parse those explicitly.
  if (results.length) return results;
  const fallback = [];
  const anchors = [...html.matchAll(/<a\b([^>]*class=["'][^"']*result__a[^"']*["'][^>]*href\s*=\s*(["'])(.*?)\2[^>]*)>([\s\S]*?)<\/a>/gi)];
  for (const anchor of anchors) {
    const url = decodeSearchUrl(anchor[3]);
    if (!url) continue;
    fallback.push(normalizeWebResult({ title: anchor[4], url }, query, 'DuckDuckGo'));
  }
  if (fallback.filter(Boolean).length) return fallback.filter(Boolean);
  throw new Error('DuckDuckGo did not return parseable search results.');
}

async function searchSerper(query, mode = 'all') {
  const apiKey = String(process.env.SERPER_API_KEY || '').trim();
  if (!apiKey) throw new Error('Serper is not configured.');
  const response = await fetchWithTimeout('https://google.serper.dev/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-API-KEY': apiKey, Accept: 'application/json' },
    body: JSON.stringify({ q: query, num: 10, hl: 'en', gl: (mode === 'location' || mode === 'industry') ? 'in' : undefined, autocorrect: true })
  }, 10000);
  if (!response.ok) throw new Error(`Google Search via Serper returned HTTP ${response.status}.`);
  const data = await response.json();
  const results = (Array.isArray(data.organic) ? data.organic : [])
    .map(item => normalizeWebResult({ title: item.title, url: item.link, snippet: item.snippet }, query, 'Google Search via Serper'))
    .filter(Boolean);
  if (!results.length) throw new Error('Google Search via Serper returned no organic results.');
  return results;
}

async function searchTavily(query, mode = 'all') {
  const apiKey = String(process.env.TAVILY_API_KEY || '').trim();
  if (!apiKey) throw new Error('Tavily is not configured.');
  const response = await fetchWithTimeout('https://api.tavily.com/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ api_key: apiKey, query, search_depth: 'basic', topic: 'general', max_results: 8, include_answer: false, ...(mode === 'location' || mode === 'industry' ? { country: 'india', exclude_domains: JOB_AGGREGATOR_DOMAINS } : {}) })
  }, 10000);
  if (!response.ok) throw new Error(`Tavily Search returned HTTP ${response.status}.`);
  const data = await response.json();
  const results = (Array.isArray(data.results) ? data.results : [])
    .map(item => normalizeWebResult({ title: item.title, url: item.url, content: item.content }, query, 'Tavily'))
    .filter(Boolean);
  if (!results.length) throw new Error('Tavily returned no web results.');
  return results;
}

async function searchPublicWeb(query, mode = 'all') {
  // Prefer documented APIs when a user configures a free key. Keys stay on the server.
  const failures = [];
  if (process.env.SERPER_API_KEY) {
    try { return await searchSerper(query, mode); } catch (error) { failures.push(error.message); }
  }
  if (process.env.TAVILY_API_KEY) {
    try { return await searchTavily(query, mode); } catch (error) { failures.push(error.message); }
  }

  // Keyless best-effort fallback. Public SearXNG instances may rate-limit automation.
  const configured = String(process.env.FIRSTREACH_SEARX_URL || '').trim().replace(/\/$/, '');
  const instances = [...new Set([...(configured ? [configured] : []), ...DEFAULT_SEARX_INSTANCES])];
  const attempts = instances.map(base => searchSearxInstance(base, query));
  try { return await Promise.any(attempts); }
  catch {
    failures.push('Public SearXNG instances did not respond (often due to rate limits or bot checks).');
  }
  try { return await searchDuckDuckGo(query); }
  catch (error) {
    failures.push(error.message);
    throw new Error('The free public search fallbacks are currently rate-limited or unavailable. For reliable live Google/global results, configure a free Serper or Tavily API key in the server .env file. ' + failures.join(' '));
  }
}

export async function researchWeb(input, mode = 'all') {
  const query = String(input || '').trim();
  if (!query || query.length < 2 || query.length > 180) throw new Error('Enter a company, person, role, technology or location to search the public web.');
  const allowedModes = new Set(['all', 'company', 'location', 'industry', 'careers']);
  if (!allowedModes.has(mode)) mode = 'all';
  const configuredProvider = process.env.SERPER_API_KEY ? 'serper' : process.env.TAVILY_API_KEY ? 'tavily' : 'keyless';
  const key = `web:${configuredProvider}:${mode}:${query.toLowerCase()}`;
  const cached = cacheGet(key);
  if (cached) return { ...cached, cached: true };
  const queries = searchQueryPlan(query, mode);
  const batches = await Promise.allSettled(queries.map(queryText => searchPublicWeb(queryText, mode)));
  const successful = batches.filter(item => item.status === 'fulfilled').flatMap(item => item.value);
  const unique = new Map();
  for (const item of successful) {
    const keyUrl = item.url.replace(/\/$/, '').toLowerCase();
    if (!unique.has(keyUrl)) unique.set(keyUrl, item);
  }
  let ranked = [...unique.values()].map(item => ({ ...item, researchScore: scoreResearchResult(item, query, mode) }));
  // Founder discovery should not be polluted by general vacancy aggregators. Careers are a separate mode.
  if (mode === 'location' || mode === 'industry' || mode === 'company' || mode === 'all') {
    ranked = ranked.filter(item => item.type !== 'careers' && !JOB_AGGREGATOR_DOMAINS.some(domain => item.domain === domain || item.domain.endsWith(`.${domain}`)));
  }
  ranked.sort((a, b) => b.researchScore - a.researchScore);
  const results = ranked.slice(0, mode === 'careers' ? 24 : 28);
  if (!results.length) {
    const failures = batches.filter(item => item.status === 'rejected').map(item => item.reason?.message).filter(Boolean);
    throw new Error(`No relevant public founder or startup sources were returned for “${query}”. ${failures[0] || 'Try a more specific city, industry or company name.'}`);
  }
  const sourceCounts = results.reduce((counts, item) => { counts[item.type] = (counts[item.type] || 0) + 1; return counts; }, {});
  const founderMatches = results.filter(item => ['linkedin-profile', 'founder-directory-profile'].includes(item.type) && item.personName && item.isFounderCandidate);
  const professionalProfiles = results.filter(item => item.type === 'linkedin-profile' && !item.isFounderCandidate);
  const companySources = results.filter(item => ['company-web', 'startup-directory', 'news-directory', 'linkedin'].includes(item.type));
  const careersSources = results.filter(item => item.type === 'careers');
  const result = {
    query, mode, results,
    founderMatches: founderMatches.length,
    professionalProfiles: professionalProfiles.length,
    companySources: companySources.length,
    careersSources: careersSources.length,
    resultCount: results.length,
    providers: [...new Set(results.map(item => item.provider))],
    sourceCounts,
    queriesUsed: queries,
    warnings: [
      'Founder profiles can come from public LinkedIn search results and public founder directories such as eChai or AI Post. Treat search snippets as candidates and open the source to confirm current role and company.',
      'LinkedIn profile URLs are shown only when publicly indexed. FirstReach does not log into LinkedIn, bypass access controls or scrape member-only pages.',
      'City and industry founder searches deliberately exclude generic job aggregators. Use the separate Jobs & careers mode for vacancies.',
      'Emails are never inferred from search snippets. Only addresses actually published on inspected official pages are displayed, with their source and limitations.',
      'Search results may be incomplete, duplicated or stale. A founder result is not proof that the company is currently hiring.'
    ]
  };
  cacheSet(key, result);
  return result;
}

export async function researchCompany(input) {
  const query = String(input || '').trim();
  if (!query || query.length < 2 || query.length > 180) throw new Error('Enter a company name or official website.');
  const key = `company:${query.toLowerCase()}`;
  const cached = cacheGet(key);
  if (cached) return { ...cached, cached: true };
  const looksLikeUrl = /^(https?:\/\/)?[a-z0-9.-]+\.[a-z]{2,}(\/[^\s]*)?$/i.test(query) && !/\s/.test(query);
  let company = null;
  let websiteInput = '';
  if (looksLikeUrl) {
    const url = normalizeWebsite(query);
    websiteInput = url.toString();
    const hostLabel = url.hostname.replace(/^www\./, '').split('.')[0].replace(/[-_]/g, ' ');
    try { company = await resolveCompanyEntity(hostLabel); } catch { /* Direct website research remains useful without a Wikidata match. */ }
    if (!company) company = { name: hostLabel.replace(/\b\w/g, char => char.toUpperCase()), description: '', website: websiteInput, hq: '', founders: [], industries: [], sourceUrl: websiteInput };
    else if (!company.website) company.website = websiteInput;
  } else {
    company = await resolveCompanyEntity(query);
    if (!company) throw new Error(`No confident company record was found for “${query}” in Wikidata. Try the company's official website/domain instead. This does not mean the company is not real; it may not be indexed there.`);
  }
  if (!company.website) throw new Error(`A company record was found for ${company.name}, but no official website is listed. Try searching with its website domain.`);
  const inspected = await inspectOfficialWebsite(company.website, company.founders || []);
  const records = (company.founders?.length ? company.founders : [null]).map(founder => normalizeRecord(company, founder, inspected.contacts, inspected));
  const result = {
    records,
    company: { name: company.name, website: company.website, location: company.hq || '', description: company.description || '' },
    contacts: inspected.contacts,
    careersUrl: inspected.careersUrl,
    pagesChecked: inspected.pagesChecked,
    websiteTitle: inspected.websiteTitle,
    warnings: [inspected.warning, !company.founders?.length ? 'Wikidata did not list a founder for this company. The company contact record is shown instead; this is not a claim that the company has no founders.' : '', 'Wikidata coverage is incomplete. Only email addresses visibly published on the official company website are shown. MX checks confirm domain mail routing only, not that a mailbox exists.'].filter(Boolean),
    sources: [company.sourceUrl, company.website].filter(Boolean)
  };
  cacheSet(key, result);
  return result;
}

export async function researchLocation(input) {
  const location = String(input || '').trim();
  if (!location || location.length < 2 || location.length > 100 || !/^[\p{L}\p{N} .,'’()-]+$/u.test(location)) {
    throw new Error('Enter a city name using letters, numbers, spaces or simple punctuation.');
  }
  const cityQuery = location.split(',')[0].trim();
  const key = `location:${location.toLowerCase()}`;
  const cached = cacheGet(key);
  if (cached) return { ...cached, cached: true };
  const escaped = cityQuery.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
  const query = `SELECT DISTINCT ?company ?companyLabel ?companyDescription ?website ?hqLabel ?founder ?founderLabel WHERE {\n  ?company wdt:P17 wd:Q668 ; wdt:P159 ?hq ; wdt:P856 ?website .\n  ?hq rdfs:label|skos:altLabel ?hqLabel .\n  FILTER(LANG(?hqLabel) = "en" && CONTAINS(LCASE(STR(?hqLabel)), LCASE("${escaped}")))\n  OPTIONAL { ?company wdt:P112 ?founder . }\n  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }\n}\nLIMIT 15`;

  let data;
  try {
    const response = await fetchWithTimeout(WDQS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8', 'Accept': 'application/sparql-results+json' },
      body: new URLSearchParams({ query }).toString()
    }, 18000);
    if (!response.ok) throw new Error(`Wikidata query returned HTTP ${response.status}.`);
    data = await response.json();
  } catch (error) {
    throw new Error(`Live location research is temporarily unavailable (${error.message}). Try searching by an individual company name or website instead.`);
  }
  const bindings = data?.results?.bindings || [];
  const grouped = new Map();
  for (const item of bindings) {
    const companyUri = item.company?.value || '';
    const qid = companyUri.split('/').pop();
    if (!/^Q\d+$/.test(qid)) continue;
    if (!grouped.has(qid)) grouped.set(qid, {
      qid,
      name: item.companyLabel?.value || qid,
      description: item.companyDescription?.value || '',
      website: item.website?.value || '',
      hq: item.hqLabel?.value || location,
      sourceUrl: `https://www.wikidata.org/wiki/${qid}`,
      founders: []
    });
    const founderUri = item.founder?.value || '';
    const founderId = founderUri.split('/').pop();
    if (/^Q\d+$/.test(founderId) && !grouped.get(qid).founders.some(founder => founder.id === founderId)) {
      grouped.get(qid).founders.push({ id: founderId, name: item.founderLabel?.value || founderId, description: '' });
    }
  }
  const companies = [...grouped.values()].slice(0, 6);
  const researchResults = await Promise.all(companies.map(async company => {
    let inspected = { contacts: [], careersUrl: '', warning: 'Official site could not be inspected.' };
    try { inspected = await inspectOfficialWebsite(company.website, company.founders); } catch { /* preserve public source result */ }
    return (company.founders.length ? company.founders : [null]).map(founder => normalizeRecord(company, founder, inspected.contacts, inspected));
  }));
  const records = researchResults.flat();
  const result = {
    records,
    companiesFound: companies.length,
    location,
    sources: ['https://www.wikidata.org/', WDQS_ENDPOINT],
    warnings: [
      'This is a live query of Wikidata, not a complete Indian startup registry. Results depend on which companies have headquarters and official websites recorded there.',
      'Only addresses published on official company pages are returned. No email pattern is guessed and no messages are sent.',
      ...(companies.length ? [] : [`No matching Indian companies with a listed headquarters and official website were found for ${location}. Try another nearby city or search by company name/domain.`])
    ]
  };
  cacheSet(key, result);
  return result;
}
