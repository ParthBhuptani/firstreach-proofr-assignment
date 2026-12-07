# FirstReach

**Founder discovery and thoughtful outreach for early-career builders.**

FirstReach helps students and early-career professionals identify relevant people at Indian startups, understand why a founder may be a useful contact, and prepare a concise, evidence-led introduction. It follows the workflow in the Proofr Full-Stack Tech Internship assignment:

**Profile / CV → ranked founders → founder profile → personalized email draft → outreach tracking**

FirstReach is an evaluation MVP, not a bulk-email sender or a job-board aggregator. The user reviews every record and every draft. The product does not contact real founders.

## Product capabilities

### 1. Profile and resume intake

- Upload a text-based PDF resume or enter profile details manually.
- Extract suggested education, skills, projects and experience in the browser using PDF.js.
- Review and edit all extracted fields before saving.
- The original PDF is processed in the browser and is not uploaded to the application server.

### 2. Founder discovery

- Start with a curated sample of **19 founder / co-founder / company-leadership records across 13 companies**.
- Search public web results by city, industry or company using Tavily or Serper.
- Keep people / founder-profile results separate from supporting company pages, directories and job/careers results.
- Surface public LinkedIn profile URLs only when they appear in indexed public results or a cited source.
- Save selected live research records to the browser-local founder database.

### 3. Explainable matching

Recommendations are ranked with a transparent heuristic:

| Signal | Weight |
|---|---:|
| Skills overlap | 35% |
| Industry and interests | 25% |
| Experience and project context | 20% |
| Company fit | 10% |
| Location preference | 10% |

Each result includes the reasons that contributed to its ranking. A match score is a prioritization aid; it is not a prediction that a company is hiring or that a founder will reply.

### 4. Founder profiles and source evidence

A profile can show the person's role, company, location, professional background, sector, company website, public LinkedIn URL, opportunity notes and source links. Users should open the cited pages and confirm that information is current before using it.

### 5. Email drafting and review

- Generate warm, direct or concise email drafts from the user's saved profile and the selected founder/company record.
- Use readable formatting for education, technical skills and project names.
- Show the profile and company facts used to prepare the draft.
- Edit, regenerate, copy and save drafts.
- Prepare a **Test to myself** email addressed only to the email in My profile. This opens the user's default mail application; the user reviews and presses Send there.

Email generation is deterministic and evidence-led. It does not require Ollama, a downloaded model or a paid inference API. FirstReach does not invent a founder email, mutual connection, shared education, hiring vacancy or professional achievement.

### 6. Outreach tracking

Track Draft, Approved, Contacted, Replied and Closed statuses manually. The tracker is a workflow record; it is not connected to a founder's inbox and does not detect replies automatically.

## Development tools and AI use

- **Windsurf:** used as the development environment for editing, navigation, implementation support and debugging.
- **ChatGPT:** used during product planning, architecture discussions, implementation review, test-case refinement and documentation drafting.
- **Runtime AI:** FirstReach does not call an LLM to generate emails. Matching and email drafting use deterministic JavaScript rules and templates so the output is inexpensive, inspectable and grounded in the profile and source-backed company data.

AI-assisted development does not replace review: generated changes were checked against the code, and the included automated test suite was run locally.

### End-to-end workflow

```text
Resume / profile
      ↓
Editable profile facts
      ↓
Curated database + optional public-web research
      ↓
Founder records with source evidence
      ↓
Explainable relevance ranking
      ↓
Personalized, editable email draft
      ↓
User-mediated test email / manual outreach status
```

| Layer | Implementation |
|---|---|
| Frontend | HTML, CSS and vanilla JavaScript (ES modules) |
| Backend | Node.js built-in HTTP server and APIs |
| Data | Curated JSON seed file plus browser `localStorage` |
| Resume extraction | PDF.js in the browser |
| Public web research | Optional Tavily or Serper API key, stored server-side |
| Email generation | Deterministic JavaScript templates and evidence selection |
| Tests | Node.js built-in test runner (`node:test`) |

The deliberately lightweight stack avoids a local model download, database service and mandatory npm packages. The current architecture is single-user and browser-local; it is not a production multi-tenant deployment.

## Run locally

### Requirements

- Node.js 18.17 or newer
- A modern browser
- Internet access for PDF.js CDN loading and optional live web research

No `npm install` is required for the current application because the server and test suite use Node.js built-in modules. PDF.js is loaded from a CDN by the browser; if that CDN is unavailable, use the manual profile fields / resume-text fallback.

```bash
npm test
npm start
```

Open [http://localhost:4173](http://localhost:4173).

For development with automatic server restart:

```bash
npm run dev
```

## Configure live search

The seeded founder directory and core workflow work without a search key. To expand research from the public web, configure one provider.

1. Copy `.env.example` to `.env` in the project root.
2. Add your key to `.env`.
3. Restart the server.

### Tavily

```env
TAVILY_API_KEY=your_tavily_key_here
```

### Serper (optional alternative)

```env
SERPER_API_KEY=your_serper_key_here
```

When both keys are configured, Serper is attempted first and Tavily is used as fallback. The `.env` file is ignored by Git. Never commit an API key, put it in frontend code or include it in screenshots or documentation.

Without a configured provider, FirstReach may try public SearXNG / DuckDuckGo fallbacks. Those public services can rate-limit or block automated access, so they are best-effort only.

## Suggested demo walkthrough

1. Open **My profile** and upload a text-based PDF resume.
2. Review education, institution, graduation year, skills, projects, experience and interests. Correct any parsing mistakes and save.
3. Open **Find founders**. Review the curated sample and use the name, company, sector and location filters.
4. Try **By city**, **By industry** or **By company** to run public-web research. Use **Jobs & careers** only when looking for job listings; those results are intentionally separated from founder discovery.
5. Open a founder profile. Check role, company details, LinkedIn link (when available), published contact status and source pages.
6. Generate an email. Review the evidence, tone, capitalization, degree / institution wording and project names. Edit and save the draft.
7. Select **Test to myself**. Confirm that the recipient is your own profile email, then send the test from your email application. Never send an assignment email to a real founder.
8. Open **Outreach tracker** and update the status manually.

## Starter dataset and contact quality

The seed file is `data/founders.json`. It contains 19 people across 13 companies. The file stores source URLs alongside records so reviewers can inspect the research trail.

The current sample distinguishes three contact types:

- **Published founder business address:** an address explicitly published in a source and associated with a named founder.
- **Company / careers inbox:** a shared business address or recruitment contact. It is not represented as a founder's personal email.
- **Not found in reviewed sources:** no defensible public address was located. FirstReach does not fill this gap by guessing an email pattern.

Three founder business addresses and two company / careers inboxes are included in the current sample. These addresses are publication-level findings, **not mailbox-verified**. A DNS MX check indicates that a domain has mail-routing records; it does not prove that a particular mailbox exists, is active, accepts messages or belongs to the named person. Review each address and its evidence before use.

Some opportunity notes refer to a co-founder search, a broad hiring update or a non-engineering role. They are not claims that a relevant software-engineering vacancy is currently open.

## Public research and responsible use

Live web research uses an external search provider to retrieve publicly indexed sources. The application classifies results into founder / professional profiles, company pages, startup directories, news / ecosystem sources, LinkedIn pages and careers listings. Search results are leads for human review, not verified facts by themselves.

FirstReach:

- does not sign in to LinkedIn or access member-only pages;
- does not bypass access controls or scrape private profile data;
- links public LinkedIn profiles only when they are publicly indexed or surfaced by another public source;
- inspects only public company pages for visibly published contact details, subject to the site's `robots.txt` rules and the application's request limits;
- keeps founder emails separate from general company and careers inboxes;
- does not send outreach to real founders during the assignment.

## API overview

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/health` | Server health, seed count and provider names (no secrets) |
| `GET` | `/api/founders` | Return curated founder records |
| `POST` | `/api/matches` | Rank seed and browser-supplied researched records against a profile |
| `POST` | `/api/generate` | Generate an editable email draft and personalization evidence |
| `POST` | `/api/research/web` | Public-web research by city, industry, company or careers mode |
| `POST` | `/api/research/company` | Inspect a public company website for published contact details |
| `POST` | `/api/research/location` | Legacy Wikidata location lookup retained for compatibility |

Search results may be cached briefly in server memory. Profile information, saved research, saved leads, drafts and tracker statuses are stored in the current browser's `localStorage`; they are not synced between devices.

## Testing

Run the complete automated suite:

```bash
npm test
```

The suite covers server health, seed data structure and source metadata, matching, email generation and copy-quality regression cases, test-to-self address safety, static-file protection, public contact extraction, `robots.txt` rules, search query planning, result classification, founder-directory parsing and mocked Tavily / Serper responses. The included GitHub Actions workflow runs the same test suite on pushes and pull requests to `main`.

Provider tests use mocked responses. They validate request construction and result handling; they do not prove that an external search provider is available at test time. Before a live demo, configure your own key and run at least one real search from the UI.

## Known limitations

- The curated 19-person sample is intentionally small; it is not a complete or continuously refreshed Indian startup registry.
- Search index coverage varies by provider and query. Some cities, founders and companies will not be indexed.
- LinkedIn profile links can be missing, stale or ambiguous. They must be checked manually.
- Published email addresses are not necessarily current. No mailbox-level verification is claimed.
- Resume parsing uses text extraction and lightweight rules. Scanned PDFs and unusual layouts may need manual entry; users must review every extracted field.
- Email generation is deterministic rather than LLM-based. The result is editable and evidence-led, but may need human refinement for tone and context.
- The test-send action uses a `mailto:` handoff. It depends on the user's email-client setup and cannot confirm delivery.
- There is no account system, shared database, Gmail / Outlook API integration, automated sending or automatic reply detection.
- A production deployment needs a Node.js host with outbound HTTPS and DNS access; static-only hosting will not run the API routes.

## Assignment deliverables

- **Application and source:** this repository.
- **Methodology:** `METHODOLOGY.md` (copy to a Google Doc and enable “Anyone with the link — Viewer” before submitting).
- **Database and founder-email approach:** `SUBMISSION-NOTE.md`.
- **Run and demo instructions:** `START-HERE.md`.

---

Built as an independent MVP for the Proofr Full-Stack Tech Internship assignment. The purpose is to demonstrate product thinking, evidence-based research, lightweight engineering and a complete founder-outreach workflow.
