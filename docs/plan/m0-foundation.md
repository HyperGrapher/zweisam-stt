# M0 Foundation

**Goal:** a clean base with checks that run by themselves. No screens yet.

**Read:** [architecture.md](architecture.md), [design.md](design.md)

## Do

- Name the package `zweisam-stt`, the page title `Zweisam`.
- Remove `better-auth`, `src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/integrations/better-auth`, `src/routes/api/auth`, the to-do sample in `convex/` and both sample tables.
- Remove the TanStack Query integration, `@convex-dev/react-query` and `@tanstack/react-router-ssr-query`. Use `ConvexReactClient` from `convex/react`.
- Load the devtools only in development, and check that the production bundle doesn't hold them.
- Replace `src/styles.css` with the tokens from `design.md`, light and dark. Self-host Figtree.
- Set the two cross-origin headers from `speech.md`.
- Split `src/env.ts` as described in [environment.md](environment.md#in-the-code).
- Add scripts `typecheck`, `test` and `check` covering `src`, `convex` and `scripts`. Biome looks only at `src` today.
- Add Vitest and `convex-test`. Add a GitHub Actions workflow for pull requests: install, check, typecheck, test, build. No secrets in it.
- Add `src/lib/copy.ts` with typed Turkish and German text, and the logo from the mockups as SVG and as app icons (192, 512, maskable, 180 for Apple).
- Replace the README with a short one: what the app is, how to run it, links to the plan.

## Done when

- `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build` pass locally and in CI.
- `/` shows only the logo and the name in the right font and colours, light and dark.
- `crossOriginIsolated` is `true` in the browser with `pnpm dev`.
- No request leaves for Google Fonts, and no trace of Better Auth is left in the lockfile.

## For Burak

Nothing. This milestone needs no keys.
