import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const PORT = 42817;
const BASE = `http://127.0.0.1:${PORT}`;
let server;

before(async () => {
  server = spawn(process.execPath, ['server.js'], {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'ignore'
  });
  const started = Date.now();
  while (Date.now() - started < 6000) {
    try {
      const response = await fetch(`${BASE}/api/health`);
      if (response.ok) return;
    } catch { /* wait for the server to bind */ }
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  throw new Error('FirstReach test server did not start.');
});

after(() => {
  if (server && !server.killed) server.kill('SIGTERM');
});

test('health endpoint reports a loaded founder directory', async () => {
  const response = await fetch(`${BASE}/api/health`);
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.ok, true);
  assert.equal(result.founderCount, 19);
});

test('founder records include roles and traceable source links', async () => {
  const response = await fetch(`${BASE}/api/founders`);
  assert.equal(response.status, 200);
  const founders = await response.json();
  assert.equal(founders.length, 19);
  assert.equal(new Set(founders.map(founder => founder.company)).size, 13);
  for (const founder of founders) {
    assert.ok(founder.name);
    assert.ok(founder.role);
    assert.ok(founder.background);
    assert.match(founder.backgroundSourceUrl, /^https:\/\//);
    assert.ok(founder.company);
    assert.match(founder.founderUrl, /^https:\/\//);
    assert.ok(founder.companyUrl === '' || /^https:\/\//.test(founder.companyUrl));
    assert.ok(Array.isArray(founder.sourceUrls) && founder.sourceUrls.length > 0);
    assert.ok(founder.companyStage);
    assert.ok(founder.opportunitySignal);
    if (founder.email) {
      assert.ok(['crooze-nikita-lalwani', 'roompe-satya-mehta', 'satleo-shravan-bhati'].includes(founder.id));
      assert.equal(founder.emailStatus, 'publicly-published-not-delivery-verified');
      assert.match(founder.emailSourceUrl, /^https:\/\//);
    } else {
      assert.equal(founder.emailStatus, 'not-found-in-reviewed-source');
    }
  }
});

test('matching endpoint ranks the curated Indian startup founder database', async () => {
  const response = await fetch(`${BASE}/api/matches`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Parth Bhuptani',
      education: 'B.E. Information and Communication Technology',
      skills: 'Next.js, React, TypeScript, Python, FastAPI, REST APIs',
      interests: 'AI applications, developer tools, SaaS',
      projects: 'FitTrack, PaperPilot',
      experience: 'Backend AI Engineering Intern',
      locationPreference: 'Anywhere in India'
    })
  });
  assert.equal(response.status, 200);
  const matches = await response.json();
  assert.equal(matches.length, 19);
  assert.ok(matches.every(item => Number.isFinite(item.matchScore) && item.reasons.length > 0));
  assert.ok(matches.every((item, index) => index === 0 || matches[index - 1].matchScore >= item.matchScore));
});

test('email generation returns editable copy and evidence without fabricating contact data', async () => {
  const response = await fetch(`${BASE}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      founder: { id: 'live-test-founder', name: 'Asha Rao', role: 'Founder', company: 'Example AI', sector: 'AI & Technology', location: 'Ahmedabad', summary: 'Builds AI developer tools', skillTags: ['react', 'next.js', 'ai'], sectorTags: ['AI', 'developer tools'], sourceLabel: 'Public web result' },
      tone: 'warm',
      profile: {
        name: 'Parth Bhuptani',
        education: 'B.E. Information and Communication Technology',
        institution: 'Vishwakarma Government Engineering College',
        graduationYear: '2027',
        skills: 'Python, FastAPI, React, Next.js, REST APIs',
        interests: 'AI applications, developer tools',
        projects: 'FitTrack, PaperPilot'
      }
    })
  });
  assert.equal(response.status, 200);
  const draft = await response.json();
  assert.match(draft.subject, /Example AI/);
  assert.match(draft.body, /Parth Bhuptani/);
  assert.match(draft.body, /Asha/);
  assert.ok(draft.evidence.length >= 2);
  assert.match(draft.caveat, /No private relationship/);
});

test('generation rejects unknown founders and incomplete profiles', async () => {
  const unknown = await fetch(`${BASE}/api/generate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ founderId: 'does-not-exist', profile: { name: 'Parth', skills: 'React' } })
  });
  assert.equal(unknown.status, 404);
  const incomplete = await fetch(`${BASE}/api/generate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ founder: { id: 'live-test-founder', name: 'Asha Rao', role: 'Founder', company: 'Example AI', sector: 'AI', summary: 'AI tools', skillTags: [], sectorTags: [] }, profile: { name: 'Parth', skills: '' } })
  });
  assert.equal(incomplete.status, 400);
});

test('static application and stylesheet are served', async () => {
  const page = await fetch(`${BASE}/`);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  const html = await page.text();
  assert.match(html, /FirstReach/);
  assert.match(html, /type="module" src="\/app\.js"/);
  const browserModule = await fetch(`${BASE}/app.js`);
  assert.equal(browserModule.status, 200);
  assert.match(browserModule.headers.get('content-type'), /javascript/);
  assert.match(await browserModule.text(), /test-send-composer/);
  const mailtoModule = await fetch(`${BASE}/email-utils.js`);
  assert.equal(mailtoModule.status, 200);
  assert.match(mailtoModule.headers.get('content-type'), /javascript/);
  assert.match(await mailtoModule.text(), /buildTestMailto/);
  const css = await fetch(`${BASE}/styles.css`);
  assert.equal(css.status, 200);
  assert.match(css.headers.get('content-type'), /text\/css/);
});


test('live research endpoints validate input without fabricating records', async () => {
  const company = await fetch(`${BASE}/api/research/company`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: '' })
  });
  assert.equal(company.status, 422);
  assert.match((await company.json()).error, /company name or official website/i);

  const location = await fetch(`${BASE}/api/research/location`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ location: '' })
  });
  assert.equal(location.status, 422);
  assert.match((await location.json()).error, /city name/i);
});

test('matching accepts live company records supplied by the browser', async () => {
  const response = await fetch(`${BASE}/api/matches`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      profile: { name: 'Parth', skills: 'React, TypeScript', interests: 'AI', projects: 'AI application' },
      founders: [{
        id: 'live-test-company-founder', name: 'Asha Rao', role: 'Founder', company: 'Test AI', sector: 'AI & Technology', location: 'Bengaluru',
        summary: 'Builds AI developer tools', skillTags: ['react', 'typescript', 'ai'], sectorTags: ['ai', 'developer tools']
      }]
    })
  });
  assert.equal(response.status, 200);
  const matches = await response.json();
  assert.equal(matches.length, 1);
  assert.equal(matches[0].id, 'live-test-company-founder');
  assert.ok(matches[0].matchScore > 50);
  assert.ok(matches[0].reasons.length > 0);
});

test('email generation accepts a researched company founder record', async () => {
  const response = await fetch(`${BASE}/api/generate`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      profile: { name: 'Parth Bhuptani', education: 'B.E. ICT', institution: 'VGEC', skills: 'React, TypeScript', interests: 'AI', projects: 'FitTrack' },
      founder: { id: 'live-test-founder', name: 'Asha Rao', role: 'Founder', company: 'Test AI', sector: 'AI & Technology', location: 'Bengaluru', summary: 'Builds AI developer tools', skillTags: ['react', 'typescript'], sectorTags: ['ai'], sourceLabel: 'Wikidata record' },
      tone: 'warm'
    })
  });
  assert.equal(response.status, 200);
  const draft = await response.json();
  assert.match(draft.body, /Asha/);
  assert.match(draft.body, /Test AI/);
  assert.ok(draft.evidence.length >= 2);
});


test('public web search endpoint validates empty input without querying remote providers', async () => {
  const response = await fetch(`${BASE}/api/research/web`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ query: ' ' , mode: 'location' })
  });
  assert.equal(response.status, 422);
  assert.match((await response.json()).error, /company, person, role, technology or location/i);
});

test('generated outreach copy handles an imported student suffix and keeps AI capitalization', async () => {
  const response = await fetch(`${BASE}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      tone: 'warm',
      profile: {
        name: 'Parth Bhuptani',
        education: 'B.E. ICT student student',
        institution: 'Vishwakarma Government Engineering College',
        graduationYear: '2027',
        skills: 'Next.js, React, TypeScript',
        projects: 'FitTrack, PaperPilot',
        interests: 'AI applications',
        experience: 'Backend AI Engineering Intern — FlyRank'
      },
      founder: {
        id: 'kissanai-copy-quality', name: 'Lokesh Desai', role: 'Co-Founder & Head of Technology',
        company: 'KissanAI', sector: 'AgriTech AI', location: 'Surat, Gujarat',
        summary: 'AI solutions for agriculture', skillTags: ['AI', 'React', 'Next.js', 'agriculture'],
        sectorTags: ['AgriTech', 'AI'], sourceLabel: 'Public founder profile'
      }
    })
  });
  assert.equal(response.status, 200);
  const draft = await response.json();
  assert.equal(draft.subject, "Interested in KissanAI's work in AgriTech AI");
  assert.match(draft.body, /currently pursuing B\.E\. in ICT at Vishwakarma Government Engineering College/);
  assert.doesNotMatch(draft.body, /student student|B\.E\.\./i);
  assert.match(draft.body, /applying AI to agriculture/);
  assert.match(draft.body, /AI applications/);
  assert.match(draft.body, /FitTrack and PaperPilot/);
});

test('static file server blocks environment files and path traversal', async () => {
  const envFile = await fetch(`${BASE}/.env.example`);
  assert.equal(envFile.status, 404);
  const traversal = await fetch(`${BASE}/%2e%2e%2f%2e%2e%2fetc%2fpasswd`);
  assert.ok([400, 403, 404].includes(traversal.status));
  if (traversal.status === 200) assert.doesNotMatch(await traversal.text(), /root:/);
});
