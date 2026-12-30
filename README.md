# Zweisam

A private web app for two people. One speaks or types in Turkish, the other in German. The app writes it down, translates it and sends it to the other phone.

Built with TanStack Start, Convex, Tailwind and shadcn/ui.

## Run it

Needs Node 22 or newer and pnpm.

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000. No keys are needed yet. Later milestones use the variables in [environment.md](docs/plan/environment.md).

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
