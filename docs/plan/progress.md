# Progress

Update this in every milestone PR: the date, the PR, anything done differently from the plan, and what is still open.

| Milestone | State | PR | Notes |
|---|---|---|---|
| M0 Foundation | done, 30 December 2026 | [#2](https://github.com/HyperGrapher/zweisam-stt/pull/2) | Clean starter, checks, CI, colours, font, logo and icons |
| M1 Sign-in | done and live, 30 December 2026 | [#3](https://github.com/HyperGrapher/zweisam-stt/pull/3) | Sign-in, session, Convex token, limits, motion |
| M2 Write, translate, copy | done, 30 December 2026 | [#5](https://github.com/HyperGrapher/zweisam-stt/pull/5) | Dock, editor, both translators, compare, check back, copy |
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

**M2**

- Gemma gets `max_completion_tokens`. Cloudflare has deprecated `max_tokens`.
- If a part of a long text has no full stop at all, as spoken text sometimes does, it is cut at a comma or a space. Otherwise it would never fit.
- When a long text is said differently, each part only gets its own share of the old wording.
- The button in the header still signs out, and the desktop menu has only the chat and sign-out. Names and settings join in M5.
- When an engine is used up, "compare" is hidden, and so is "say it differently" if that engine is Gemma. The mockup still shows them, but they couldn't work.
- The logo's bubbles take turns while translating, instead of the mockup's ring.
- "Cancel" clears the text and offers to undo it. Unfinished text stays on the phone and is there again after a reload.
- Not in the mockups, so worded by us: "En fazla 8.000 karakter çevirebilirim." / "Ich kann höchstens 8.000 Zeichen übersetzen.", "Yazı silindi" / "Text gelöscht" and "Metin seçili, şimdi elle kopyala" / "Text ist markiert, jetzt von Hand kopieren".

Times with real keys, measured by Burak on 30 December 2026 with `pnpm translate:try` and `pnpm translate:try --long`. Most of Gemma's answers took about a second, but three of twelve took 3 to 11 seconds.

| | Gemma | DeepL |
|---|---|---|
| short sentence, median of 12 | 1.0 s | 0.3 s |
| 4,987 characters | 8.1 s | 0.9 s |

After that first run, Gemma's instructions got stricter: it added hearts, wrote "sie/ihn" and took two idioms literally. Emoji that nobody wrote are now removed in code. Its long text was 7,149 characters against DeepL's 6,167, maybe because it translated the end of the part before again. The long test now numbers its sentences, so a missing or doubled one shows.

## Open for Burak

- M2: run both commands again after this change.
- M2: let Susi judge the German, and check the editor with the keyboard open on both phones.
