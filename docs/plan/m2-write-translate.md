# M2 Write, translate, copy

**Goal:** type a message, translate it with Gemma or DeepL, compare them, copy the result. Nothing is stored yet, but it is already useful with WhatsApp.

**Read:** [architecture.md](architecture.md), from "Translators" to "Tests"

**Match:** [write-translate.html](../mockups/write-translate.html), all fifteen states: `m2/empty`, `typing`, `typing-long`, `editor`, `editor-keyboard`, `translating`, `translating-long`, `preview`, `preview-long`, `preview-deepl`, `compare`, `check-back`, `copied`, `translate-error`, `limit`, and the desktop editor

## Do

- The full schema, `convex/translate.ts`, both translators, `usage` counting, `settings`.
- The dock with its reducer. Leave the microphone button out until M4 and "send" out until M3. Copy is the main button for now.
- The full-height editor and the long preview, as described in [architecture.md](architecture.md#full-height-editor). Leave its microphone button out until M4.
- Long texts in parts, with progress.
- The switch: tap the other engine to see its version, tap back without a new request. Remember the last choice per person as the default.
- Compare: ask both at the same time and show each as it arrives. If one fails, show the other.
- Check back, say it differently, edit.
- Copy with a fallback for browsers that refuse the clipboard: select the text and say so.
- `pnpm translate:try` with `sentences.json`.

## Done when

- Tests cover the reducer, both translators and every failure reason.
- With real keys, all twelve sentences come back from both engines. German uses "du" everywhere.
- Gemma answers in `content` with no reasoning. Put the measured time per engine into `progress.md`.
- A text of 5,000 characters comes back complete from both engines. Put the time into `progress.md`.
- Opening and closing the editor ten times keeps text, cursor and undo. Tested with a phone-sized window and a shrinking `visualViewport`.
- All fifteen states match in Turkish and German, light and dark, at 360 px.

## For Burak

1. Put `CLOUDFLARE_ACCOUNT_ID`, `WORKERS_AI_API_TOKEN` and `DEEPL_API_KEY` into Convex, for development and production.
2. Run `pnpm translate:try` or use the app, and let Susi judge the German.
3. Paste a long text on both phones, open the editor and check that the translate button stays above the keyboard.
