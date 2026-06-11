Deploy this project to Vercel and return the live URL.

The actual project source lives in the `claude_code_treasure_game-initial/` subdirectory relative to the working directory. All shell commands must be run from inside that subdirectory.

Follow these steps in order:

## 1. Check Vercel CLI

Run:
```
vercel --version
```
If the command is not found, install it:
```
npm install -g vercel
```

## 2. Check login status

Run:
```
vercel whoami
```
If not logged in, run `vercel login` and follow the prompts.

## 3. Build the project

From inside `claude_code_treasure_game-initial/`, run:
```
npm run build
```
The build output goes to `./build/` (not `dist/`). Confirm the `build/` folder exists before proceeding.

## 4. Deploy to Vercel

From inside `claude_code_treasure_game-initial/`, run:
```
vercel --prod --yes
```

Use these settings if Vercel asks during first-time setup:
- **Framework preset:** Vite
- **Build command:** `npm run build`
- **Output directory:** `build`
- **Install command:** `npm install`

## 5. Report the URL

Parse the command output for the production URL (looks like `https://<project>.vercel.app`) and display it clearly to the user so they can open it in their browser.

If any step fails, report the exact error message and suggest a fix.
