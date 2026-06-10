# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install        # install dependencies
npm run dev        # start dev server at http://localhost:3000 (opens browser automatically)
npm run build      # build to ./build/
```

There are no test or lint scripts configured.

## Architecture

This is a single-page React + TypeScript app built with Vite. All game logic lives in **`src/App.tsx`** — there are no additional routes or pages.

**Game flow:**
- On mount, `initializeGame()` creates 3 `Box` objects, randomly assigning `hasTreasure: true` to one.
- Clicking a closed box calls `openBox(id)`, which updates score (+100 treasure / -50 skeleton) and sets `gameEnded` when the treasure is found or all boxes are opened.
- `resetGame()` re-runs `initializeGame()` to start fresh.

**State shape** (all in `App`):
- `boxes: Box[]` — `{ id, isOpen, hasTreasure }`
- `score: number`
- `gameEnded: boolean`
- `isGuest: boolean` — true when user chose to play without signing in
- `showAuthModal: boolean` — controls whether the auth modal is forced open

**Authentication & score persistence (Firebase):**
- `src/lib/firebase.ts` initializes Firebase and exports `auth` (Firebase Auth) and `db` (Firestore).
- `src/context/AuthContext.tsx` provides `AuthProvider` wrapping the whole app (in `main.tsx`). The `useAuth()` hook exposes `user`, `loading`, `signUp`, `signIn`, `signInWithGoogle`, and `signOut`.
- `src/components/AuthModal.tsx` is a modal shown on first load if no user is signed in; it offers email/password sign-up or sign-in, Google sign-in, or guest play.
- When `gameEnded` is true and a user is signed in, `App.tsx` writes the result (`win`/`tie`/`loss`), score, userId, email, and timestamp to the Firestore `scores` collection.
- Guest mode skips score saving entirely; a sign-in prompt appears in the game-over panel.

**Styling:** Tailwind CSS via `src/index.css` (imports `src/styles/globals.css` which defines CSS custom properties for light/dark themes).

**UI components:** Pre-built shadcn/ui components are in `src/components/ui/`. The game uses `Button` from that library; the rest are available for future use.

**Animations:** `motion/react` (Framer Motion) is used for chest flip, scale-on-hover, and score reveal transitions.

**Assets:**
- Images: `src/assets/` — `treasure_closed.png`, `treasure_opened.png`, `treasure_opened_skeleton.png`, `key.png`
- Audio: `src/audios/` — `chest_open.mp3`, `chest_open_with_evil_laugh.mp3`

**Path alias:** `@` maps to `src/` (configured in `vite.config.ts`).

**Build output:** `./build/` (not the default `dist/`).
