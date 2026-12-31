@AGENTS.md

# Zweisam

A private web app for two people. Burak speaks and reads Turkish on a Galaxy S7 Edge (Android 8, Chrome 138). Susi speaks and reads German on an iPhone with the latest iOS. One of them speaks or types, the app writes it down, translates it, shows the result, and sends it to the other.

## Where things are

- `docs/plan/README.md`: decisions, milestones and how to work. Read it first, then only the milestone you are on and the files it names.
- `docs/mockups/*.html`: every screen, one file per milestone. They say what is on each screen. For the look, `docs/plan/design.md` wins.
- `docs/plan/progress.md`: what is done. Update it in every milestone PR.

## Rules

- One milestone, one branch, one pull request. Burak merges. Don't start the next milestone in the same PR.
- Build each screen to match its mockup and `docs/plan/design.md` in the milestone that names it. No later milestone redoes the design, so a plain default look counts as unfinished.
- Every Convex function that the browser can call starts with `requirePerson(ctx)`. The browser talks to Convex directly, so the cookie on the website protects nothing there.
- Secrets never go into the repository, a `VITE_` variable, a log line or an error message. Message text doesn't go into logs either.
- Text on screen lives in `src/lib/copy.ts`, in Turkish and German. Take the wording from the mockups. No English text in the app.
- The recording stays on the phone. Nothing uploads or stores sound in this version.
- An installed Android app uses this backend and can't be updated at the same moment. Don't rename or remove a Convex function it calls, or add a required argument or a new value to an answer it reads, without a change there first. The list is in docs/plan/backend.md of HyperGrapher/zweisam-android. It also loads public/asr/c2e03f2/ and public/asr/clips/. Keep them, also when the web app moves to a newer model.
- Convex rules in `.cursorrules` apply. Add shadcn components with `pnpm dlx shadcn@latest add <name>`.

## Checks before a PR

`pnpm check`, `pnpm typecheck`, `pnpm test` and `pnpm build` pass. Then compare each new screen with its mockup at 360×740 and 1280×800, light and dark.
