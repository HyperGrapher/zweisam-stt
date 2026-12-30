# Progress

Update this in every milestone PR: the date, the PR, anything done differently from the plan, and what is still open.

| Milestone | State | PR | Notes |
|---|---|---|---|
| M0 Foundation | done, 30 December 2026 | [#2](https://github.com/HyperGrapher/zweisam-stt/pull/2) | Clean starter, checks, CI, colours, font, logo and icons |
| M1 Sign-in | done and live, 30 December 2026 | [#3](https://github.com/HyperGrapher/zweisam-stt/pull/3) | Sign-in, session, Convex token, limits, motion |
| M2 Write, translate, copy | not started | | |
| M3 Conversation | not started | | |
| M4 Voice | not started | | |
| M5 Names and settings | not started | | |
| M6 Install and notifications | not started | | |

## Differences from the plan

**M0**

- Nitro's `routeRules` reach files such as images and scripts only in the built app. In development Vite serves those itself, so `vite.config.ts` sets the two cross-origin headers in `server.headers` as well.
- `VITE_CONVEX_URL` is optional for now, so the app and CI run without a deployment. M1 makes it required.
- `<html>` has a fixed `lang="de"` and the tulip colours. M1 sets both from the browser and the person.
- The mockups have no text for an unknown page or an unexpected error, and the router's own is English. Both now show a short line in Turkish and German, worded by us.
- `convex/schema.ts` is empty. Each milestone adds its own tables.
- `@tailwindcss/typography` is gone too, only the starter's styles used it.

**M1**

- **Motion and polish**, asked for by Burak on 30 December 2026: layout, wording and colours still follow the mockups. On top there are a soft glow in both colours behind the sign-in, fields that rise in, a logo whose bubbles meet and take turns while loading, a shake for a wrong password, and a logo that travels into the header. Only CSS, only `transform` and `opacity` for anything that keeps running, and all of it off with "reduce motion". Later screens should reuse the classes in `src/styles.css`.
- A sign-in try counts as a failure when it starts and is taken back when the password is right (`signIn.begin` and `signIn.succeeded`). Asking first and recording later would let many tries at the same moment slip past the limit.
- The keys for the limits are an HMAC with `SESSION_SECRET`, not a plain SHA-256, so nobody can test guessed emails against them.
- `_app` uses `ssr: "data-only"` instead of `false`. The page is still drawn only on the phone, but the server already sends strangers to `/sign-in`, without a flash of an empty page.
- The Convex client is only in the signed-in part, so the sign-in page neither loads it nor opens a connection.
- Without signal, the app keeps asking for a Convex token. Only a clear "not signed in" leads back to the sign-in page.
- If Convex can't be reached, nobody can sign in, and the form says "Bir şeyler ters gitti." The mockups have no state for this.
- shadcn's components now come with its own package `cn`, which replaces `clsx` and `tailwind-merge`.
- `convex/_generated/api.d.ts` was extended by hand, in the generator's format. The next `convex dev` writes it again.

**After M1**, asked for by Burak

- The logo is redrawn: the mockups' version was cut off on both sides and had a kink in each bubble. `src/components/logo.tsx` is the one to follow, not the mockups.
- The password field has an eye that shows and hides the password.
- In Vercel the framework is set to Nitro, not TanStack Start.

## Open for Burak

Nothing.
