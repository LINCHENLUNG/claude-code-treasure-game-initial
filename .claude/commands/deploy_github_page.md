Deploy the current project to GitHub Pages by following these steps in order. After each step, report what you found or did before moving to the next.

## Step 1 — Check if git is installed

Run `git --version`. If it fails, stop and tell the user to install Git from https://git-scm.com and re-run this command after installing.

## Step 2 — Check if GitHub CLI (gh) is installed

Run `gh --version`. If it fails, stop and tell the user to install GitHub CLI from https://cli.github.com and re-run this command after installing.

## Step 3 — Sign in to GitHub if not already logged in

Run `gh auth status`. If the output shows the user is not logged in, tell them to run `! gh auth login` in the prompt (the `!` prefix runs it in the session so the interactive login works). Wait for them to confirm they are logged in before continuing.

## Step 4 — Initialize git repo if needed, then create or identify the GitHub repo

- Run `git rev-parse --is-inside-work-tree` to check if the current directory is already a git repo. If not, run `git init` and `git add .` and `git commit -m "Initial commit"`.
- Run `gh repo view --json name 2>$null` to check if a remote GitHub repo is already linked.
- If no remote repo exists, ask the user for a repo name (suggest the current folder name as default). Then run `gh repo create <name> --public --source=. --remote=origin`. If the user wants a private repo, use `--private` instead — ask them which they prefer.

## Step 5 — Push local project to GitHub

- Check the current branch name with `git branch --show-current`. Default branch is usually `main` or `master`.
- Run `git add .` and `git commit -m "Deploy to GitHub Pages"` (skip the commit if there is nothing to commit — git will say "nothing to commit").
- Run `git push -u origin <branch>` where `<branch>` is the current branch name. If the push fails because of diverged history, report the error to the user and ask how to proceed — do NOT force push without explicit confirmation.

## Step 6 — Enable GitHub Pages

Run `gh api repos/{owner}/{repo}/pages --method POST --field source[branch]=<branch> --field source[path]=/ -H "Accept: application/vnd.github+json"` to enable Pages from the root of the current branch.

- Get `{owner}` and `{repo}` from `gh repo view --json owner,name`.
- If the API call returns an error saying Pages is already enabled, that is fine — continue.
- If the project uses a build tool (e.g. there is a `package.json` with a build script, or a `vite.config.*`, `next.config.*`, etc.), warn the user that GitHub Pages needs the built output, not the source. In that case, suggest they either use a `gh-pages` branch workflow or GitHub Actions for automated builds, and offer to set that up.

## Step 7 — Show the live URL

Run `gh api repos/{owner}/{repo}/pages --jq '.html_url'` to get the Pages URL.

Print a clear success message like:

```
Your project is live at: https://<owner>.github.io/<repo>/
Note: It may take 1–2 minutes for GitHub Pages to finish building and go live.
```

If anything went wrong in any step, summarize what succeeded and what still needs to be done.
