# Fix prompt for the web review

Paste this into Claude Code with this repository attached, after this file is merged.

```
Read CLAUDE.md, docs/reviews/2026-12-31-web-review.md and docs/plan/progress.md.

Fix the findings of the review on a new branch fix-web-review, from the current master, in this order: 5, 1, 2, 3, 4, then 6 to 11. One commit per finding. Check each one against the code first. If one is wrong or already fixed, skip it and say so in the pull request.

Rules for this work:
- The Android app uses the same backend and can't be updated at the same moment. Don't rename or remove a Convex function, don't add a required argument, and don't change the shape or the possible values of an answer.
- Finding 1: the backend fix has to work for the Android app without a change there. A model that only repeats the text once must still be asked again.
- Finding 2: write the failing test first, for both cases in the review.
- Finding 3: nothing may flicker on a good connection. The waiting look comes only after 2 seconds in the outbox.
- Finding 4: the mockups have no cancel button on these two panels. Add it as a ghost button, in the same place and style as "Vazgeç" / "Abbrechen" in the text box. Before you set the limit for a stuck worker, look up how long one step may take, and never stop an engine that is only slow.
- Finding 9: never reload while somebody is writing, speaking or translating, or while a message is waiting.
- New text goes into src/lib/copy.ts in Turkish and German. List every new wording in the pull request, so Burak and Susi can correct it.
- Don't change anything else.

Every fix that can be tested without a phone gets a test. When pnpm check, pnpm typecheck, pnpm test and pnpm build pass, add a short section to docs/plan/progress.md and open one pull request. In the description, write what changed per finding, how you checked it, and what has to be tried on both phones. Burak merges it himself.
```
