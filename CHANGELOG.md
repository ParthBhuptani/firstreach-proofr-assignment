# Changelog

## Final assignment polish

- Reworked email generation to avoid duplicated student wording, malformed degree formatting and lowercased technical terms such as AI.
- Improved the email introduction, skills / projects summary and evidence list.
- Included clearly parsed experience entries when a role and organization are both present in the profile.
- Added regression tests for education normalization, technical capitalization, project and experience details, and warm / direct / concise tones.
- Rewrote README, methodology, startup / founder contact note and start guide to document actual behavior, constraints, privacy boundaries and setup steps.
- Clarified that published email addresses are not mailbox-verified and that the test-email feature is a user-mediated `mailto:` handoff.

## 1.5.0 — Submission documentation polish

- Added a clear end-to-end workflow diagram to the README.
- Documented Windsurf and ChatGPT as development tools while distinguishing them from runtime AI.
- Clarified that FirstReach's email generator is deterministic and does not call an LLM.
- Synchronized package and lockfile versions.
