# Publish FirstReach to GitHub

The source folder is ready for Git. Before publishing, create a **new, empty repository** in your GitHub account. Suggested name: `firstreach-proofr-assignment`.

Do not reuse an unrelated repository. Do not upload `.env` or any API key. The repository includes `.env.example`; the real `.env` is ignored by `.gitignore`.

## Option 1 — GitHub website + terminal

1. On GitHub, choose **New repository**.
2. Name it `firstreach-proofr-assignment`.
3. Choose Public if you intend to share the source with Proofr.
4. Do not initialize it with a README, license or `.gitignore` (this project already contains those files).
5. In the project folder, run the following commands. Replace the URL if you chose a different repository name.

```bash
git init -b main
git add .
git status
git commit -m "Build FirstReach founder outreach MVP"
git remote add origin https://github.com/ParthBhuptani/firstreach-proofr-assignment.git
git push -u origin main
```

Review `git status` before committing. Confirm that `.env` is not listed. If Git asks you to authenticate, use Git Credential Manager or GitHub's supported sign-in flow; do not paste a personal access token into the source code or terminal history.

## After pushing

- Open the repository and confirm the README renders correctly.
- Confirm `.env` is absent from the file list.
- Check that the `FirstReach checks` GitHub Actions workflow runs and passes.
- Use the repository URL in the Proofr submission form.
