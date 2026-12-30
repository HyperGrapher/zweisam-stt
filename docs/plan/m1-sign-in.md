# M1 Sign-in

**Goal:** Burak and Susi can sign in on the live site, and Convex accepts nobody else.

**Read:** [sign-in.md](sign-in.md), [environment.md](environment.md)

**Match:** [sign-in.html](../mockups/sign-in.html): `m1/sign-in`, `m1/sign-in-busy`, `m1/sign-in-error`, `m1/sign-in-locked`, and the desktop frame

## Do

- `scripts/auth-setup.mjs`, `src/server/*`, `convex/auth.config.ts`, `convex/lib/person.ts`, `convex/signIn.ts` as described.
- Route `/sign-in`, and the signed-in layout `_app` with the redirect.
- The signed-in page shows the header from `m2/empty` with a temporary sign-out button. It becomes the settings button in M5.
- The page language follows the browser until sign-in: German for `de`, otherwise Turkish. Afterwards it follows the person. Set `lang` on `<html>`.
- Fields have `autocomplete="username"` and `"current-password"`, so phones can save the password.

## Done when

- Everything under "Done when" in `sign-in.md` is covered by a test.
- All four states match the mockup in both languages.
- The live site works on Vercel with the production Convex deployment.

## For Burak

1. Import the repository in Vercel and set the build command from `environment.md`.
2. Run `node scripts/auth-setup.mjs` on your computer, once for production and once for development.
3. Put the values into Vercel and `AUTH_JWKS` into Convex **before** merging, or the first deploy fails.
4. Create the production deploy key in Convex and add it to Vercel as `CONVEX_DEPLOY_KEY`.
5. Sign in on both phones.
