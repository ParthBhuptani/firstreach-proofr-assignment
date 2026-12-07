import { buildTestMailto } from './email-utils.js';

(() => {
  'use strict';

  const ICONS = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.4"/><rect x="14" y="3" width="7" height="7" rx="1.4"/><rect x="3" y="14" width="7" height="7" rx="1.4"/><rect x="14" y="14" width="7" height="7" rx="1.4"/>',
    search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
    user: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.1 3.2-4.8 7-4.8s6.2 1.7 7 4.8"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="m3 12 9 5 9-5M3 16l9 5 9-5"/>',
    shield: '<path d="M12 3 19 6v5c0 4.5-2.8 7.8-7 10-4.2-2.2-7-5.5-7-10V6l7-3Z"/><path d="m9 12 2 2 4-4"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 17a2.5 2.5 0 0 1 2.5-2.5H20"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    upload: '<path d="M12 16V4m0 0L7 9m5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    external: '<path d="M14 3h7v7M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    spark: '<path d="m12 3 1.6 5.4L19 10l-5.4 1.6L12 17l-1.6-5.4L5 10l5.4-1.6L12 3Z"/><path d="m19 16 .7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/>',
    chart: '<path d="M4 19V5M4 19h17"/><path d="m7 15 4-4 3 2 6-7"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>',
    edit: '<path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3"/>',
    filter: '<path d="M4 6h16M7 12h10m-7 6h4"/>',
    briefcase: '<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    checkcircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.5 2.5L16 9"/>',
    trash: '<path d="M4 7h16M10 11v6m4-6v6M5 7l1 14h12l1-14M9 7V4h6v3"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.1 0l2-2a5 5 0 0 0-7.1-7.1l-1.1 1.1"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20.1l1.1-1.1"/>',
    building: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 7h1m4 0h1M9 11h1m4 0h1M9 15h1m4 0h1M10 21v-3h4v3"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2.3 4.7-4.7 2.3 2.3-4.7 4.7-2.3Z"/>',
    filecheck: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6m-12 5 2 2 4-4"/>',
    message: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z"/>',
    send: '<path d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13"/>',
    chevrondown: '<path d="m6 9 6 6 6-6"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'
  };
  const icon = (name, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ICONS.info}</svg>`;
  const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const initials = (name = '') => name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('') || 'FR';
  const safeURL = (url = '') => /^https?:\/\//i.test(url) ? url : '#';
  const compactDate = (date) => date ? new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' }).format(new Date(date)) : '—';
  const defaultProfile = {
    name: 'Parth Bhuptani', email: 'parthbhuptani10@gmail.com', education: 'B.E. Information and Communication Technology',
    institution: 'Vishwakarma Government Engineering College', graduationYear: '2027',
    skills: 'Next.js, React, TypeScript, Supabase, PostgreSQL, Python, FastAPI, Gemini API, REST APIs',
    interests: 'Full-stack development, AI applications, developer tools, SaaS, early-stage startups',
    locationPreference: 'Anywhere in India', projects: 'FitTrack, PaperPilot, SplitSmart', experience: 'Backend AI Engineering Intern — FlyRank'
  };
  const STORAGE = { profile: 'firstreach.profile.v1', drafts: 'firstreach.drafts.v1', tracker: 'firstreach.tracker.v1', liveFounders: 'firstreach.live-founders.v1', webResults: 'firstreach.web-results.v1', webResultsQuery: 'firstreach.web-results-query.v1', siteResearch: 'firstreach.site-research.v1' };
  const state = { page: 'overview', profile: load(STORAGE.profile, defaultProfile), drafts: load(STORAGE.drafts, []), tracker: load(STORAGE.tracker, {}), liveFounders: load(STORAGE.liveFounders, []), webResults: load(STORAGE.webResults, []), webResultsQuery: load('firstreach.web-results-query.v1', ''), siteResearch: load(STORAGE.siteResearch, {}), siteResearchBusy: {}, webResultsFilter: 'all', webResultsText: '', founders: [], matches: [], selectedFounderId: null, selectedDraftId: null, search: '', sector: 'All sectors', location: 'All locations', researchMode: 'location', researchQuery: '' };
  const view = document.getElementById('view');
  const modalRoot = document.getElementById('modal-root');
  const toastRegion = document.getElementById('toast-region');

  function load(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : structuredClone(fallback); }
    catch { return structuredClone(fallback); }
  }
  function persist() {
    try {
      localStorage.setItem(STORAGE.profile, JSON.stringify(state.profile));
      localStorage.setItem(STORAGE.drafts, JSON.stringify(state.drafts));
      localStorage.setItem(STORAGE.tracker, JSON.stringify(state.tracker));
      localStorage.setItem(STORAGE.liveFounders, JSON.stringify(state.liveFounders.slice(0, 60)));
      localStorage.setItem(STORAGE.webResults, JSON.stringify(state.webResults.slice(0, 60)));
      localStorage.setItem(STORAGE.webResultsQuery, JSON.stringify(state.webResultsQuery));
      localStorage.setItem(STORAGE.siteResearch, JSON.stringify(state.siteResearch));
    } catch { toast('This browser could not save your workspace. Check storage settings.', 'warning'); }
    updateCounts();
  }
  function toast(message, type = 'success') {
    const el = document.createElement('div');
    el.className = 'toast';
    if (type === 'warning') el.style.color = '#946d38';
    el.textContent = message;
    toastRegion.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }
  async function api(path, body) {
    const response = await fetch(path, {
      method: body === undefined ? 'GET' : 'POST',
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);
    return data;
  }
  function mergeFounderRecords(records) {
    const byId = new Map();
    for (const item of records) if (item && item.id) byId.set(item.id, item);
    return [...byId.values()];
  }
  async function refreshMatches() {
    try { state.matches = await api('/api/matches', { profile: state.profile, founders: state.founders }); }
    catch (error) { toast(`Could not refresh recommendations: ${error.message}`, 'warning'); state.matches = state.founders.map(f => ({ ...f, matchScore: 50, reasons: ['Review this company to assess your fit.'], matchedSkills: [] })); }
    if (!state.selectedFounderId || !state.matches.some(item => item.id === state.selectedFounderId)) state.selectedFounderId = state.matches[0]?.id || null;
  }
  function updateCounts() {
    document.getElementById('founder-nav-count').textContent = String(state.founders.length).padStart(2, '0');
    document.getElementById('draft-nav-count').textContent = String(state.drafts.length);
    const name = state.profile.name || 'Your profile';
    document.getElementById('sidebar-user-name').textContent = name;
    document.querySelectorAll('.avatar').forEach(el => { if (!el.classList.contains('avatar-small')) el.textContent = initials(name); });
    document.querySelectorAll('.avatar-small').forEach(el => el.textContent = initials(name));
  }
  function activateNav() {
    document.querySelectorAll('.nav-item').forEach(button => button.classList.toggle('active', button.dataset.page === state.page));
    const labels = { overview: 'Overview', discover: 'Find founders', profile: 'My profile', drafts: 'Email drafts', tracker: 'Outreach tracker' };
    document.getElementById('page-crumb').textContent = labels[state.page] || 'Overview';
    updateCounts();
  }
  function setPage(page) {
    if (!['overview', 'discover', 'profile', 'drafts', 'tracker'].includes(page)) return;
    state.page = page;
    activateNav();
    renderPage();
    document.getElementById('sidebar').classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function pageHead(eyebrow, title, subtitle, actions = '') {
    return `<div class="page-head"><div><div class="eyebrow">${escapeHTML(eyebrow)}</div><h1>${escapeHTML(title)}</h1><p>${escapeHTML(subtitle)}</p></div><div class="head-actions">${actions}</div></div>`;
  }
  function scorePill(score) {
    const cls = score >= 75 ? '' : score >= 55 ? 'medium' : 'low';
    return `<span class="score-pill ${cls}">${score}% match</span>`;
  }
  function getStatus(id) { return state.tracker[id]?.status || 'Draft'; }
  function getFounder(id) { return state.founders.find(item => item.id === id); }
  function getMatch(id) { return state.matches.find(item => item.id === id); }
  function renderPage() {
    if (state.page === 'overview') renderOverview();
    if (state.page === 'profile') renderProfile();
    if (state.page === 'discover') renderDiscover();
    if (state.page === 'drafts') renderDrafts();
    if (state.page === 'tracker') renderTracker();
  }
  function renderOverview() {
    const drafted = state.drafts.length;
    const approved = state.drafts.filter(d => d.status === 'Approved').length;
    const contacted = Object.values(state.tracker).filter(t => t.status === 'Contacted' || t.status === 'Replied').length;
    const replies = Object.values(state.tracker).filter(t => t.status === 'Replied').length;
    const topMatches = [...state.matches].sort((a, b) => b.matchScore - a.matchScore).slice(0, 4);
    const activity = state.drafts.slice().sort((a,b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)).slice(0, 4);
    view.innerHTML = `${pageHead('YOUR WORKSPACE', 'A more thoughtful way to reach out.', 'Find founders whose work connects with your background, then start with a message that feels personal.', `<button class="btn btn-primary" data-nav="discover">Explore founders ${icon('arrow')}</button>`)}
      <section class="grid stats-grid">
        <div class="stat-card"><div class="stat-top">Companies in your workspace <span class="stat-icon">${icon('building')}</span></div><div class="stat-value">${new Set(state.founders.map(founder => founder.company)).size}</div><div class="stat-foot">Across ${state.founders.length} founder / leadership records</div></div>
        <div class="stat-card"><div class="stat-top">Email drafts <span class="stat-icon">${icon('mail')}</span></div><div class="stat-value">${drafted}</div><div class="stat-foot">Personalized drafts saved in this browser</div></div>
        <div class="stat-card"><div class="stat-top">Approved <span class="stat-icon">${icon('checkcircle')}</span></div><div class="stat-value">${approved}</div><div class="stat-foot">Reviewed and ready for your next step</div></div>
        <div class="stat-card"><div class="stat-top">Replies tracked <span class="stat-icon">${icon('message')}</span></div><div class="stat-value">${replies}</div><div class="stat-foot">Manually updated conversation status</div></div>
      </section>
      <section class="grid overview-grid">
        <div class="panel"><div class="panel-head"><div><div class="panel-title">Your outreach pipeline</div><div class="panel-subtitle">A simple view of where your conversations stand</div></div><button class="btn btn-quiet" data-nav="tracker">Open tracker ${icon('arrow')}</button></div>
          <div class="pipeline">
            ${pipelineCell('Drafts', state.drafts.filter(d=>d.status==='Draft').length, Math.min(100, state.drafts.filter(d=>d.status==='Draft').length*25))}
            ${pipelineCell('Approved', approved, Math.min(100, approved*25))}
            ${pipelineCell('Contacted', Object.values(state.tracker).filter(t=>t.status==='Contacted').length, Math.min(100, Object.values(state.tracker).filter(t=>t.status==='Contacted').length*25))}
            ${pipelineCell('Replies', replies, Math.min(100, replies*25))}
          </div>
          <div class="panel-head" style="margin:23px 0 12px"><div><div class="panel-title">A few relevant founders</div><div class="panel-subtitle">Ranked against your current profile</div></div><button class="text-link" data-nav="discover">See all founders →</button></div>
          ${renderFounderTable(topMatches, true)}
        </div>
        <div class="panel"><div class="panel-head"><div><div class="panel-title">Recent activity</div><div class="panel-subtitle">Your latest drafts and updates</div></div></div>
          ${activity.length ? `<div class="activity-list">${activity.map(d=>`<div class="activity-item"><div class="activity-icon">${icon('mail')}</div><div class="activity-copy"><strong>${escapeHTML(d.company)} · ${escapeHTML(d.status || 'Draft')}</strong><span>${escapeHTML(d.founderName)} · ${compactDate(d.updatedAt || d.createdAt)}</span></div></div>`).join('')}</div>` : `<div class="activity-empty">Nothing here yet. Start by exploring founders and creating your first outreach draft.</div>`}
        </div>
      </section>
      <section class="quick-start"><div><h3>Start with the people, not the pitch.</h3><p>Review your background, find a relevant founder and build a draft from details you can actually verify.</p></div><div class="quick-start-actions"><button class="btn" data-nav="profile">Review profile</button><button class="btn btn-primary" data-nav="discover">Find founders ${icon('arrow')}</button></div></section>`;
  }
  function pipelineCell(label, value, width) { return `<div class="pipeline-cell"><div class="pipeline-label">${label}</div><div class="pipeline-value">${value}</div><div class="pipeline-bar"><span style="width:${width}%"></span></div></div>`; }
  function renderFounderTable(records, showProfileAction = true) {
    if (!records.length) return `<div class="table-empty">${state.founders.length ? 'No founder records match these filters. Try another search or sector.' : 'Your founder database is empty. Run a founder search or review the starter research sources.'}</div>`;
    return `<div class="table-wrap"><table class="data-table"><thead><tr><th>Founder / person</th><th>Company</th><th>Sector</th><th>Match</th><th>Why this match</th>${showProfileAction ? '<th>Profile</th>' : ''}</tr></thead><tbody>${records.map(founder => {
      const reasons = Array.isArray(founder.reasons) ? founder.reasons.slice(0, 2) : [];
      const reasonText = reasons.length ? reasons.join(' ') : 'Profile and company are in your researched founder database. Review the background and source before outreach.';
      return `<tr><td><div class="person-cell"><div class="person-initial">${initials(founder.name)}</div><div><strong>${escapeHTML(founder.name)}</strong><small>${escapeHTML(founder.role)}</small></div></div></td><td><div class="company-text"><strong>${escapeHTML(founder.company)}</strong><small>${escapeHTML(founder.location)}${founder.companyStage ? ` · ${escapeHTML(founder.companyStage)}` : ''}</small></div></td><td><span class="sector-pill">${escapeHTML(founder.sector)}</span></td><td>${scorePill(founder.matchScore || 50)}</td><td><span class="match-reason-cell">${escapeHTML(reasonText)}</span></td>${showProfileAction ? `<td><button class="table-action" data-founder="${escapeHTML(founder.id)}">View profile ${icon('chevron')}</button></td>` : ''}</tr>`;
    }).join('')}</tbody></table></div>`;
  }
  function renderProfile() {
    const p = state.profile;
    view.innerHTML = `${pageHead('YOUR BACKGROUND', 'Your profile, in your words.', 'Add a resume or enter your details. FirstReach uses these facts to explain why a company may be relevant.', `<button class="btn btn-primary" id="save-profile-top">Save profile</button>`)}
      <div class="profile-grid">
        <section class="panel">
          <div class="panel-head"><div><div class="panel-title">Start with your resume</div><div class="panel-subtitle">PDF only · Up to 5 MB · Processed in your browser</div></div></div>
          <div class="upload-card" id="upload-card"><div class="upload-symbol">${icon('upload')}</div><strong>Drop your resume here</strong><p>Upload a PDF and we’ll pull out the details that matter for founder matching. You can review everything before saving.</p><label class="btn btn-primary" for="resume-file">Choose PDF</label><input type="file" id="resume-file" accept="application/pdf,.pdf" hidden><div class="upload-meta">Your original PDF is not sent to FirstReach.</div><div class="file-name" id="file-name"></div></div>
          <div id="resume-feedback" class="inline-note" style="margin-top:13px">We’ll extract text from the PDF, suggest profile fields and let you correct them. Scanned image-only PDFs may need manual text entry.</div>
          <details class="resume-text"><summary>Paste resume text instead</summary><textarea id="resume-paste" class="field-textarea" placeholder="Paste the text from your resume here..."></textarea><button class="btn btn-soft" id="parse-paste" style="margin-top:8px">Extract profile details</button></details>
          <div class="inline-note" style="margin-top:14px">Tip: accurate skills and project descriptions lead to better explanations. We do not infer personal connections that aren't in your profile or our sources.</div>
        </section>
        <section class="panel">
          <div class="profile-card-head"><div class="profile-large-avatar">${initials(p.name)}</div><div><strong>Profile details</strong><span>Review and edit the extracted information</span></div></div>
          <form id="profile-form">
            <div class="field-row"><div class="field-group"><label class="field-label" for="p-name">Full name</label><input class="field-input" id="p-name" name="name" value="${escapeHTML(p.name)}" required></div><div class="field-group"><label class="field-label" for="p-email">Email</label><input class="field-input" id="p-email" name="email" type="email" value="${escapeHTML(p.email)}"></div></div>
            <div class="field-group"><label class="field-label" for="p-education">Education / degree</label><input class="field-input" id="p-education" name="education" value="${escapeHTML(p.education)}" placeholder="e.g. B.E. Computer Engineering"></div>
            <div class="field-row"><div class="field-group"><label class="field-label" for="p-institution">College / institution</label><input class="field-input" id="p-institution" name="institution" value="${escapeHTML(p.institution)}"></div><div class="field-group"><label class="field-label" for="p-year">Graduation year</label><input class="field-input" id="p-year" name="graduationYear" value="${escapeHTML(p.graduationYear)}" inputmode="numeric"></div></div>
            <div class="field-group"><label class="field-label" for="p-skills">Skills</label><textarea class="field-textarea" id="p-skills" name="skills" placeholder="React, TypeScript, Python...">${escapeHTML(p.skills)}</textarea><div class="field-help">Separate skills with commas. Use skills you can confidently discuss.</div></div>
            <div class="field-row"><div class="field-group"><label class="field-label" for="p-interests">Areas you're interested in</label><textarea class="field-textarea" id="p-interests" name="interests">${escapeHTML(p.interests)}</textarea></div><div class="field-group"><label class="field-label" for="p-location">Location preference</label><input class="field-input" id="p-location" name="locationPreference" value="${escapeHTML(p.locationPreference || 'Anywhere in India')}" placeholder="Anywhere in India, Bengaluru..."></div></div>
            <div class="field-group"><label class="field-label" for="p-projects">Projects you've built</label><textarea class="field-textarea" id="p-projects" name="projects">${escapeHTML(p.projects)}</textarea></div>
            <div class="field-group"><label class="field-label" for="p-experience">Experience</label><textarea class="field-textarea" id="p-experience" name="experience">${escapeHTML(p.experience)}</textarea></div>
            <div class="editor-actions"><span class="field-help">Your editable profile is saved in this browser.</span><button class="btn btn-primary" type="submit">Save profile ${icon('check')}</button></div>
          </form>
        </section>
      </div>`;
    document.getElementById('profile-form').addEventListener('submit', saveProfileFromForm);
    document.getElementById('save-profile-top').addEventListener('click', () => document.getElementById('profile-form').requestSubmit());
    document.getElementById('resume-file').addEventListener('change', handleResumeFile);
    const uploadCard = document.getElementById('upload-card');
    uploadCard.addEventListener('dragover', e => { e.preventDefault(); uploadCard.classList.add('dragover'); });
    uploadCard.addEventListener('dragleave', () => uploadCard.classList.remove('dragover'));
    uploadCard.addEventListener('drop', e => { e.preventDefault(); uploadCard.classList.remove('dragover'); const file = e.dataTransfer.files?.[0]; if (file) processResume(file); });
    document.getElementById('parse-paste').addEventListener('click', () => applyExtractedText(document.getElementById('resume-paste').value));
  }
  function saveProfileFromForm(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    state.profile = Object.fromEntries(form.entries());
    persist();
    refreshMatches().then(() => { toast('Profile saved. Founder recommendations are updated.'); if (state.page === 'profile') renderProfile(); });
  }
  async function handleResumeFile(event) {
    const file = event.target.files?.[0];
    if (file) await processResume(file);
    event.target.value = '';
  }
  async function processResume(file) {
    const feedback = document.getElementById('resume-feedback');
    if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') return toast('Please select a PDF resume.', 'warning');
    if (file.size > 5 * 1024 * 1024) return toast('Please use a PDF under 5 MB.', 'warning');
    document.getElementById('file-name').style.display = 'block';
    document.getElementById('file-name').textContent = `${file.name} · ${(file.size / 1024).toFixed(0)} KB`;
    if (!window.pdfjsLib) {
      feedback.className = 'inline-note warning-note';
      feedback.textContent = 'The PDF text reader could not load. Use “Paste resume text instead” to continue; your file has not been uploaded.';
      toast('PDF reader unavailable. Paste the resume text instead.', 'warning');
      return;
    }
    feedback.className = 'inline-note';
    feedback.textContent = 'Reading your PDF in this browser…';
    try {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
      const buffer = await file.arrayBuffer();
      const pdf = await window.pdfjsLib.getDocument({ data: new Uint8Array(buffer) }).promise;
      const pages = [];
      for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
        const page = await pdf.getPage(pageNumber);
        const content = await page.getTextContent();
        const rows = [];
        for (const item of content.items) {
          const value = String(item.str || '').trim();
          if (!value) continue;
          const y = Number(item.transform?.[5] || 0);
          const x = Number(item.transform?.[4] || 0);
          let row = rows.find(candidate => Math.abs(candidate.y - y) < 2);
          if (!row) { row = { y, items: [] }; rows.push(row); }
          row.items.push({ x, value });
        }
        const pageText = rows
          .sort((a, b) => b.y - a.y)
          .map(row => row.items.sort((a, b) => a.x - b.x).map(item => item.value).join(' '))
          .join('\n');
        pages.push(pageText);
      }
      const text = pages.join('\n');
      if (text.trim().length < 60) {
        feedback.className = 'inline-note warning-note';
        feedback.textContent = 'This PDF appears to be image-only or has very little selectable text. Paste the resume text below or enter the details manually.';
        document.getElementById('resume-paste').value = text;
        document.querySelector('.resume-text').open = true;
        return;
      }
      document.getElementById('resume-paste').value = text;
      const count = applyExtractedText(text, false);
      feedback.className = 'inline-note success-note';
      feedback.textContent = `Read ${pdf.numPages} page${pdf.numPages === 1 ? '' : 's'} and suggested ${count} profile fields. Please review every field before saving.`;
      toast('Resume extracted. Review the suggested fields before saving.');
    } catch (error) {
      feedback.className = 'inline-note warning-note';
      feedback.textContent = `Could not read this PDF (${error.message}). Try exporting it as a text-based PDF or paste its text instead.`;
      toast('Could not extract this PDF. You can paste the text instead.', 'warning');
    }
  }
  function applyExtractedText(text, notify = true) {
    const raw = String(text || '').replace(/\r/g, '\n').replace(/[\t ]+/g, ' ').replace(/\n{2,}/g, '\n').trim();
    if (raw.length < 40) { toast('Add a little more resume text before extracting.', 'warning'); return 0; }
    const lines = raw.split('\n').map(line => line.trim()).filter(line => line.length > 1);
    const email = raw.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
    const skillDictionary = ['Next.js','React','TypeScript','JavaScript','Node.js','Python','FastAPI','Django','Flask','Supabase','PostgreSQL','MongoDB','SQL','REST APIs','HTML','CSS','Tailwind CSS','Git','Docker','AWS','Gemini API','OpenAI API','Machine Learning','Artificial Intelligence','RAG','LangChain','Streamlit','Java','C++'];
    const foundSkills = skillDictionary.filter(skill => new RegExp(skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(raw));
    const degree = raw.match(/(B\.?E\.?\s*(?:in\s+)?[A-Za-z &]+|B\.?Tech\.?\s*(?:in\s+)?[A-Za-z &]+|Bachelor of [A-Za-z ]+|M\.?E\.?\s*(?:in\s+)?[A-Za-z &]+|M\.?Tech\.?\s*(?:in\s+)?[A-Za-z &]+)/i)?.[0];
    const collegeLine = lines.find(line => /(college|university|institute|school of)/i.test(line) && line.length < 100);
    const graduation = raw.match(/(?:graduat(?:ion|ing)|expected|class of|batch of)[^\d]{0,15}(20\d{2})/i)?.[1] || raw.match(/\b20(?:2[6-9]|3[0-2])\b/)?.[0];
    const projectNames = ['FitTrack','PaperPilot','SplitSmart','AI Travel Planner','PromptGenius','URL Shortener','Dukaan Saathi'];
    const foundProjects = projectNames.filter(project => new RegExp(project.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(raw));
    const candidateName = lines.slice(0, 8).find(line => /^[A-Za-z][A-Za-z .'-]{3,45}$/.test(line) && !/(resume|curriculum|vitae|profile|engineer|developer|student)/i.test(line));
    let count = 0;
    const setField = (id, value) => { const el = document.getElementById(id); if (el && value) { el.value = value; count++; } };
    setField('p-name', candidateName);
    setField('p-email', email);
    setField('p-education', degree);
    setField('p-institution', collegeLine);
    setField('p-year', graduation);
    if (foundSkills.length) setField('p-skills', foundSkills.join(', '));
    if (foundProjects.length) setField('p-projects', foundProjects.join(', '));
    if (notify) toast(`Found ${count} possible profile fields. Review them before saving.`);
    return count;
  }
  function filteredWebResults() {
    return state.webResults.filter(item => {
      const matchesType = state.webResultsFilter === 'all' || item.type === state.webResultsFilter;
      const q = state.webResultsText.toLowerCase().trim();
      const matchesText = !q || `${item.title} ${item.snippet} ${item.domain} ${item.query}`.toLowerCase().includes(q);
      return matchesType && matchesText;
    });
  }
  function deriveCompanySearchQuery(item) {
    const title = String(item.title || '').replace(/\s*\|\s*LinkedIn\s*$/i, '').trim();
    const cleaned = title
      .replace(/^(about|careers at|jobs at|company profile:?)\s+/i, '')
      .replace(/\s+(official website|company profile|homepage|team|leadership|careers).*$/i, '')
      .trim();
    if (item.company && item.company.length > 1) return item.company;
    if (cleaned && cleaned.length < 90) return cleaned;
    return item.domain.replace(/^www\./, '').split('.')[0].replace(/[-_]/g, ' ');
  }
  function isPersonSearchResult(item) {
    return ['linkedin-profile', 'founder-directory-profile'].includes(item.type) && Boolean(item.personName) && Boolean(item.isFounderCandidate);
  }
  function renderFounderProfileCard(item, savedIds) {
    const saved = savedIds.has(item.id);
    const founderLabel = item.isFounderCandidate ? 'Founder / leadership profile' : 'Professional profile · confirm current role';
    const companyText = item.company || 'Company to verify from profile';
    const profileHref = item.linkedinUrl || item.url;
    const profileLabel = item.linkedinUrl ? 'Open LinkedIn profile' : 'Open founder source';
    const directProfile = `<a class="linkedin-result-link" href="${safeURL(profileHref)}" target="_blank" rel="noopener noreferrer">${profileLabel} ${icon('external')}</a>`;
    return `<article class="founder-search-card">
      <div class="founder-search-card-top"><span class="web-type-pill ${item.type === 'founder-directory-profile' ? 'type-founder-directory-profile' : 'type-linkedin-profile'}">${founderLabel}</span><span class="founder-source-domain">${escapeHTML(item.domain)}</span></div>
      <div class="founder-search-person"><div class="person-initial">${initials(item.personName)}</div><div><h3>${escapeHTML(item.personName)}</h3><p>${escapeHTML(item.role || 'Role to verify')} · ${escapeHTML(companyText)}</p></div></div>
      <p class="founder-search-snippet">${escapeHTML(item.snippet || "Open the public profile and verify the person's current role and company.")}</p>
      <div class="founder-search-foot"><div>${directProfile}<a class="source-link" href="${safeURL(item.url)}" target="_blank" rel="noopener noreferrer">Search source ${icon('external')}</a></div><button class="btn btn-small ${saved ? 'btn-soft' : 'btn-primary'}" data-action="save-web-lead" data-result-id="${escapeHTML(item.id)}" ${saved ? 'disabled' : ''}>${saved ? 'Saved to founder list' : 'Save founder'}</button></div>
      <div class="founder-search-caveat">${item.linkedinUrl ? 'Publicly indexed LinkedIn profile.' : 'Public founder-directory source.'} Confirm current role and company before outreach.</div>
    </article>`;
  }
  function renderProfessionalProfileCard(item) {
    return `<article class="founder-search-card professional-search-card">
      <div class="founder-search-card-top"><span class="web-type-pill type-linkedin-profile">Professional profile · founder status not established</span><span class="founder-source-domain">${escapeHTML(item.domain)}</span></div>
      <div class="founder-search-person"><div class="person-initial">${initials(item.personName)}</div><div><h3>${escapeHTML(item.personName)}</h3><p>${escapeHTML(item.role || 'Professional profile')} ${item.company ? `· ${escapeHTML(item.company)}` : ''}</p></div></div>
      <p class="founder-search-snippet">${escapeHTML(item.snippet || "This public profile may help identify the company's leadership, but the current founder role was not established by the indexed result.")}</p>
      <div class="founder-search-foot"><div><a class="linkedin-result-link" href="${safeURL(item.linkedinUrl || item.url)}" target="_blank" rel="noopener noreferrer">Open LinkedIn profile ${icon('external')}</a></div></div>
      <div class="founder-search-caveat">Not added to founder recommendations until a founder or leadership role is supported by a source.</div>
    </article>`;
  }
  function renderCompanySourceCard(item) {
    const query = deriveCompanySearchQuery(item);
    const research = state.siteResearch[item.id];
    const canInspect = item.type === 'company-web';
    const contacts = research?.contacts || [];
    const contactSummary = research ? `<div class="site-contact-results"><div class="site-contact-heading">${contacts.length ? `${contacts.length} published contact${contacts.length === 1 ? '' : 's'} found` : 'No public emails found on inspected pages'}</div>${contacts.map(contact => `<div class="site-contact-item"><div><strong>${escapeHTML(contact.address)}</strong><span>${contact.kind === 'founder' ? `Founder contact${contact.founderName ? ` · ${escapeHTML(contact.founderName)}` : ''}` : contact.kind === 'careers' ? 'Careers / hiring inbox' : 'General company inbox'} · ${contact.mxStatus === 'mx-records-found-domain-only' ? 'Domain MX found; mailbox not verified' : 'Mailbox not verified'}</span><a href="${safeURL(contact.sourceUrl)}" target="_blank" rel="noopener noreferrer">Published source ${icon('external')}</a></div><button class="table-action" data-action="copy-address" data-email="${escapeHTML(contact.address)}">Copy</button></div>`).join('')}${research.careersUrl ? `<a class="careers-result-link" href="${safeURL(research.careersUrl)}" target="_blank" rel="noopener noreferrer">Official careers page ${icon('external')}</a>` : ''}${(research.warnings || []).map(warning => `<p class="site-contact-warning">${escapeHTML(warning)}</p>`).join('')}</div>` : '';
    const inspectAction = canInspect ? `<button class="btn btn-small btn-outline" data-action="inspect-site" data-result-id="${escapeHTML(item.id)}" ${state.siteResearchBusy[item.id] ? 'disabled' : ''}>${state.siteResearchBusy[item.id] ? 'Inspecting…' : research ? 'Refresh contacts' : 'Find published contacts'}</button>` : '';
    return `<article class="company-source-card"><div class="web-result-meta"><span class="web-type-pill type-${escapeHTML(item.type)}">${escapeHTML(item.typeLabel)}</span><span>${escapeHTML(item.domain)}</span></div><a class="web-result-title" href="${safeURL(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.title)} ${icon('external')}</a><p>${escapeHTML(item.snippet || 'Open the source to verify the company and its current activity.')}</p>${contactSummary}<div class="company-source-actions"><a class="source-link" href="${safeURL(item.url)}" target="_blank" rel="noopener noreferrer">Open source ${icon('external')}</a><div>${inspectAction}<button class="btn btn-small btn-primary" data-action="research-company-founders" data-query="${escapeHTML(query)}">Find this company’s founders ${icon('arrow')}</button></div></div></article>`;
  }
  function renderCareerSourceCard(item) {
    return `<article class="company-source-card"><div class="web-result-meta"><span class="web-type-pill type-careers">Jobs / careers</span><span>${escapeHTML(item.domain)}</span></div><a class="web-result-title" href="${safeURL(item.url)}" target="_blank" rel="noopener noreferrer">${escapeHTML(item.title)} ${icon('external')}</a><p>${escapeHTML(item.snippet || 'Open the listing to check whether the role is still active.')}</p><div class="company-source-actions"><a class="source-link" href="${safeURL(item.url)}" target="_blank" rel="noopener noreferrer">Open opportunity ${icon('external')}</a></div></article>`;
  }
  function renderWebResultCards(filtered) {
    const savedIds = new Set(state.founders.map(item => item.id));
    const people = filtered.filter(isPersonSearchResult);
    const professionals = filtered.filter(item => item.type === 'linkedin-profile' && item.personName && !item.isFounderCandidate);
    const companies = filtered.filter(item => ['company-web', 'startup-directory', 'news-directory', 'linkedin'].includes(item.type));
    const jobs = filtered.filter(item => item.type === 'careers');
    const sections = [];
    if (people.length) sections.push(`<section class="research-result-section"><div class="research-section-heading"><div><h3>Founder and leadership profiles</h3><p>These results identify a founder / leadership role in the indexed title or snippet. Open the source to verify that the role is current.</p></div><span>${people.length}</span></div><div class="founder-search-grid">${people.map(item => renderFounderProfileCard(item, savedIds)).join('')}</div></section>`);
    if (professionals.length) sections.push(`<section class="research-result-section"><div class="research-section-heading"><div><h3>Other professional profiles</h3><p>Useful leads for manual research, but the search result did not establish a founder role. They are not included in founder recommendations.</p></div><span>${professionals.length}</span></div><div class="founder-search-grid">${professionals.map(renderProfessionalProfileCard).join('')}</div></section>`);
    if (companies.length) sections.push(`<section class="research-result-section"><div class="research-section-heading"><div><h3>Startup and company sources</h3><p>Use these sources to identify companies, verify teams and research founders. They are not founder records by themselves.</p></div><span>${companies.length}</span></div><div class="web-results-grid">${companies.map(renderCompanySourceCard).join('')}</div></section>`);
    if (jobs.length) sections.push(`<section class="research-result-section"><div class="research-section-heading"><div><h3>Careers and openings</h3><p>Separate opportunity links. Check the listing on the employer’s website before applying.</p></div><span>${jobs.length}</span></div><div class="web-results-grid">${jobs.map(renderCareerSourceCard).join('')}</div></section>`);
    return sections.length ? sections.join('') : `<div class="web-results-empty"><strong>No founder or company sources matched these filters.</strong><br>Try a specific company, a narrower industry, or another city.</div>`;
  }
  function renderWebResults() {
    const filtered = filteredWebResults();
    return `<section class="panel web-results-panel" id="web-results-panel">
      <div class="panel-head web-results-head"><div><div class="panel-title">Founder and startup research</div><div class="panel-subtitle"><span id="web-results-count-text">${filtered.length} of ${state.webResults.length}</span> indexed sources ${state.webResultsQuery ? `· Search: ${escapeHTML(state.webResultsQuery)}` : '· Your research will appear here'} ${state.webResults.length ? `· ${escapeHTML([...new Set(state.webResults.map(item=>item.provider))].join(', '))}` : ''}</div></div><span class="web-result-count">${state.webResults.filter(isPersonSearchResult).length} people</span></div>
      <div class="research-summary-strip"><div><strong>${state.webResults.filter(item => ['linkedin-profile','founder-directory-profile'].includes(item.type) && item.isFounderCandidate).length}</strong><span>Founder / leader profiles</span></div><div><strong>${state.webResults.filter(item => ['company-web','startup-directory','news-directory','linkedin'].includes(item.type)).length}</strong><span>Supporting company sources</span></div><div><strong>${state.founders.length}</strong><span>People in your database</span></div></div>
      <div class="web-result-toolbar"><label class="searchbox">${icon('search')}<input id="web-result-search" value="${escapeHTML(state.webResultsText)}" placeholder="Filter founders, companies or sources…" aria-label="Filter research results"></label>
        <select id="web-result-source" class="select-control" aria-label="Filter result type">
          ${[['all','All research'],['linkedin-profile','LinkedIn profiles'],['founder-directory-profile','Founder directories'],['company-web','Company websites'],['startup-directory','Startup directories'],['news-directory','Startup news / ecosystem'],['linkedin','LinkedIn company pages'],['careers','Jobs & careers']].map(([value,label])=>`<option value="${value}" ${state.webResultsFilter===value?'selected':''}>${label}</option>`).join('')}
        </select><span class="filter-count" id="web-results-filter-count">${filtered.length} sources</span></div>
      <div class="web-results-content" id="web-results-grid">${state.webResults.length ? renderWebResultCards(filtered) : '<div class="web-results-empty">Start with a city, industry or company. FirstReach will prioritize people and startup sources—not general job-search results.</div>'}</div>
      <div class="web-results-note">Profiles and company information come from public search indexes. Verify current roles and contact details from the linked source. LinkedIn profile links are publicly indexed URLs only; no private profile access or invented email addresses.</div>
    </section>`;
  }

  async function updateSearchProviderBadge() {
    const badge = document.getElementById('search-provider-badge');
    if (!badge) return;
    try {
      const health = await api('/api/health');
      const providers = Array.isArray(health.configuredSearchProviders) ? health.configuredSearchProviders : [];
      const reliable = providers.includes('Google Search via Serper') || providers.includes('Tavily');
      badge.classList.toggle('is-warning', !reliable);
      badge.title = reliable
        ? `Connected search provider: ${providers.join(', ')}`
        : 'No reliable search API key is configured. Public no-key fallbacks can be rate-limited. Add SERPER_API_KEY or TAVILY_API_KEY to the server .env file.';
      badge.innerHTML = `<i></i>${reliable ? (providers.includes('Google Search via Serper') ? 'Google Search connected' : 'Web search connected') : 'Search API key needed'}`;
    } catch {
      badge.classList.add('is-warning');
      badge.title = 'Could not check the local search server.';
      badge.innerHTML = '<i></i> Search status unavailable';
    }
  }

  function renderDiscover() {
    const filtered = filterMatches();
    const selected = filtered.find(item => item.id === state.selectedFounderId) || filtered[0] || null;
    if (selected) state.selectedFounderId = selected.id;
    view.innerHTML = `${pageHead('FOUNDER DISCOVERY', 'Find the people behind the startups.', 'Review 19 source-backed people across 13 Indian companies, rank them against your profile and expand the founder database with live public research.', `<button class="btn" data-nav="profile">Edit my profile ${icon('user')}</button>`)}
      <section class="panel live-research-panel"><div class="research-heading"><div><div class="panel-title">Expand your founder research</div><div class="panel-subtitle">Search public founder directories and indexed professional profiles. Supporting company pages appear separately; generic job boards are excluded from founder search.</div></div><span class="live-label"><i></i> ${state.webResults.length ? 'Research ready' : 'Live research'}</span></div>
        <div class="research-controls"><div class="research-modes">
          <label><input type="radio" name="research-mode" value="location" ${state.researchMode==='location'?'checked':''}><span>By city</span></label>
          <label><input type="radio" name="research-mode" value="industry" ${state.researchMode==='industry'?'checked':''}><span>By industry</span></label>
          <label><input type="radio" name="research-mode" value="company" ${state.researchMode==='company'?'checked':''}><span>By company</span></label>
          <label><input type="radio" name="research-mode" value="careers" ${state.researchMode==='careers'?'checked':''}><span>Jobs & careers</span></label>
        </div>
          <form id="research-form" class="research-form"><input class="field-input" id="research-query" value="${escapeHTML(state.researchQuery)}" placeholder="${state.researchMode==='company'?'Company name or website (e.g. Sarvam AI)':state.researchMode==='location'?'City (e.g. Ahmedabad, Bengaluru, Mumbai)':state.researchMode==='industry'?'Industry (e.g. AI, SaaS, fintech, edtech)': 'Role, skill, company or location (e.g. Next.js jobs Ahmedabad)'}" required><button class="btn btn-primary" type="submit" id="research-submit">${state.researchMode==='careers' ? 'Search openings' : 'Find founders'} ${icon('arrow')}</button></form></div>
        <div id="research-feedback" class="research-feedback">Search is focused on founder and company discovery. City and industry searches exclude generic job aggregators; use Jobs & careers when you want vacancy listings. Your Tavily key stays on this server.</div>
      </section>
      <div class="saved-leads-heading"><div><h2>Recommended founders</h2><p>${state.founders.length} source-backed people across ${new Set(state.founders.map(f=>f.company)).size} companies, ranked against your profile. Save additional people from live research below.</p></div><span class="saved-leads-count">${state.founders.length} people</span></div>
      <div class="toolbar"><label class="searchbox">${icon('search')}<input id="founder-search" value="${escapeHTML(state.search)}" placeholder="Filter by founder, company or skill…" aria-label="Filter saved founders"></label><select id="sector-filter" class="select-control" aria-label="Filter by sector">${['All sectors', ...new Set(state.founders.map(f=>f.sector))].map(s=>`<option ${s===state.sector?'selected':''}>${escapeHTML(s)}</option>`).join('')}</select><select id="location-filter" class="select-control" aria-label="Filter by location">${['All locations', ...new Set(state.founders.map(f=>f.location).filter(Boolean))].sort().map(s=>`<option ${s===state.location?'selected':''}>${escapeHTML(s)}</option>`).join('')}</select><span class="filter-count" id="filter-count">${filtered.length} of ${state.founders.length} founder records</span></div>
      <div class="split-layout"><section id="founder-results">${renderFounderTable(filtered, true)}</section><aside id="founder-detail" class="panel founder-detail">${selected ? renderFounderDetail(selected) : `<div class="table-empty">No founder records are available.</div>`}</aside></div>
      ${renderWebResults()}
      <div class="inline-note" style="margin-top:14px">Search sources are discovery evidence, not verified hiring status. Founder email addresses are included only when published with defensible evidence. No real outreach is sent during this assignment.</div>`;
    document.getElementById('founder-search').addEventListener('input', event => { state.search = event.target.value; updateFounderResults(); });
    document.getElementById('sector-filter').addEventListener('change', event => { state.sector = event.target.value; updateFounderResults(); });
    document.getElementById('location-filter').addEventListener('change', event => { state.location = event.target.value; updateFounderResults(); });
    document.querySelectorAll('input[name=research-mode]').forEach(input => input.addEventListener('change', event => { state.researchMode = event.target.value; renderDiscover(); }));
    document.getElementById('research-form').addEventListener('submit', async event => { event.preventDefault(); state.researchQuery = document.getElementById('research-query').value.trim(); await runLiveResearch(); });
    const webSearch = document.getElementById('web-result-search');
    if (webSearch) webSearch.addEventListener('input', event => { state.webResultsText = event.target.value; updateWebResults(); });
    const webSource = document.getElementById('web-result-source');
    if (webSource) webSource.addEventListener('change', event => { state.webResultsFilter = event.target.value; updateWebResults(); });
    void updateSearchProviderBadge();
  }

  async function runLiveResearch() {
    const feedback = document.getElementById('research-feedback');
    const button = document.getElementById('research-submit');
    const query = state.researchQuery;
    if (!query) return;
    button.disabled = true;
    button.textContent = 'Searching the web…';
    feedback.className = 'research-feedback research-loading';
    feedback.textContent = state.researchMode === 'careers' ? `Searching public job and careers sources for “${query}”…` : `Finding founder profiles and Indian startup sources for “${query}”. Generic job-board results are excluded…`;
    try {
      const result = await api('/api/research/web', { query, mode: state.researchMode });
      state.webResults = Array.isArray(result.results) ? result.results : [];
      state.webResultsQuery = query;
      state.webResultsFilter = 'all';
      state.webResultsText = '';
      state.search = '';
      state.sector = 'All sectors';
      const cityMatch = state.researchMode === 'location'
        ? state.founders.find(founder => String(founder.location || '').toLowerCase().startsWith(query.toLowerCase()))?.location
        : '';
      state.location = cityMatch || 'All locations';
      persist();
      renderDiscover();
      const currentFeedback = document.getElementById('research-feedback');
      const providers = (result.providers || []).join(', ');
      currentFeedback.className = 'research-feedback research-success';
      currentFeedback.innerHTML = state.researchMode === 'careers'
        ? `<strong>${result.careersSources || 0} careers / job sources found.</strong> ${result.resultCount || state.webResults.length} sources from ${escapeHTML(providers)}. Verify each vacancy on the employer's own site before applying.`
        : `<strong>${result.founderMatches || 0} founder / leadership profiles, ${result.professionalProfiles || 0} other professional profiles and ${result.companySources || 0} company sources found.</strong> ${result.resultCount || state.webResults.length} relevant sources from ${escapeHTML(providers)}. Only founder / leadership profiles can be saved to your ranked founder database; company sources are supporting evidence.`;
      document.getElementById('founder-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      toast(`${result.founderMatches || 0} founder profiles found; supporting sources are listed below.`);
    } catch (error) {
      feedback.className = 'research-feedback research-warning';
      feedback.innerHTML = `${escapeHTML(error.message)} <a href="https://www.tavily.com/" target="_blank" rel="noopener noreferrer">Configure Tavily</a> · <a href="https://serper.dev/" target="_blank" rel="noopener noreferrer">Serper alternative</a>`;
      document.getElementById('research-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    } finally {
      const currentButton = document.getElementById('research-submit');
      if (currentButton) { currentButton.disabled = false; currentButton.innerHTML = `${state.researchMode === 'careers' ? 'Search openings' : 'Find founders'} ${icon('arrow')}`; }
    }
  }
  function updateWebResults() {
    const grid = document.getElementById('web-results-grid');
    if (!grid) return;
    const filtered = filteredWebResults();
    grid.innerHTML = renderWebResultCards(filtered);
    const countText = document.getElementById('web-results-count-text');
    const count = document.getElementById('web-results-filter-count');
    if (countText) countText.textContent = `${filtered.length} of ${state.webResults.length}`;
    if (count) count.textContent = `${filtered.length} results`;
  }
  async function inspectOfficialSiteForResult(resultId) {
    const result = state.webResults.find(item => item.id === resultId);
    if (!result || result.type !== 'company-web') return toast('Choose an official company website result first.', 'warning');
    if (state.siteResearchBusy[resultId]) return;
    state.siteResearchBusy[resultId] = true;
    updateWebResults();
    try {
      const research = await api('/api/research/company', { query: result.url });
      state.siteResearch[resultId] = research;
      persist();
      updateWebResults();
      const count = (research.contacts || []).length;
      toast(count ? `${count} published contact${count === 1 ? '' : 's'} found on permitted company pages.` : 'No published email found. Review the company and careers links.', count ? 'success' : 'warning');
    } catch (error) {
      state.siteResearch[resultId] = { contacts: [], careersUrl: '', warnings: [error.message] };
      persist();
      updateWebResults();
      toast(error.message, 'warning');
    } finally {
      delete state.siteResearchBusy[resultId];
      updateWebResults();
    }
  }

  async function inspectSavedFounderSite(founderId) {
    const founder = getFounder(founderId);
    if (!founder?.companyUrl) return toast('This record does not have an official company website to inspect.', 'warning');
    if (state.siteResearchBusy[founderId]) return;
    state.siteResearchBusy[founderId] = true;
    const detail = document.getElementById('founder-detail');
    if (detail) detail.innerHTML = renderFounderDetail(founder);
    try {
      const research = await api('/api/research/company', { query: founder.companyUrl });
      const contacts = Array.isArray(research.contacts) ? research.contacts : [];
      const founderContact = contacts.find(contact => contact.kind === 'founder' && (!contact.founderName || contact.founderName.toLowerCase() === founder.name.toLowerCase()));
      const generalContacts = contacts.filter(contact => contact.kind !== 'founder');
      const contactByAddress = new Map([...(founder.companyContacts || []), ...generalContacts].map(contact => [contact.address.toLowerCase(), contact]));
      const updated = {
        ...founder,
        ...(founderContact ? {
          email: founderContact.address,
          emailStatus: founderContact.publicationStatus || 'published-on-official-site',
          emailSourceUrl: founderContact.sourceUrl,
          emailSourceLabel: founderContact.sourceLabel,
          emailNote: 'Published on an inspected company page. Domain MX status is not mailbox-level verification.'
        } : {}),
        companyContacts: [...contactByAddress.values()],
        careersUrl: research.careersUrl || founder.careersUrl || '',
        pagesChecked: research.pagesChecked || [],
        contactResearchWarnings: research.warnings || [],
        lastContactReviewedAt: new Date().toISOString()
      };
      state.liveFounders = mergeFounderRecords([...state.liveFounders.filter(item => item.id !== founderId), updated]);
      state.founders = mergeFounderRecords([...state.founders.filter(item => item.id !== founderId), updated]);
      persist();
      await refreshMatches();
      renderDiscover();
      toast(contacts.length ? `${contacts.length} published contact route(s) found.` : 'No published email found on the inspected pages. Careers page and checked sources updated.', contacts.length ? 'success' : 'warning');
    } catch (error) {
      toast(error.message, 'warning');
    } finally {
      delete state.siteResearchBusy[founderId];
      if (state.page === 'discover') renderDiscover();
    }
  }

  function saveWebResultAsLead(resultId) {
    const result = state.webResults.find(item => item.id === resultId);
    if (!result) return toast('Search result is no longer available.', 'warning');
    if (!isPersonSearchResult(result)) return toast('Only a person with a source-supported founder / leadership role can be added to founder recommendations.', 'warning');
    if (state.founders.some(item => item.id === result.id)) return toast('This result is already in your saved leads.');

    const siteResearch = state.siteResearch[resultId] || null;
    const researchedRecord = siteResearch?.records?.find(record => record?.name && record.name !== 'Company team')
      || siteResearch?.records?.[0]
      || null;
    const verifiedPersonName = researchedRecord?.name && researchedRecord.name !== 'Company team' ? researchedRecord.name : '';
    const contactRecords = Array.isArray(siteResearch?.contacts) ? siteResearch.contacts : [];
    const publishedFounderContact = contactRecords.find(contact => contact.kind === 'founder') || null;
    const publishedCareersContact = contactRecords.find(contact => contact.kind === 'careers') || null;
    const publishedCompanyContacts = contactRecords.filter(contact => contact.kind === 'company');
    const lead = {
      ...(researchedRecord || {}),
      id: result.id,
      name: verifiedPersonName || result.personName || result.title,
      role: verifiedPersonName ? (researchedRecord.role || 'Founder — review source') : (result.personName ? result.role : result.typeLabel),
      company: researchedRecord?.company || result.company || (result.personName ? 'Needs company verification' : result.domain),
      sector: researchedRecord?.sector || (result.type === 'careers' ? 'Jobs & careers' : ['linkedin-profile','founder-directory-profile'].includes(result.type) ? 'Founder / leadership' : result.type === 'news-directory' ? 'Startup news / directory' : 'Web research'),
      location: researchedRecord?.location || state.webResultsQuery || 'Public web search',
      summary: researchedRecord?.summary || result.snippet || `Public search result from ${result.domain}. Open the source to verify the company, person and current role.`,
      companyUrl: researchedRecord?.companyUrl || (result.type === 'company-web' ? result.url : ''),
      founderUrl: researchedRecord?.founderUrl || result.founderUrl || result.url,
      linkedinUrl: result.linkedinUrl || researchedRecord?.linkedinUrl || '',
      sourceLabel: researchedRecord?.sourceLabel || `${result.provider} result`,
      sourceType: researchedRecord?.sourceType || 'Public search result — manual verification required',
      skillTags: researchedRecord?.skillTags || [],
      sectorTags: researchedRecord?.sectorTags || [result.typeLabel, result.domain],
      email: publishedFounderContact?.address || researchedRecord?.email || '',
      emailStatus: publishedFounderContact ? publishedFounderContact.publicationStatus : (researchedRecord?.emailStatus || 'not-found-on-official-site'),
      emailNote: publishedFounderContact
        ? `Published on ${publishedFounderContact.sourceLabel}. MX status: ${publishedFounderContact.mxStatus || 'not checked'}; mailbox ownership and delivery are not verified.`
        : (researchedRecord?.emailNote || 'No founder email is inferred from this search result. Visit the official company website or careers page to verify the appropriate contact.'),
      emailSourceUrl: publishedFounderContact?.sourceUrl || researchedRecord?.emailSourceUrl || '',
      emailSourceLabel: publishedFounderContact?.sourceLabel || researchedRecord?.emailSourceLabel || '',
      companyContacts: [...publishedCompanyContacts, ...(publishedCareersContact ? [publishedCareersContact] : []), ...(researchedRecord?.companyContacts || [])],
      careersUrl: siteResearch?.careersUrl || researchedRecord?.careersUrl || (result.type === 'careers' ? result.url : ''),
      background: researchedRecord?.background || result.snippet || 'Review the linked public page for professional background.',
      backgroundSourceUrl: researchedRecord?.backgroundSourceUrl || result.url,
      backgroundSourceLabel: researchedRecord?.backgroundSourceLabel || `${result.provider} search result`,
      liveLookup: true,
      researchSource: researchedRecord?.researchSource || result.url,
      pagesChecked: siteResearch?.pagesChecked || researchedRecord?.pagesChecked || [],
      searchProvider: result.provider,
      searchResultType: result.type
    };
    state.liveFounders.push(lead);
    state.liveFounders = state.liveFounders.slice(-80);
    state.founders = mergeFounderRecords([...state.founders.filter(item => !item.liveLookup), ...state.liveFounders]);
    state.selectedFounderId = lead.id;
    persist();
    refreshMatches().then(() => { renderDiscover(); toast('Saved to your leads. Verify the profile before outreach.'); });
  }

  function filterMatches() {
    const query = state.search.toLowerCase().trim();
    return state.matches.filter(founder => {
      const matchesQuery = !query || [founder.name, founder.company, founder.sector, founder.location, founder.summary].join(' ').toLowerCase().includes(query);
      const matchesSector = state.sector === 'All sectors' || founder.sector === state.sector;
      const matchesLocation = state.location === 'All locations' || founder.location === state.location;
      return matchesQuery && matchesSector && matchesLocation;
    });
  }
  function updateFounderResults() {
    const filtered = filterMatches();
    const results = document.getElementById('founder-results');
    const count = document.getElementById('filter-count');
    if (results) results.innerHTML = renderFounderTable(filtered, true);
    if (count) count.textContent = `${filtered.length} of ${state.founders.length} founder records`;
    const selectedStillVisible = filtered.some(item => item.id === state.selectedFounderId);
    if (!selectedStillVisible) state.selectedFounderId = filtered[0]?.id || null;
    const detail = document.getElementById('founder-detail');
    const selected = filtered.find(item => item.id === state.selectedFounderId);
    if (detail) detail.innerHTML = selected ? renderFounderDetail(selected) : `<div class="empty-state"><div class="empty-state-icon">${icon('filter')}</div><h3>No matching leads</h3><p>Change the search or sector filter to see saved leads.</p></div>`;
  }
  function renderFounderDetail(founder) {
    const draft = state.drafts.find(d => d.founderId === founder.id);
    const reasons = founder.reasons || ['Review the company and decide whether it fits your goals.'];
    const renderContact = contact => `<div class="contact-row"><div><strong>${escapeHTML(contact.address)}</strong><span>${contact.kind==='founder'?'Founder contact':contact.kind==='careers'?'Careers / hiring inbox':'Company contact'} · ${contact.mxStatus==='mx-records-found-domain-only'?'Domain MX found; mailbox not verified':'Publication source found; mailbox not verified'}</span>${contact.sourceUrl ? `<a class="source-link" href="${safeURL(contact.sourceUrl)}" target="_blank" rel="noopener">${escapeHTML(contact.sourceLabel || 'View source')} ${icon('external')}</a>` : ''}</div><button class="table-action" data-action="copy-address" data-email="${escapeHTML(contact.address)}">Copy</button></div>`;
    const companyContacts = founder.companyContacts || [];
    const reviewedPages = founder.pagesChecked || [];
    return `<div class="detail-top"><div class="detail-avatar">${initials(founder.name)}</div><div style="min-width:0"><h2>${escapeHTML(founder.name)}</h2><p>${escapeHTML(founder.role)} · ${escapeHTML(founder.company)}</p></div><div class="detail-score">${scorePill(founder.matchScore || 50)}</div></div>
      <div class="detail-section"><h4>About the company</h4><p>${escapeHTML(founder.summary)}</p>${founder.companyStage ? `<div class="founder-stage-row"><span>Company stage</span><strong>${escapeHTML(founder.companyStage)}</strong></div>` : ''}${founder.opportunitySignal ? `<div class="opportunity-signal"><strong>Public opportunity signal</strong><p>${escapeHTML(founder.opportunitySignal)}</p></div>` : ''}${founder.companyUrl ? `<div style="margin-top:9px"><a class="source-link" href="${safeURL(founder.companyUrl)}" target="_blank" rel="noopener">Visit company ${icon('external')}</a></div>` : ''}</div>
      <div class="detail-section"><h4>Founder background</h4><p>${escapeHTML(founder.background || 'See the linked founder profile for available professional background.')}</p><div style="margin-top:9px"><a class="source-link" href="${safeURL(founder.backgroundSourceUrl || founder.founderUrl)}" target="_blank" rel="noopener">${escapeHTML(founder.backgroundSourceLabel || founder.sourceLabel)} ${icon('external')}</a>${founder.linkedinUrl ? ` <a class="source-link linkedin-link" href="${safeURL(founder.linkedinUrl)}" target="_blank" rel="noopener">LinkedIn profile ${icon('external')}</a>` : ''}</div></div>
      <div class="detail-section"><h4>Why this may be relevant</h4><div class="reason-list">${reasons.map(reason => `<div class="reason-item"><span class="reason-check">${icon('check')}</span><span>${escapeHTML(reason)}</span></div>`).join('')}</div></div>
      <div class="detail-section"><h4>Founder information source</h4><p>${escapeHTML(founder.sourceType)} · ${escapeHTML(founder.sourceLabel)}</p><div style="margin-top:9px"><a class="source-link" href="${safeURL(founder.founderUrl)}" target="_blank" rel="noopener">Open source ${icon('external')}</a></div></div>
      <div class="detail-section"><h4>Founder email</h4>${founder.email ? `<div class="contact-list">${renderContact({ address: founder.email, kind: 'founder', sourceUrl: founder.emailSourceUrl, sourceLabel: founder.emailSourceLabel, mxStatus: 'not-checked' })}</div>` : `<div class="email-status-note">${escapeHTML(founder.emailNote || 'No founder-specific email was published in the sources reviewed. FirstReach does not guess private addresses.')}</div>`}</div>
      <div class="detail-section"><h4>Company and hiring contacts</h4>${companyContacts.length ? `<div class="contact-list">${companyContacts.map(renderContact).join('')}</div>` : `<p>No separate company or careers email has been confirmed yet.</p>`}${founder.careersUrl ? `<div style="margin-top:10px"><a class="source-link" href="${safeURL(founder.careersUrl)}" target="_blank" rel="noopener">Company careers page ${icon('external')}</a></div>` : ''}${founder.companyUrl ? `<div style="margin-top:10px"><button class="btn btn-small btn-outline" data-action="inspect-saved-site" data-id="${escapeHTML(founder.id)}" ${state.siteResearchBusy[founder.id] ? 'disabled' : ''}>${state.siteResearchBusy[founder.id] ? 'Checking official pages…' : 'Find published company / careers contacts'}</button></div>` : ''}<div class="field-help" style="margin-top:8px">Only addresses published on accessible official pages are displayed. MX records are domain-level checks, not mailbox verification.</div></div>
      ${reviewedPages.length ? `<div class="detail-section"><h4>Official pages reviewed</h4><div class="contact-list">${reviewedPages.map(page => `<div class="contact-row"><div><strong>${escapeHTML(page.label)}</strong><a class="source-link" href="${safeURL(page.url)}" target="_blank" rel="noopener">Open page ${icon('external')}</a></div></div>`).join('')}</div></div>` : ''}
      <div style="display:flex;gap:8px;margin-top:18px"><button class="btn btn-primary" style="flex:1" data-action="generate" data-id="${escapeHTML(founder.id)}">Write a thoughtful email ${icon('arrow')}</button>${draft ? `<button class="btn" data-action="open-draft" data-id="${escapeHTML(draft.id)}">View draft</button>` : ''}</div>`;
  }
  function renderDrafts() {
    const ordered = state.drafts.slice().sort((a,b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
    const active = ordered.find(d=>d.id===state.selectedDraftId) || ordered[0];
    if (active) state.selectedDraftId = active.id;
    view.innerHTML = `${pageHead('YOUR MESSAGES', 'Email drafts', 'Each draft is editable. The facts used for personalization are shown alongside it so you can check the details.', `<button class="btn" data-nav="discover">Find another founder ${icon('plus')}</button>`)}
      ${ordered.length ? `<div class="draft-layout"><section class="panel"><div class="panel-head"><div><div class="panel-title">Saved drafts</div><div class="panel-subtitle">${ordered.length} message${ordered.length===1?'':'s'} in this browser</div></div></div><div class="draft-list">${ordered.map(d=>`<button class="draft-list-item ${active?.id===d.id?'selected':''}" data-action="select-draft" data-id="${escapeHTML(d.id)}"><strong>${escapeHTML(d.company)}</strong><span>${escapeHTML(d.founderName)} · ${escapeHTML(d.status || 'Draft')}</span><p>${escapeHTML(d.subject)}</p></button>`).join('')}</div></section><section class="panel">${active ? renderDraftEditor(active) : ''}</section></div>` : `<div class="empty-state"><div class="empty-state-icon">${icon('mail')}</div><h3>No drafts yet</h3><p>Choose a founder, check why they match your profile and generate your first personalized email.</p><button class="btn btn-primary" data-nav="discover">Find founders ${icon('arrow')}</button></div>`}`;
  }
  function renderDraftEditor(draft) {
    return `<div class="panel-head"><div><div class="panel-title">${escapeHTML(draft.company)}</div><div class="panel-subtitle">To: ${escapeHTML(draft.founderName)} · ${compactDate(draft.updatedAt || draft.createdAt)}</div></div><span class="status-pill ${statusClass(draft.status)}">${escapeHTML(draft.status || 'Draft')}</span></div>
      <div class="editor-field"><label class="field-label" for="edit-subject">Subject</label><input class="field-input" id="edit-subject" value="${escapeHTML(draft.subject)}"></div>
      <div class="editor-field"><label class="field-label" for="edit-body">Email body</label><textarea class="field-textarea editor-body" id="edit-body">${escapeHTML(draft.body)}</textarea></div>
      <div class="editor-actions"><div class="editor-actions-left"><button class="btn" data-action="copy-draft" data-id="${escapeHTML(draft.id)}">${icon('copy')} Copy email</button><button class="btn btn-soft" data-action="save-draft" data-id="${escapeHTML(draft.id)}">Save edits</button><button class="btn" data-action="test-send-draft" data-id="${escapeHTML(draft.id)}">${icon('send')} Test to myself</button></div><div class="editor-actions-right"><button class="btn btn-primary" data-action="approve-draft" data-id="${escapeHTML(draft.id)}">${icon('check')} Mark approved</button></div></div>
      ${draft.evidence?.length ? `<div class="evidence-box"><strong>What this draft is based on</strong><ul>${draft.evidence.map(item=>`<li>${escapeHTML(item)}</li>`).join('')}</ul></div>` : ''}
      <div class="inline-note" style="margin-top:13px">Test to myself opens your default email app addressed only to <strong>${escapeHTML(state.profile.email || 'the email in My profile')}</strong>. Review the message and press Send there. FirstReach does not send to founders or confirm delivery.</div>`;
  }
  function statusClass(status = 'Draft') { return ({ Draft:'draft', Approved:'approved', Contacted:'contacted', Replied:'replied', Closed:'closed' })[status] || 'draft'; }
  function renderTracker() {
    const records = Object.entries(state.tracker).map(([id, item]) => ({ founder: getFounder(id), id, ...item })).filter(item=>item.founder);
    const counts = ['Draft','Approved','Contacted','Replied','Closed'].map(status=>({status,count:records.filter(r=>r.status===status).length}));
    view.innerHTML = `${pageHead('FOLLOW THROUGH', 'Outreach tracker', 'Keep every conversation organized. Update statuses manually; FirstReach never sends to real founders.', `<button class="btn" data-nav="drafts">Review drafts ${icon('arrow')}</button>`)}
      <div class="tracker-summary">${counts.map(item=>`<div class="summary-chip">${escapeHTML(item.status)} <strong>${item.count}</strong></div>`).join('')}</div>
      ${records.length ? `<section class="panel"><div class="panel-head"><div><div class="panel-title">Your founder pipeline</div><div class="panel-subtitle">${records.length} founder${records.length===1?'':'s'} being tracked</div></div></div><div class="table-wrap"><table class="data-table"><thead><tr><th>Founder</th><th>Company</th><th>Draft</th><th>Last updated</th><th>Status</th></tr></thead><tbody>${records.map(r=>`<tr><td><div class="person-cell"><div class="person-initial">${initials(r.founder.name)}</div><div><strong>${escapeHTML(r.founder.name)}</strong><small>${escapeHTML(r.founder.role)}</small></div></div></td><td><div class="company-text"><strong>${escapeHTML(r.founder.company)}</strong><small>${escapeHTML(r.founder.sector)}</small></div></td><td>${r.draftId && state.drafts.some(d=>d.id===r.draftId) ? `<button class="table-action" data-action="open-draft" data-id="${escapeHTML(r.draftId)}">Open draft →</button>` : '<span class="muted">—</span>'}</td><td>${compactDate(r.updatedAt)}</td><td><select class="select-control tracker-status" data-founder-id="${escapeHTML(r.id)}" style="min-width:118px;height:30px;padding:5px 8px">${['Draft','Approved','Contacted','Replied','Closed'].map(s=>`<option ${s===r.status?'selected':''}>${s}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div></section>` : `<div class="empty-state"><div class="empty-state-icon">${icon('layers')}</div><h3>Your tracker starts with your first draft</h3><p>When you create a founder email, it will appear here. You can then keep a simple record of how the conversation progresses.</p><button class="btn btn-primary" data-nav="discover">Discover founders ${icon('arrow')}</button></div>`}
      <div class="inline-note" style="margin-top:14px">For the Proofr assignment, do not contact real founders. The status field is provided to demonstrate how a future outreach pipeline could be managed.</div>`;
    document.querySelectorAll('.tracker-status').forEach(select => select.addEventListener('change', event => {
      const id = event.target.dataset.founderId;
      state.tracker[id] = { ...(state.tracker[id] || {}), status: event.target.value, updatedAt: new Date().toISOString() };
      persist(); toast('Outreach status updated.'); renderTracker();
    }));
  }
  async function openComposer(founderId, existingDraft = null) {
    const founder = getFounder(founderId);
    if (!founder) return toast('Founder not found.', 'warning');
    let generated = existingDraft ? { subject: existingDraft.subject, body: existingDraft.body, evidence: existingDraft.evidence || [], caveat: '' } : null;
    if (!existingDraft) {
      try { generated = await api('/api/generate', { profile: state.profile, founder, founderId, tone: 'warm' }); }
      catch (error) { return toast(error.message, 'warning'); }
    }
    state.selectedFounderId = founderId;
    state.selectedDraftId = existingDraft?.id || null;
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="composer-title"><div class="modal-head"><div><h2 id="composer-title">${existingDraft ? 'Edit your email draft' : `Start a conversation with ${escapeHTML(founder.name)}`}</h2><p>${escapeHTML(founder.role)} at ${escapeHTML(founder.company)} · Draft only, no email is sent</p></div><button class="icon-button" data-action="close-modal" aria-label="Close">${icon('close')}</button></div>
      <div class="modal-body"><div class="field-group"><label class="field-label" for="composer-tone">Writing style</label><select class="field-select" id="composer-tone"><option value="warm">Warm and curious</option><option value="direct">Direct and professional</option><option value="concise">Concise</option></select></div>
      <div class="field-group"><label class="field-label" for="composer-subject">Subject</label><input class="field-input" id="composer-subject" value="${escapeHTML(generated.subject)}"></div>
      <div class="field-group"><label class="field-label" for="composer-body">Email body</label><textarea class="field-textarea editor-body" id="composer-body">${escapeHTML(generated.body)}</textarea></div>
      <div class="evidence-box"><strong>Personalization evidence</strong><ul id="composer-evidence">${(generated.evidence || []).map(item=>`<li>${escapeHTML(item)}</li>`).join('')}</ul><div class="field-help" style="margin-top:9px">Only the sourced company description, listed founder role and profile details are used. No personal connection is invented.</div></div></div>
      <div class="modal-foot modal-foot-wrap"><div class="test-send-hint">Test recipient: <strong>${escapeHTML(state.profile.email || 'Add your email in My profile')}</strong> · Never sent to the founder</div><div class="modal-foot-actions"><button class="btn" data-action="close-modal">Cancel</button><button class="btn" data-action="regenerate" data-founder-id="${escapeHTML(founderId)}">${icon('spark')} Regenerate</button><button class="btn btn-soft" data-action="copy-composer">${icon('copy')} Copy</button><button class="btn" data-action="test-send-composer" data-founder-id="${escapeHTML(founderId)}" data-draft-id="${escapeHTML(existingDraft?.id || '')}">${icon('send')} Test to myself</button><button class="btn btn-primary" data-action="save-composer" data-founder-id="${escapeHTML(founderId)}" data-draft-id="${escapeHTML(existingDraft?.id || '')}">${icon('check')} Save draft</button></div></div></section></div>`;
    modalRoot.querySelector('.modal-backdrop').addEventListener('click', event => { if (event.target.classList.contains('modal-backdrop')) closeModal(); });
  }
  function closeModal() { modalRoot.innerHTML = ''; }
  async function regenerateComposer(founderId) {
    const tone = document.getElementById('composer-tone').value;
    try {
      const generated = await api('/api/generate', { profile: state.profile, founder: getFounder(founderId), founderId, tone });
      document.getElementById('composer-subject').value = generated.subject;
      document.getElementById('composer-body').value = generated.body;
      document.getElementById('composer-evidence').innerHTML = generated.evidence.map(item=>`<li>${escapeHTML(item)}</li>`).join('');
      toast('Draft regenerated using your selected style.');
    } catch (error) { toast(error.message, 'warning'); }
  }
  function saveComposer(founderId, draftId = '', status = 'Draft') {
    const founder = getFounder(founderId);
    const subject = document.getElementById('composer-subject')?.value.trim();
    const body = document.getElementById('composer-body')?.value.trim();
    if (!subject || !body) return toast('Add a subject and email body before saving.', 'warning');
    const evidence = [...(document.querySelectorAll('#composer-evidence li') || [])].map(li => li.textContent);
    const now = new Date().toISOString();
    let draft = state.drafts.find(d=>d.id===draftId);
    if (draft) Object.assign(draft, { subject, body, evidence, status, updatedAt: now });
    else {
      draft = { id: crypto.randomUUID ? crypto.randomUUID() : `draft-${Date.now()}`, founderId, founderName: founder.name, company: founder.company, subject, body, evidence, status, createdAt: now, updatedAt: now };
      state.drafts.unshift(draft);
    }
    state.tracker[founderId] = { status, draftId: draft.id, updatedAt: now };
    persist(); closeModal(); toast(status === 'Approved' ? 'Draft approved. No email was sent.' : 'Draft saved to your workspace.');
    setPage('drafts');
    return draft;
  }
  function openTestEmail(subject, body) {
    let mailto;
    try {
      mailto = buildTestMailto({ recipient: state.profile.email, subject, body });
    } catch (error) {
      toast(error.message, 'warning');
      return false;
    }
    // This handoff is intentionally user-mediated: the user's email app opens, and they press Send themselves.
    window.location.href = mailto;
    toast(`Your email app should open a test addressed to ${state.profile.email}. Review it and press Send there.`);
    return true;
  }
  function testSendComposer(founderId, draftId = '') {
    const subject = document.getElementById('composer-subject')?.value.trim();
    const body = document.getElementById('composer-body')?.value.trim();
    // Validate recipient and content before saving or navigating to the mail app.
    try { buildTestMailto({ recipient: state.profile.email, subject, body }); }
    catch (error) { toast(error.message, 'warning'); return; }
    const draft = saveComposer(founderId, draftId, 'Draft');
    if (draft) openTestEmail(subject, body);
  }
  function testSendSavedDraft(id) {
    const draft = state.drafts.find(item => item.id === id);
    if (!draft) return toast('Draft not found.', 'warning');
    const subject = document.getElementById('edit-subject')?.value.trim();
    const body = document.getElementById('edit-body')?.value.trim();
    try { buildTestMailto({ recipient: state.profile.email, subject, body }); }
    catch (error) { toast(error.message, 'warning'); return; }
    saveExistingDraft(id, draft.status || 'Draft');
    openTestEmail(subject, body);
  }

  function saveExistingDraft(id, status) {
    const draft = state.drafts.find(d=>d.id===id);
    if (!draft) return toast('Draft not found.', 'warning');
    const subject = document.getElementById('edit-subject')?.value.trim();
    const body = document.getElementById('edit-body')?.value.trim();
    if (!subject || !body) return toast('Subject and body cannot be empty.', 'warning');
    const now = new Date().toISOString();
    Object.assign(draft, { subject, body, status: status || draft.status || 'Draft', updatedAt: now });
    state.tracker[draft.founderId] = { status: draft.status, draftId: draft.id, updatedAt: now };
    persist(); toast(status === 'Approved' ? 'Draft approved. No email was sent.' : 'Draft changes saved.'); renderDrafts();
  }
  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); toast('Copied to clipboard.'); }
    catch { toast('Clipboard access was blocked by the browser. Select and copy the text manually.', 'warning'); }
  }
  function openMethodology() {
    modalRoot.innerHTML = `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true"><div class="modal-head"><div><h2>How FirstReach works</h2><p>A transparent, lightweight approach to founder outreach</p></div><button class="icon-button" data-action="close-modal">${icon('close')}</button></div><div class="modal-body"><div class="method-list">
      <div class="method-step"><span class="method-num">01</span><div><strong>Build your profile</strong><p>Upload a text-based PDF or enter your education, skills, projects and interests. PDF text extraction happens in your browser; the file itself is not uploaded.</p></div></div>
      <div class="method-step"><span class="method-num">02</span><div><strong>Research companies and founders</strong><p>Search by city, industry or company through public web search. FirstReach prioritizes publicly indexed founder / leadership profiles and Indian startup sources, separates jobs/careers results, and inspects official company pages for published contact addresses. It does not guess private emails.</p></div></div>
      <div class="method-step"><span class="method-num">03</span><div><strong>Write with evidence</strong><p>A deterministic personalization engine combines your profile with sourced company details. It avoids invented shared connections and unverified claims.</p></div></div>
      <div class="method-step"><span class="method-num">04</span><div><strong>Review and track</strong><p>Edit, copy and approve a draft, then track its status. The assignment build does not email real founders.</p></div></div>
    </div><div class="method-footer">Live discovery uses public web search providers to surface indexed company, professional-profile and careers pages. Search result coverage is not complete. The starter database contains manually reviewed public founder records; live web results can be saved after source review. Email addresses are shown only when published on official pages; no mailbox delivery is claimed. Match scores are heuristic guidance, not hiring predictions.</div></div></section></div>`;
    modalRoot.querySelector('.modal-backdrop').addEventListener('click', event => { if (event.target.classList.contains('modal-backdrop')) closeModal(); });
  }

  document.addEventListener('click', async (event) => {
    const nav = event.target.closest('[data-page], [data-nav]');
    if (nav) { event.preventDefault(); setPage(nav.dataset.page || nav.dataset.nav); return; }
    const founderRow = event.target.closest('[data-founder]');
    if (founderRow) {
      const id = founderRow.dataset.founder;
      state.selectedFounderId = id;
      if (state.page !== 'discover') { setPage('discover'); return; }
      const detail = document.getElementById('founder-detail');
      const selected = getMatch(id);
      if (detail && selected) detail.innerHTML = renderFounderDetail(selected);
      return;
    }
    const actionEl = event.target.closest('[data-action]');
    if (!actionEl) return;
    const action = actionEl.dataset.action;
    const id = actionEl.dataset.id;
    if (action === 'close-modal') closeModal();
    if (action === 'backdrop-close' && event.target === actionEl) closeModal();
    if (action === 'generate') await openComposer(id);
    if (action === 'regenerate') await regenerateComposer(actionEl.dataset.founderId);
    if (action === 'save-composer') saveComposer(actionEl.dataset.founderId, actionEl.dataset.draftId, 'Draft');
    if (action === 'test-send-composer') testSendComposer(actionEl.dataset.founderId, actionEl.dataset.draftId);
    if (action === 'copy-composer') {
      const subject = document.getElementById('composer-subject').value;
      const body = document.getElementById('composer-body').value;
      await copyText(`Subject: ${subject}\n\n${body}`);
    }
    if (action === 'open-draft') {
      const draft = state.drafts.find(d=>d.id===id);
      if (draft) { closeModal(); state.selectedDraftId = draft.id; setPage('drafts'); }
    }
    if (action === 'select-draft') { state.selectedDraftId = id; renderDrafts(); }
    if (action === 'save-draft') saveExistingDraft(id, 'Draft');
    if (action === 'approve-draft') saveExistingDraft(id, 'Approved');
    if (action === 'test-send-draft') testSendSavedDraft(id);
    if (action === 'copy-draft') {
      const draft = state.drafts.find(d=>d.id===id);
      if (draft) await copyText(`Subject: ${draft.subject}\n\n${draft.body}`);
    }
    if (action === 'copy-contact') {
      const founder = getFounder(id);
      if (founder?.email) await copyText(founder.email);
    }
    if (action === 'copy-address') await copyText(actionEl.dataset.email || '');
    if (action === 'save-web-lead') saveWebResultAsLead(actionEl.dataset.resultId || '');
    if (action === 'research-company-founders') {
      state.researchMode = 'company';
      state.researchQuery = actionEl.dataset.query || '';
      renderDiscover();
      await runLiveResearch();
    }
    if (action === 'inspect-site') await inspectOfficialSiteForResult(actionEl.dataset.resultId || '');
    if (action === 'inspect-saved-site') await inspectSavedFounderSite(actionEl.dataset.id || '');
  });

  document.getElementById('methodology-button').addEventListener('click', openMethodology);
  document.getElementById('mobile-menu').addEventListener('click', () => document.getElementById('sidebar').classList.toggle('open'));

  async function init() {
    try {
      const seedRecords = await api('/api/founders');
      state.founders = mergeFounderRecords([...seedRecords, ...state.liveFounders]);
      await refreshMatches();
      activateNav();
      renderPage();
    } catch (error) {
      view.innerHTML = `<div class="empty-state"><h3>FirstReach could not connect to its local server</h3><p>${escapeHTML(error.message)}<br>Start it with <code>npm start</code> or <code>node server.js</code>, then refresh this page.</p></div>`;
    }
  }
  init();
})();
