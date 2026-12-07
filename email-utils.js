const EMAIL_PATTERN = /^[A-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?(?:\.[A-Z0-9](?:[A-Z0-9-]{0,61}[A-Z0-9])?)+$/i;

const clean = (value) => String(value ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();

const KNOWN_TERMS = [
  [/\brest\s+apis?\b/gi, 'REST APIs'],
  [/\bnext\.js\b/gi, 'Next.js'],
  [/\btypescript\b/gi, 'TypeScript'],
  [/\bpostgresql\b/gi, 'PostgreSQL'],
  [/\bfastapi\b/gi, 'FastAPI'],
  [/\bgemini\s+api\b/gi, 'Gemini API'],
  [/\bgoogle\s+ai\b/gi, 'Google AI'],
  [/\bjavascript\b/gi, 'JavaScript'],
  [/\breact\b/gi, 'React'],
  [/\bpython\b/gi, 'Python'],
  [/\bsupabase\b/gi, 'Supabase'],
  [/\bsaas\b/gi, 'SaaS'],
  [/\bai\b/gi, 'AI'],
  [/\bml\b/gi, 'ML'],
  [/\bict\b/gi, 'ICT'],
  [/\bedtech\b/gi, 'EdTech'],
  [/\bfintech\b/gi, 'FinTech'],
  [/\bhealthtech\b/gi, 'HealthTech'],
  [/\bagritech\b/gi, 'AgriTech'],
  [/\bspacetech\b/gi, 'SpaceTech'],
  [/\bcleantech\b/gi, 'CleanTech']
];

function formatKnownTerms(value) {
  let text = clean(value);
  for (const [pattern, replacement] of KNOWN_TERMS) text = text.replace(pattern, replacement);
  return text;
}

function splitList(value) {
  return String(value ?? '')
    .split(/[,;\n•]+/)
    .map(item => formatKnownTerms(item).replace(/^[\s–—-]+|[\s–—-]+$/g, '').trim())
    .filter(Boolean);
}

function normalizeDegree(value, institution = '') {
  let degree = clean(value)
    .replace(/\bb\s*\.?\s*e\s*\.?/gi, 'B.E.')
    .replace(/\b(?:currently\s+)?pursuing\b/gi, '')
    .replace(/\b(?:undergraduate|student)\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[,.\-–—]+$/g, '')
    .trim();

  if (institution && degree.toLowerCase().includes(institution.toLowerCase())) {
    degree = degree.replace(new RegExp(`\\s*(?:at|,)?\\s*${escapeRegExp(institution)}.*$`, 'i'), '').trim();
  }
  if (/^b\.e\.\s+(?!in\b)/i.test(degree)) degree = degree.replace(/^b\.e\.\s+/i, 'B.E. in ');
  if (/^b\.e\.?$/i.test(degree)) degree = 'B.E.';
  degree = formatKnownTerms(degree);
  return degree;
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function overlapTerms(left, right) {
  const tokenize = value => new Set(clean(value).toLowerCase().split(/[^a-z0-9+#.]+/).filter(Boolean));
  const leftSet = tokenize(left);
  const rightSet = tokenize(right);
  return [...leftSet].filter(term => rightSet.has(term) && (term.length > 2 || ['ai', 'ml', 'ui', 'ux', 'hr', 'qa'].includes(term)));
}

function humanSector(sectorValue) {
  const sector = formatKnownTerms(sectorValue);
  const normalized = sector.toLowerCase();
  if (normalized.includes('agritech')) return normalized.includes('ai') ? 'AI to improve agriculture' : 'agriculture';
  if (normalized.includes('healthtech')) return 'health and fitness';
  if (normalized.includes('edtech')) return 'education technology';
  if (normalized.includes('fintech')) return 'financial technology';
  if (normalized.includes('spacetech')) return 'space technology';
  if (normalized.includes('cleantech')) return 'clean technology';
  if (normalized.includes('ai') && normalized.includes('saas')) return 'AI-powered software';
  if (normalized.includes('ai')) return 'AI';
  if (normalized.includes('saas')) return 'software products';
  return sector ? sector.charAt(0).toLowerCase() + sector.slice(1) : 'your product area';
}

function profileEducationSentence(profile, name) {
  const institution = clean(profile.institution);
  const degree = normalizeDegree(profile.education, institution);
  const year = /^20\d{2}$/.test(clean(profile.graduationYear)) ? clean(profile.graduationYear) : '';
  const parts = [];
  if (degree && institution) parts.push(`I'm ${name}, currently pursuing ${degree} at ${institution}.`);
  else if (degree) parts.push(`I'm ${name}, currently pursuing ${degree}.`);
  else if (institution) parts.push(`I'm ${name}, currently studying at ${institution}.`);
  else parts.push(`I'm ${name}, and I'm building my experience in software and product development.`);
  if (year) parts.push(`I expect to graduate in ${year}.`);
  return parts.join(' ');
}

function buildOpening(company, sector, tone) {
  const focus = humanSector(sector);
  if (/agritech/i.test(String(sector))) {
    return `I came across ${company} and was interested in your team's work applying ${/ai/i.test(String(sector)) ? 'AI to agriculture' : 'technology to agriculture'}.`;
  }
  if (tone === 'direct') return `I'm reaching out because I'm interested in the work ${company} is doing in ${focus}.`;
  if (tone === 'concise') return `I came across ${company} and wanted to learn more about your work in ${focus}.`;
  return `I came across ${company} and was interested in your work in ${focus}.`;
}

function firstName(fullName) {
  const name = clean(fullName).replace(/^(?:dr|mr|mrs|ms|prof)\.?\s+/i, '');
  if (/^(?:founding team|company team|the team)$/i.test(name)) return 'team';
  return name.split(' ')[0] || 'there';
}

function joinNatural(items) {
  if (items.length <= 1) return items[0] || '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;
}

/** Generate a fact-led, editable outreach draft. It does not invent contact details or relationships. */
export function generatePersonalizedDraft(profile = {}, founder = {}, tone = 'warm') {
  const company = clean(founder.company);
  const founderName = clean(founder.name);
  if (!company || !founderName) throw new Error('A researched company and founder name are required to generate an email.');

  const allowedTone = ['warm', 'direct', 'concise'].includes(tone) ? tone : 'warm';
  const senderName = clean(profile.name) || 'there';
  const recipientName = firstName(founderName);
  const sector = formatKnownTerms(founder.sector || 'your product area');
  const opening = buildOpening(company, sector, allowedTone);
  const education = profileEducationSentence(profile, senderName);

  const profileSkills = splitList(profile.skills);
  const founderTags = [
    ...(Array.isArray(founder.skillTags) ? founder.skillTags : []),
    ...(Array.isArray(founder.sectorTags) ? founder.sectorTags : [])
  ].join(' ');
  const matchedSkills = profileSkills.filter(skill => overlapTerms(skill, founderTags).length > 0);
  const selectedSkills = (matchedSkills.length ? matchedSkills : profileSkills).slice(0, 3);
  const skillsSentence = selectedSkills.length
    ? `I've been building full-stack applications with ${joinNatural(selectedSkills)}.`
    : '';

  const projects = splitList(profile.projects).slice(0, 2);
  const projectsSentence = projects.length
    ? `My recent projects include ${joinNatural(projects)}.`
    : '';

  const experienceLine = clean(profile.experience).split(/[\n;]+/)[0];
  const experienceParts = experienceLine.split(/\s+[—–-]\s+/).map(clean).filter(Boolean);
  const roleArticle = experienceParts[0] && !/^(?:a|an|the)\s/i.test(experienceParts[0])
    ? (/^[aeiou]/i.test(experienceParts[0]) ? 'an ' : 'a ')
    : '';
  const experienceSentence = experienceParts.length === 2
    ? `My experience includes work as ${roleArticle}${experienceParts[0]} at ${experienceParts[1]}.`
    : '';

  const interests = splitList(profile.interests);
  const founderContext = `${sector} ${(Array.isArray(founder.sectorTags) ? founder.sectorTags : []).join(' ')} ${(Array.isArray(founder.skillTags) ? founder.skillTags : []).join(' ')}`;
  const relevantInterests = interests.filter(interest => overlapTerms(interest, founderContext).length > 0).slice(0, 2);
  const interestSentence = relevantInterests.length
    ? `I'm particularly interested in ${joinNatural(relevantInterests).replace(/\.$/, '')}.`
    : '';

  const ask = allowedTone === 'direct'
    ? `I'd like to explore whether my background could be useful to the team. Would you be open to a brief conversation?`
    : `Would you be open to a short conversation about your work at ${company}?`;

  // Use a simpler warm close; avoid awkward repetition of the company's name.
  const warmAsk = `I'd appreciate the chance to learn more about your experience at ${company} and whether my background could be useful to the team. Would you be open to a brief conversation?`;
  const paragraphs = [
    `Hi ${recipientName},`,
    opening,
    [education, skillsSentence, projectsSentence, experienceSentence, interestSentence].filter(Boolean).join(' '),
    allowedTone === 'warm' ? warmAsk : ask,
    `Best,\n${senderName}`
  ];
  const body = paragraphs.join('\n\n');
  const safeSector = sector || 'your work';

  return {
    subject: `Interested in ${company}'s work in ${safeSector}`,
    body,
    evidence: [
      ...(selectedSkills.length ? [`Profile skills used: ${selectedSkills.join(', ')}`] : []),
      ...(projects.length ? [`Profile projects used: ${projects.join(', ')}`] : []),
      ...(experienceSentence ? [`Profile experience used: ${experienceLine}`] : []),
      ...(relevantInterests.length ? [`Profile interests used: ${relevantInterests.join(', ')}`] : []),
      ...(education ? [`Education and graduation details used from your profile.`] : []),
      ...(founder.summary ? [`Company context: ${clean(founder.summary)}`] : []),
      `Founder identity and role: ${founderName}, ${clean(founder.role) || 'role not specified'}${founder.sourceLabel ? ` (${clean(founder.sourceLabel)})` : ''}`
    ],
    caveat: 'This draft uses only the profile fields and company/founder information supplied to FirstReach. Review every detail before using it. No private relationship, shared connection, hiring vacancy or achievement has been assumed.'
  };
}

/** Build a user-mediated test email addressed only to the user's own profile address. */
export function buildTestMailto({ recipient, subject, body }) {
  const to = clean(recipient);
  const cleanSubject = clean(subject);
  const cleanBody = String(body || '').trim();

  if (!EMAIL_PATTERN.test(to)) {
    throw new Error('Add a valid email address for yourself in My profile before preparing a test email.');
  }
  if (!cleanSubject || !cleanBody) {
    throw new Error('Add both a subject and email body before preparing a test email.');
  }
  if (cleanSubject.length > 180 || cleanBody.length > 7000) {
    throw new Error('The test email is too long for a mail-app handoff. Shorten the subject or body and try again.');
  }

  return `mailto:${to}?subject=${encodeURIComponent(cleanSubject)}&body=${encodeURIComponent(cleanBody)}`;
}
