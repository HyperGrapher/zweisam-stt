# Start prompt for M0

Paste this into Claude Code with this repository attached.

```
Read CLAUDE.md, docs/plan/README.md, docs/plan/architecture.md, docs/plan/design.md and docs/plan/m0-foundation.md.

Build milestone M0 Foundation on a new branch m0-foundation, exactly within its scope. Don't start M1.

Before you write code, check the current docs of TanStack Start, Convex and Nitro for the parts you touch, and tell me in two or three sentences how you will go about it. Then go on without waiting for me.

The look is fixed: use the tokens, font and logo from docs/plan/design.md and docs/mockups. From M1 on, every screen has to match its mockup within its own milestone, and no later milestone fixes the design.

When every point under "Done when" is true, update docs/plan/progress.md and open one pull request. In the description, write what changed, how you checked it, and what I have to do. I merge it myself.
```

For the next milestones, use the same prompt with the new milestone's file, branch name and mockup file. Example for M2: read `docs/plan/m2-write-translate.md` and `docs/mockups/write-translate.html`, and attach a screenshot of every state beside its mockup.
