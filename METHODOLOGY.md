# FirstReach — Methodology

## Approach

I interpreted the brief as a founder-discovery and cold-outreach workflow for students and early-career builders interested in Indian startups. It is not a general job board and not simply an email generator. The intended journey is: add a CV/profile; extract useful facts; recommend relevant people with their role, company and match reasons; review a founder profile; prepare a short email from supported common ground; edit and approve the draft; and track the outreach status.

I built five main workspaces: Overview, Find founders, My profile, Email drafts and Outreach tracker. The first release combines a curated directory of 19 people across 13 companies with optional public-web research. Founder and professional profiles are the primary people records. Company websites, public directories, ecosystem articles and careers pages are supporting evidence and are kept distinct from people records.

The product is designed around manual review. It does not send an email to a real founder during the assignment. The “Test to myself” action saves the draft and opens the user's default email application using a `mailto:` URL addressed only to the email stored in My profile. The user reviews and presses Send. FirstReach does not integrate with Gmail / Outlook APIs and cannot verify that the test email was delivered.

## Data sourcing

The starter data contains 19 founder / co-founder / company-leadership records across 13 companies. The initial sample emphasizes Ahmedabad and the wider Gujarat ecosystem, with a smaller number of relevant companies from other Indian cities. The dataset is intended as a traceable evaluation sample, not a complete national startup registry.

Sources used in the sample include:

- Official company websites and About / team pages, including OIZOM, EduFund, GLIB and SatLeo Labs.
- Public eChai founder profiles and city founder directories, including records for Crooze Fitness App, Retner.ai, Creatosaurus, Wizcoder AI Labs and Ahmedabad founders.
- AI Post India company and founder pages for KissanAI.
- Publicly indexed LinkedIn professional profiles and posts where a role or contact was publicly visible.
- The public professional biography and official website for RoomPe / Satya Mehta.
- The Startup Mahakumbh 2025 exhibitor directory for SatLeo Labs, including a listed Founder & CEO contact.

The companies span AI / enterprise software, AgriTech AI, education finance, health and fitness, EdTech, student-housing software, consumer marketplaces, SpaceTech, CleanTech and creator/product software. Each record stores a founder name and role, company, location, product summary, professional background, skill and sector tags, source URLs and any opportunity notes that were supported by the reviewed material. Company stage is included only where a public source stated it or where the field is explicitly caveated.

The records should be rechecked before real outreach. Founder roles, company status, opportunity notes and source pages can change. Some opportunity notes refer to a co-founder search, a general hiring update or a non-engineering vacancy; they are not represented as currently open software-engineering jobs.

## Email-finding method

The prototype does not generate email patterns. It stores contact information in separate categories:

1. **Founder email:** an address explicitly published in a reviewed source and associated with a named founder.
2. **Company / careers inbox:** a shared business or recruitment address, stored separately from a personal founder address.
3. **Unavailable:** no defensible address was found in the sources reviewed for the record.

Three founder business addresses are included in the current sample: Nikita Lalwani (`nikita@crooze.app`), Satya Mehta (`satya@roompe.co.in`) and Shravan Singh Bhati (`shravan@satleolabs.com`). Their addresses are publication-level findings, not mailbox-verified. Two separate company hiring inboxes are included: `hr@digipple.com` and `career@shaadivibe.com`. The ShaadiVibe source relates to vendor onboarding / sales and is not a software-engineering vacancy.

The optional public-company-site inspector validates the public host, checks `robots.txt`, and inspects the homepage plus a limited number of same-domain About, Team, Contact or Careers pages. It extracts addresses that are visibly published in page text or `mailto:` links and keeps the page URL as evidence. Founder attribution is made only when the page provides a defensible connection between the address and the named person.

A DNS MX lookup is only a domain-level check: it shows that the domain has mail-routing records. It does not prove that a specific mailbox exists, is active, accepts messages or belongs to a particular person. No founder address is inferred from a naming convention, and no real founder is emailed in the assignment.

For 1,000 founders, I estimate 5–8 minutes per person to identify a company, confirm a named founder, locate a public contact source and record the evidence. That is approximately 83–133 hours of research labour. Direct search and DNS lookup may cost ₹0 while available free quotas and free facilities last. Paid search quotas, mailbox verification, hosting beyond free limits and human labour would add costs. This is an estimate rather than a vendor quote and excludes mailbox-verification purchases.

## Matching and personalisation

The resume parser extracts text from text-based PDFs in the browser using PDF.js. Lightweight rules suggest education, institution, graduation year, skills, projects and experience. Every extracted field remains editable, and the user is asked to review the information. The PDF itself is not uploaded to the Node.js server.

The matching score is an explainable weighted heuristic:

- Skills overlap: 35%.
- Industry and interests: 25%.
- Experience and project context: 20%.
- Company fit: 10%.
- Location preference: 10%.

The score is used to prioritize manual review. It is not a hiring-likelihood score, a probability of receiving a response or a statement that a company has an open position. Each recommendation includes reasons derived from profile and company tags.

Email personalization uses profile fields and the selected founder / company record. Warm, direct and concise drafts are generated with deterministic templates. Education wording, technical capitalization, project names and role / company details are normalized to avoid errors such as duplicated “student” wording or lowercased terms such as “AI”. The editor displays the profile and company facts used to prepare the draft. The user can regenerate, edit, copy and save the result. The system does not assume a mutual connection, shared college, private relationship, specific vacancy or achievement unless the source data supports it.

## Tools and AI used

- **Windsurf:** development environment for editing, code navigation, AI-assisted implementation and debugging. Generated changes were reviewed and tested.
- **ChatGPT:** product scoping, architecture discussion, implementation review, edge-case/test planning and documentation refinement.
- **Node.js built-in modules:** HTTP server, routing, environment-file loading and test execution; no mandatory server package installation is required.
- **HTML, CSS and vanilla JavaScript:** responsive browser application.
- **PDF.js:** client-side text extraction from text-based PDF resumes.
- **Tavily:** optional live public-web search through a user-configured, server-side API key. Serper is supported as an optional alternative. API keys are not included in the repository or returned to the browser.
- **Deterministic JavaScript rules and templates:** matching, fact selection and email draft generation.

I deliberately did not install Ollama or download a local LLM. A local model would add storage and runtime requirements, while the MVP can provide a reliable, reviewable workflow using deterministic templates. This is a deliberate trade-off: the product does not claim to use an LLM for email generation.

## Tech stack and architecture

The frontend is a responsive HTML / CSS / JavaScript application. A small Node.js server exposes JSON endpoints for the curated founder directory, matching, draft generation, public-web research and official-site contact inspection. The starter data lives in `data/founders.json`. Optional search-provider keys are loaded from `.env` on the server; `.env` is ignored by Git and `.env.example` contains placeholders only.

The browser stores the user's profile, researched results, saved live leads, site-inspection results, drafts and outreach statuses in `localStorage`. This keeps the MVP inexpensive and easy to run. It is a single-user, browser-local evaluation architecture, not a production multi-tenant deployment.

Main API boundaries:

- `GET /api/health` reports server health, founder count and configured provider names without returning secrets.
- `GET /api/founders` returns the curated people directory.
- `POST /api/matches` ranks curated and browser-supplied researched people against the saved profile.
- `POST /api/research/web` runs public-web research by city, company, industry or careers mode.
- `POST /api/research/company` inspects a permitted public company website for published contact details.
- `POST /api/generate` creates an editable email draft and a list of personalization evidence.

## Costs

- No local LLM download or paid inference API is required.
- The app has no mandatory npm runtime dependencies; Node.js built-in modules run the server and tests.
- Live search uses the user's own Tavily or Serper API key. Provider free quotas and pricing can change; live search is optional.
- DNS MX lookup and public-page inspection do not have a separate per-request fee in the prototype, although network, hosting and provider limits apply.
- The app can be hosted on a Node.js-compatible service; actual hosting cost depends on provider limits and usage.
- Research for 1,000 founders is estimated at 83–133 human hours, based on 5–8 minutes per record. Paid mailbox verification and labour cost are excluded.

## Limitations and trade-offs

- The 19-person starter database is deliberately small and is not a complete or continuously refreshed Indian startup directory.
- Public search results can be incomplete, stale or ambiguous. A search result is a lead for human review, not a verified identity by itself.
- LinkedIn links are included only when publicly indexed or surfaced by another public source. FirstReach does not sign in to LinkedIn, bypass access controls or scrape member-only pages.
- Founder email addresses in the seed are published in reviewed sources but are not mailbox-verified. Company and careers inboxes are stored separately.
- Resume parsing is rule-based. Scanned PDFs and unusual layouts may not extract correctly; users must review and correct the result.
- Email generation is deterministic rather than LLM-based. This reduces inference cost and makes personalization evidence visible, but may need human editing for context and tone.
- Profile, research, drafts and tracker data remain in the current browser's local storage. There is no account system or shared cloud database.
- Test-to-self uses a `mailto:` handoff. It relies on the user's email-client setup and does not confirm delivery. No automated founder emailing, Gmail / Outlook integration or automatic reply detection is included.

## Beyond the product (brownie points)

1. Maintain a structured Indian startup registry with periodic source rechecks, founder-role history and duplicate resolution.
2. Add per-field source confidence, last-verified timestamps and a change log to every founder and company record.
3. Add a separate job-fit workflow that matches official role descriptions to the user's resume without mixing vacancies into founder discovery.
4. Add human-reviewed contact discovery and optional mailbox verification through a permitted provider with explicit cost controls.
5. Move to PostgreSQL, accounts, background research queues and audit logs when multi-user use is required.
6. Add optional Gmail / Outlook integration only after user review and approval, with unsubscribe and follow-up safeguards.
7. Add reply and follow-up tracking, automatically pausing follow-ups when a reply or opt-out is recorded.

The product direction is a transparent founder-relationship workspace for early-career talent, not an indiscriminate cold-email blaster.
