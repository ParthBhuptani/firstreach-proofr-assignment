# Startup database and founder-email approach

## Research sample

The FirstReach starter directory contains **19 founder / co-founder / company-leadership records across 13 companies**. The initial sample emphasizes Ahmedabad and the wider Gujarat startup ecosystem, with additional Indian companies from other cities. It is an evaluation dataset, not a complete or continuously refreshed startup registry.

Each record contains the person's name and role, company, location, company summary, professional background, sector and skill tags, source URLs, LinkedIn URL where publicly sourced, opportunity notes and contact status. The source URLs are stored with the record and visible in the application.

Sources include official company/team pages; public eChai founder profiles and city directories; AI Post India founder/company pages for KissanAI; publicly indexed LinkedIn profiles/posts; RoomPe's public professional information and official website; and the Startup Mahakumbh 2025 exhibitor directory for SatLeo Labs.

## Founder and company contacts

The current sample includes three founder business addresses that were visibly published in reviewed sources:

- Nikita Lalwani — `nikita@crooze.app` (public LinkedIn comment associated with a Crooze App integration).
- Satya Mehta — `satya@roompe.co.in` (official RoomPe website).
- Shravan Singh Bhati — `shravan@satleolabs.com` (Startup Mahakumbh 2025 exhibitor directory, listed with Founder & CEO designation).

Two company hiring inboxes are stored separately from founder addresses:

- `hr@digipple.com` — public Digipple hiring update.
- `career@shaadivibe.com` — public ShaadiVibe hiring post. The cited opportunity is vendor-onboarding / sales, not a software-engineering vacancy.

These are publication-level findings. None is claimed to be mailbox-verified. An MX record confirms mail routing for a domain; it does not confirm that a specific mailbox exists, is active, accepts messages or belongs to the named individual. FirstReach does not guess email patterns and does not email real founders during the assignment.

## Discovery and verification method

1. Discover companies through official accelerator / portfolio pages, startup directories, public founder communities, company websites and credible ecosystem coverage.
2. Confirm that each company is India-based and relevant to the user's preferred sector or location.
3. Identify a named founder from an official team page or an attributed public founder profile. Save the source URL and role context.
4. Look for contact details on official company sites, founder-owned public websites, event biographies, public press kits and public founder posts.
5. Record only an address that is visibly published. Keep personal founder contacts separate from shared company and careers inboxes.
6. Validate syntax and optionally check the domain's MX records as a domain-level signal. Use mailbox-level verification only through a permitted provider with clear terms and a defined budget.
7. Store the source, review date and contact status so records can be rechecked.

The optional website inspector checks `robots.txt`, validates the target host and inspects a limited number of same-domain public pages, such as About, Team, Contact and Careers. It extracts visible text and `mailto:` addresses and associates each result with the page where it was found. It does not access private LinkedIn pages or bypass site controls.

## Estimated effort and cost per 1,000 founders

At an estimated 5–8 minutes to identify a company, confirm a named founder, find a public contact source and record the evidence, researching 1,000 founders would take approximately **83–133 hours of human research**.

Direct search and DNS lookup may cost ₹0 while available free quotas and free facilities last. Paid search quotas, mailbox verification, hosting beyond free limits and labour would add costs. This is an estimate, not a vendor quote. Paid mailbox verification is not included in the current prototype.

## Product safeguards

- Search results are leads for human review, not identity verification by themselves.
- LinkedIn URLs are retained only when they are publicly indexed or supported by another public source.
- Founder, company and careers inboxes are separate data fields.
- An unavailable founder email remains unavailable; FirstReach does not invent or guess it.
- The “Test to myself” action is addressed only to the email saved in My profile. The user must review and send it from their email application.
