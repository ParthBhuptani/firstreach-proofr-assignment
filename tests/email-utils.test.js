import test from 'node:test';
import assert from 'node:assert/strict';
import { buildTestMailto } from '../email-utils.js';

test('test email mailto uses only the supplied profile recipient and encodes subject and body', () => {
  const uri = buildTestMailto({
    recipient: 'parthbhuptani10@gmail.com',
    subject: 'Hello, Parth & FirstReach',
    body: 'Line one\nLine two with & and ?'
  });
  assert.ok(uri.startsWith('mailto:parthbhuptani10@gmail.com?'));
  assert.match(uri, /subject=Hello%2C%20Parth%20%26%20FirstReach/);
  assert.match(uri, /body=Line%20one%0ALine%20two%20with%20%26%20and%20%3F/);
  assert.equal((uri.match(/mailto:/g) || []).length, 1);
});

test('test email refuses missing or malformed own-profile addresses', () => {
  for (const recipient of ['', 'not-an-email', 'founder@', 'someone@example']) {
    assert.throws(() => buildTestMailto({ recipient, subject: 'Test', body: 'Hello' }), /valid email address for yourself/i);
  }
});

test('test email refuses empty content and oversized content', () => {
  assert.throws(() => buildTestMailto({ recipient: 'me@example.com', subject: '', body: 'Hello' }), /subject and email body/i);
  assert.throws(() => buildTestMailto({ recipient: 'me@example.com', subject: 'Test', body: 'x'.repeat(7001) }), /too long/i);
});

test('personalized draft cleans duplicate student wording and preserves technical capitalization', async () => {
  const { generatePersonalizedDraft } = await import('../email-utils.js');
  const draft = generatePersonalizedDraft({
    name: 'Parth Bhuptani',
    education: 'B.E. ICT student student',
    institution: 'Vishwakarma Government Engineering College, Ahmedabad, India',
    graduationYear: '2027',
    skills: 'Next.js, React, TypeScript, Supabase',
    interests: 'Full-stack development, AI applications, SaaS',
    projects: 'FitTrack, PaperPilot',
    experience: 'Backend AI Engineering Intern — FlyRank'
  }, {
    id: 'kissanai-lokesh-desai',
    name: 'Lokesh Desai',
    role: 'Co-Founder & Head of Technology',
    company: 'KissanAI',
    sector: 'AgriTech AI',
    summary: 'AI solutions for agriculture',
    skillTags: ['AI', 'React', 'Next.js', 'agriculture'],
    sectorTags: ['AgriTech', 'AI'],
    sourceLabel: 'Public founder profile'
  });

  assert.equal(draft.subject, "Interested in KissanAI's work in AgriTech AI");
  assert.match(draft.body, /Hi Lokesh,/);
  assert.match(draft.body, /currently pursuing B\.E\. in ICT at Vishwakarma Government Engineering College/);
  assert.doesNotMatch(draft.body, /student student|B\.E\.\./i);
  assert.match(draft.body, /applying AI to agriculture/);
  assert.match(draft.body, /Next\.js and React/);
  assert.match(draft.body, /FitTrack and PaperPilot/);
  assert.match(draft.body, /work as a Backend AI Engineering Intern at FlyRank/);
  assert.match(draft.body, /AI applications/);
  assert.doesNotMatch(draft.body, /\bai applications\b/);
  assert.ok(draft.evidence.some(item => /Profile experience used/.test(item)));
});

test('personalized draft supports direct and concise tones without malformed copy', async () => {
  const { generatePersonalizedDraft } = await import('../email-utils.js');
  const profile = { name: 'Parth Bhuptani', education: 'B.E. Information and Communication Technology', institution: 'VGEC', graduationYear: '2027', skills: 'React, Next.js', projects: 'FitTrack' };
  const founder = { id: 'tone-test', name: 'Asha Rao', role: 'Founder', company: 'Example AI', sector: 'AI & Enterprise SaaS', summary: 'Builds business AI software', skillTags: ['React', 'Next.js', 'AI'], sectorTags: ['AI', 'SaaS'] };
  const direct = generatePersonalizedDraft(profile, founder, 'direct');
  const concise = generatePersonalizedDraft(profile, founder, 'concise');
  assert.match(direct.body, /brief conversation/);
  assert.match(concise.body, /short conversation/);
  assert.match(direct.subject, /AI & Enterprise SaaS/);
  assert.doesNotMatch(`${direct.body}\n${concise.body}`, /student student|\.\./);
});
