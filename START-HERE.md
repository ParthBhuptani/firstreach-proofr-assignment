# FirstReach — Start Here

## 1. Run the project

1. Extract the project folder.
2. Open the folder containing `package.json` in Windsurf or VS Code.
3. Use Node.js 18.17 or newer.
4. Run the automated tests:

   ```bash
   npm test
   ```

5. Start the server:

   ```bash
   npm start
   ```

6. Open [http://localhost:4173](http://localhost:4173).

No `npm install` is required for the current implementation. The browser loads PDF.js from a CDN for PDF resume extraction.

## 2. Configure Tavily (optional)

1. Copy `.env.example` to `.env` in the project root.
2. Add your own key:

   ```env
   TAVILY_API_KEY=your_tavily_key_here
   ```

3. Save `.env` and restart the server.

Serper is also supported as an optional alternative. Keep `.env` private; it is excluded from Git.

## 3. Demo walkthrough

1. Open **My profile** and upload a text-based PDF resume or enter the profile manually.
2. Review the extracted education, institution, graduation year, skills, projects, experience and interests. Correct any mistakes and save.
3. Open **Find founders**. Review the 19-person starter directory across 13 companies and try the name, company, sector and location filters.
4. Use **By city**, **By industry** or **By company** to run public-web research. Use **Jobs & careers** separately for vacancy listings.
5. Open a founder profile and check the professional background, public LinkedIn URL (where available), contact status and source links.
6. Generate an email. Check the subject, education wording, technical terms, project names and evidence. Edit and save the draft.
7. Choose **Test to myself**. Confirm that the recipient is your own email address from My profile. Review and press Send in your own mail application.
8. Open **Outreach tracker** and update statuses manually.

Do not contact real founders during the assignment.

## 4. What to explain in a walkthrough

- The database is a curated 19-person evaluation sample, not a complete Indian startup registry.
- Public search expands the directory but source results require human review.
- Founder emails are recorded only when visibly published; an MX check is not mailbox verification.
- Matching is a weighted heuristic, not a hiring or response probability.
- Email drafting is deterministic and evidence-led; it does not call an LLM.
- Profile, research, drafts and tracker data are stored in the current browser's local storage.
- Test-to-self uses a `mailto:` handoff and does not confirm delivery.

## 5. Submission files

- `README.md` — product overview, setup, architecture, testing and limitations.
- `METHODOLOGY.md` — assignment methodology. Copy it into Google Docs and set access to “Anyone with the link — Viewer”.
- `SUBMISSION-NOTE.md` — startup database, founder-email discovery and cost approach.
- `data/founders.json` — source-backed starter dataset.
