# Roadmap

My 100-day placement plan, 23 December 2026 to 1 April 2027. Built with Next.js (App Router), React and TypeScript.
Each day has a lesson, a build task, a DSA problem, a SQL question, job applications and an English speaking session.

## Run it

Needs Node 20.9 or newer.

    npm install
    npm run dev

Open http://localhost:3000. For the faster production version: `npm run build`, then `npm start`.

## How it works

- `app/day/[n]`: one page per day. Server Components build all 100 ahead as static HTML.
- `components/`: Client Components only where there is state: ticks, editors, timer, search.
- `lib/plan.ts`: turns the content into 100 typed days.
- `lib/progress.ts`: progress store on `useSyncExternalStore`, saved in localStorage.
- `lib/recall.ts`: the spaced Recall deck. Questions return after 1, 3, 10, 30 and 60 days.
- `lib/runners.ts`: runs your code and SQL in a Web Worker with a time limit.
- `app/code`: the editor behind every "Open code editor" button. Runs JavaScript and SQL. `lib/code-link.ts` picks the language.
- `components/ThemeSwitch.tsx`: Light and Dark. Follows the device until you choose. Colours are at the top of `app/globals.css`.
- `content/english.txt`: 100 English speaking sessions, one per day.
- `content/deep/`: full lessons, one file per day. The Short / In depth switch on each day chooses between these and the short notes.
- `content/`: lessons, DSA, SQL and projects as plain text. After an edit, run `npm run content`.
  It checks every DSA answer and rebuilds `data/plan.json`.

Each lesson has a `RANK:` line under its title: `must`, `medium` or `low`. It sets the colour on Route and on the day page.

## Saving

Progress is saved in one browser. Use Guide > Back up your progress to move it.
It does not sync with the version on claude.ai.

The SQL runner uses sql.js. Its licence is in `public/sql-js-license.txt`.
