# Environment variables

Names only. Never put a value into this repository, an issue, a PR or a chat.

There are three places, and a variable set in one is invisible to the others:

- **Convex:** dashboard, Settings, Environment Variables. Development and production are separate, so set each one twice.
- **Vercel:** project, Settings, Environment Variables.
- **`.env.local`:** on the computer that runs `pnpm dev`. Already ignored by git.

## The five you already have

| Name | Belongs in | From |
|---|---|---|
| `CLOUDFLARE_ACCOUNT_ID` | **Convex**, not Vercel | M2 |
| `WORKERS_AI_API_TOKEN` | **Convex**, not Vercel | M2 |
| `DEEPL_API_KEY` | **Convex**, not Vercel | M2 |
| `CONVEX_DEPLOYMENT` | `.env.local` only. The Convex command line writes it | M0 |
| `VITE_CONVEX_URL` | `.env.local`. On Vercel the build command sets it, so don't add it there | M0 |

The translation keys go to Convex because Convex makes those calls. Vercel never sees them.

## New ones

| Name | Belongs in | From | Where it comes from |
|---|---|---|---|
| `USER_BURAK_EMAIL` | Vercel, `.env.local` | M1 | `node scripts/auth-setup.mjs` |
| `USER_BURAK_PASSWORD_HASH` | Vercel, `.env.local` | M1 | same script |
| `USER_SUSI_EMAIL` | Vercel, `.env.local` | M1 | same script |
| `USER_SUSI_PASSWORD_HASH` | Vercel, `.env.local` | M1 | same script |
| `SESSION_SECRET` | Vercel, `.env.local` | M1 | same script |
| `AUTH_PRIVATE_KEY` | Vercel, `.env.local` | M1 | same script |
| `AUTH_KEY_ID` | Vercel, `.env.local` | M1 | same script |
| `AUTH_JWKS` | Convex | M1 | same script. The public half of the key, set it before the first M1 deploy |
| `CONVEX_DEPLOY_KEY` | Vercel, Production only | M1 | Convex dashboard, production deployment, a deploy key with permission to deploy |
| `DEEPL_API_URL` | Convex, only if needed | M2 | set it if the key doesn't work with the host the app picks |
| `VAPID_PUBLIC_KEY` | Convex | M6 | `pnpm push:setup` |
| `VAPID_PRIVATE_KEY` | Convex | M6 | same script |
| `VAPID_SUBJECT` | Convex | M6 | `mailto:` and your email |

Run the script twice, once for development and once for production, so the two never share a key. Development can use simple test passwords.

In Vercel, mark every variable from this table as sensitive.

## In the code

`src/env.ts` in the starter reads everything from `import.meta.env`. Vite puts only `VITE_` variables there, so server secrets would be missing. Keep `src/env.ts` for `VITE_CONVEX_URL`, and make `src/env.server.ts` for the server variables with `runtimeEnv: process.env`.

## Vercel settings (M1)

- Framework: TanStack Start.
- Build command: `pnpm exec convex deploy --cmd "pnpm build" --cmd-url-env-var-name VITE_CONVEX_URL`, or the same through a `package.json` script.
- Builds for pull requests: switch them off for now, or give them a Convex preview key. Without a key they fail.

## The coding agent

The agent needs no real key for the code or the tests.

- With full internet access, `pnpm exec convex dev --once` starts a local Convex backend in its own machine, without a login. Set `AUTH_JWKS` there first with `pnpm exec convex env set`, using a key pair made for tests.
- Without full internet access that download fails. Then give the agent a **development** deploy key as `CONVEX_DEPLOY_KEY` in its environment settings. Never the production key.
