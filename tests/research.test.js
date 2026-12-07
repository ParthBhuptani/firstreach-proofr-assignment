import test from 'node:test';
import assert from 'node:assert/strict';
import { extractEmails, parseRobots, isRobotsAllowed, classifySearchUrl, normalizeWebResult, researchWeb, parseSearxHtml, searchQueryPlan } from '../research.js';

test('contact extraction reads published text and mailto links but ignores scripts', () => {
  const html = `
    <html><body>
      <a href="mailto:careers@firstreach.test">Careers</a>
      <p>For partnerships contact hello@firstreach.test</p>
      <script>const secret = 'hidden@firstreach.test';</script>
      <style>.x{content:'style@firstreach.test'}</style>
    </body></html>`;
  const emails = extractEmails(html).sort();
  assert.deepEqual(emails, ['careers@firstreach.test', 'hello@firstreach.test']);
});

test('robots parser applies explicit allow and disallow rules', () => {
  const rules = parseRobots(`User-agent: *\nDisallow: /private\nAllow: /private/contact\n`);
  assert.equal(isRobotsAllowed(rules, new URL('https://example.org/private/profile')), false);
  assert.equal(isRobotsAllowed(rules, new URL('https://example.org/private/contact')), true);
  assert.equal(isRobotsAllowed(rules, new URL('https://example.org/about')), true);
});

test('robots parser honours the FirstReachResearch user-agent group', () => {
  const rules = parseRobots(`User-agent: OtherBot\nDisallow: /\n\nUser-agent: FirstReachResearch\nDisallow: /staff\n`);
  assert.equal(isRobotsAllowed(rules, new URL('https://example.org/staff')), false);
  assert.equal(isRobotsAllowed(rules, new URL('https://example.org/contact')), true);
});


test('public web results classify LinkedIn profiles and careers sources', () => {
  assert.equal(classifySearchUrl('https://www.linkedin.com/in/alex-founder/'), 'linkedin-profile');
  assert.equal(classifySearchUrl('https://www.linkedin.com/company/example/'), 'linkedin');
  assert.equal(classifySearchUrl('https://jobs.ashbyhq.com/example'), 'careers');
  assert.equal(classifySearchUrl('https://www.ycombinator.com/companies/example'), 'startup-directory');
});

test('normalizing a public LinkedIn result retains its source URL and extracts a cautious profile label', () => {
  const result = normalizeWebResult({
    title: 'Alex Doe - Co-Founder at Example AI | LinkedIn',
    url: 'https://www.linkedin.com/in/alex-doe/',
    content: 'Co-Founder at Example AI'
  }, 'Example AI founders', 'Test search');
  assert.equal(result.type, 'linkedin-profile');
  assert.equal(result.personName, 'Alex Doe');
  assert.match(result.linkedinUrl, /^https:\/\/www\.linkedin\.com\/in\//);
  assert.equal(result.provider, 'Test search');
});

test('web search rejects too-short input before any network request', async () => {
  await assert.rejects(() => researchWeb('x'), /Enter a company, person, role, technology or location/);
});


test('public search HTML parser extracts source links and LinkedIn profiles', () => {
  const html = `
    <article class="result">
      <a class="result__title" href="https://www.linkedin.com/in/asha-rao/">Asha Rao - Founder at Example AI</a>
      <p class="content">Founder building developer tools in Ahmedabad.</p>
    </article>
    <article class="result">
      <a class="result__title" href="https://example.ai/careers">Careers at Example AI</a>
      <p class="content">Open engineering roles.</p>
    </article>`;
  const results = parseSearxHtml(html, 'Example AI founder', 'Fixture search');
  assert.equal(results.length, 2);
  assert.equal(results[0].type, 'linkedin-profile');
  assert.equal(results[0].linkedinUrl, 'https://www.linkedin.com/in/asha-rao/');
  assert.equal(results[1].type, 'company-web');
});

test('search result classification separates LinkedIn jobs and startup directories', () => {
  assert.equal(classifySearchUrl('https://www.linkedin.com/jobs/view/123456'), 'careers');
  assert.equal(classifySearchUrl('https://www.ycombinator.com/companies/example-ai'), 'startup-directory');
  assert.equal(classifySearchUrl('https://wellfound.com/jobs/123'), 'careers');
});

test('configured Google Search provider returns normalized results without exposing its key', async () => {
  const originalFetch = globalThis.fetch;
  const originalKey = process.env.SERPER_API_KEY;
  process.env.SERPER_API_KEY = 'unit-test-secret';
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), headers: options.headers || {}, body: options.body || '' });
    return new Response(JSON.stringify({
      organic: [{ title: 'Asha Rao - Founder at Example AI | LinkedIn', link: 'https://www.linkedin.com/in/asha-rao/', snippet: 'Founder of Example AI in Ahmedabad.' }]
    }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    const result = await researchWeb(`Ahmedabad test ${Date.now()}`, 'location');
    assert.equal(result.resultCount, 1);
    assert.equal(result.providers[0], 'Google Search via Serper');
    assert.equal(result.results[0].type, 'linkedin-profile');
    assert.match(result.results[0].linkedinUrl, /linkedin\.com\/in/);
    assert.ok(calls.length >= 3);
    assert.ok(calls.every(call => call.headers['X-API-KEY'] === 'unit-test-secret'));
    assert.equal(JSON.stringify(result).includes('unit-test-secret'), false);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalKey === undefined) delete process.env.SERPER_API_KEY;
    else process.env.SERPER_API_KEY = originalKey;
  }
});


test('city founder search stays focused on startups and does not mix job-board queries', () => {
  const plan = searchQueryPlan('Ahmedabad', 'location');
  assert.ok(plan.some(query => /startup founders/i.test(query)));
  assert.ok(plan.some(query => /linkedin\.com\/in/i.test(query)));
  assert.ok(plan.every(query => !/workindia|internshala|naukri|job vacancies/i.test(query)));
  assert.ok(plan.every(query => !/workindia|internshala|naukri|job vacancies/i.test(query)));
});

test('industry search targets Indian startup founders and source pages', () => {
  const plan = searchQueryPlan('AI SaaS', 'industry');
  assert.ok(plan.some(query => /Indian AI SaaS startups/i.test(query)));
  assert.ok(plan.some(query => /linkedin\.com\/in/i.test(query)));
  assert.ok(plan.every(query => !/internshala|workindia/i.test(query)));
});

test('LinkedIn founder result extracts person, role and company without inventing identity', () => {
  const result = normalizeWebResult({
    title: 'Asha Rao - Co-Founder at Example AI | LinkedIn',
    url: 'https://www.linkedin.com/in/asha-rao/',
    content: 'Co-Founder at Example AI, building AI-powered workflow products.'
  }, 'Ahmedabad startup founders', 'Tavily');
  assert.equal(result.personName, 'Asha Rao');
  assert.match(result.role, /Co-founder/i);
  assert.equal(result.company, 'Example AI');
  assert.equal(result.isFounderCandidate, true);
  assert.equal(result.linkedinUrl, result.url);
});

test('eChai and AI Post public founder pages are classified as person-profile sources', () => {
  assert.equal(classifySearchUrl('https://echai.ventures/founders/nikita-lalwani'), 'founder-directory-profile');
  assert.equal(classifySearchUrl('https://basic.echai.ventures/speakers/anirudh-goyal'), 'founder-directory-profile');
  assert.equal(classifySearchUrl('https://aipost.in/people/chintan-papaiya/'), 'founder-directory-profile');
});

test('founder directory parsing extracts the person, role and company from a public eChai profile', () => {
  const result = normalizeWebResult({
    title: 'Nikita Lalwani · eChai',
    url: 'https://echai.ventures/founders/nikita-lalwani',
    content: 'Ahmedabad. Nikita Lalwani. Founder & First Bicycle Mayor from India · Crooze Fitness App. Pre-seed, in Healthtech. Building a fitness community of 37K users and looking for a CTO / Tech Co-founder.'
  }, 'Ahmedabad startup founders', 'Tavily');
  assert.equal(result.type, 'founder-directory-profile');
  assert.equal(result.personName, 'Nikita Lalwani');
  assert.match(result.role, /Founder/i);
  assert.equal(result.company, 'Crooze Fitness App');
  assert.equal(result.isFounderCandidate, true);
  assert.equal(result.founderUrl, result.url);
});

test('founder discovery query plan includes public founder directories and avoids generic vacancy pages', () => {
  const plan = searchQueryPlan('Ahmedabad', 'location');
  assert.ok(plan.some(query => /site:echai\.ventures\/founders/i.test(query)));
  assert.ok(plan.some(query => /site:echai\.ventures\/.*people/i.test(query)));
  assert.ok(plan.some(query => /site:linkedin\.com\/in/i.test(query)));
  assert.ok(plan.every(query => !/workindia|internshala|naukri|job vacancies/i.test(query)));
});

test('configured Tavily provider normalizes live founder results without exposing its key', async () => {
  const originalFetch = globalThis.fetch;
  const originalTavilyKey = process.env.TAVILY_API_KEY;
  const originalSerperKey = process.env.SERPER_API_KEY;
  process.env.TAVILY_API_KEY = 'unit-test-tavily-secret';
  delete process.env.SERPER_API_KEY;
  const calls = [];
  globalThis.fetch = async (url, options = {}) => {
    calls.push({ url: String(url), body: options.body || '', headers: options.headers || {} });
    return new Response(JSON.stringify({
      results: [{
        title: 'Asha Rao - Co-Founder at Example AI | LinkedIn',
        url: 'https://www.linkedin.com/in/asha-rao/',
        content: 'Co-Founder at Example AI, an AI startup in Ahmedabad building developer tools.'
      }]
    }), { status: 200, headers: { 'content-type': 'application/json' } });
  };
  try {
    const result = await researchWeb(`Tavily founder test ${Date.now()}`, 'location');
    assert.equal(result.providers[0], 'Tavily');
    assert.equal(result.founderMatches, 1);
    assert.equal(result.results[0].personName, 'Asha Rao');
    assert.equal(result.results[0].company, 'Example AI');
    assert.ok(calls.length >= 3);
    assert.ok(calls.every(call => call.url === 'https://api.tavily.com/search'));
    assert.ok(calls.every(call => JSON.parse(call.body).api_key === 'unit-test-tavily-secret'));
    assert.equal(JSON.stringify(result).includes('unit-test-tavily-secret'), false);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalTavilyKey === undefined) delete process.env.TAVILY_API_KEY;
    else process.env.TAVILY_API_KEY = originalTavilyKey;
    if (originalSerperKey === undefined) delete process.env.SERPER_API_KEY;
    else process.env.SERPER_API_KEY = originalSerperKey;
  }
});
