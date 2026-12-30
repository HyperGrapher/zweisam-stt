# Progress

Update this in every milestone PR: the date, the PR, anything done differently from the plan, and what is still open.

| Milestone | State | PR | Notes |
|---|---|---|---|
| M0 Foundation | built 30 December 2026, CI has not run yet | [#2](https://github.com/HyperGrapher/zweisam-stt/pull/2) | Clean starter, checks, CI, colours, font, logo and icons |
| M1 Sign-in | not started | | |
| M2 Write, translate, copy | not started | | |
| M3 Conversation | not started | | |
| M4 Voice | not started | | |
| M5 Names and settings | not started | | |
| M6 Install and notifications | not started | | |

## Differences from the plan

**M0**

- Nitro's `routeRules` reach files such as images and scripts only in the built app. In development Vite serves those itself, so `vite.config.ts` sets the two cross-origin headers in `server.headers` as well.
- The logo in the mockups is slightly wider than its frame, which trims the outer edges of both bubbles. The app shows it exactly like that. The app icons show the whole drawing.
- `VITE_CONVEX_URL` is optional for now, so the app and CI run without a deployment. M1 makes it required.
- `<html>` has a fixed `lang="de"` and the tulip colours. M1 sets both from the browser and the person.
- The mockups have no text for an unknown page or an unexpected error, and the router's own is English. Both now show a short line in Turkish and German, worded by us.
- `convex/schema.ts` is empty. Each milestone adds its own tables.
- `@tailwindcss/typography` is gone too, only the starter's styles used it.

## Open for Burak

- **M0:** GitHub doesn't start the checks because of a payment or spending limit on the account. Fix it under Billing & plans, then re-run the checks on the pull request.
