# Zweisam

A private web app for two people. One speaks or types in Turkish, the other in German. The app writes it down, translates it and sends it to the other phone.

Built with TanStack Start, Convex, Tailwind and shadcn/ui.

## Run it

Needs Node 22 or newer and pnpm.

1. Install: `pnpm install`
2. Make test accounts and keys: `node scripts/auth-setup.mjs`
3. Set the script's `AUTH_JWKS` line in the Convex **development** deployment, and put its other lines into `.env.local`.
4. Start Convex with `pnpm exec convex dev`. It also writes its address into `.env.local`.
5. In a second terminal, start the app with `pnpm dev` and open http://localhost:3000.

What each variable is for: [environment.md](docs/plan/environment.md).

## Check it

```bash
pnpm check      # formatting and lint
pnpm typecheck
pnpm test
pnpm build
```

GitHub runs the same four for every pull request.

## The plan

- [Implementation plan](docs/plan/README.md): decisions and milestones
- [Progress](docs/plan/progress.md): what is done
- [Mockups](docs/mockups/README.md): how every screen has to look
