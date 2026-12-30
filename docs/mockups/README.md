# Mockups

- `index.html`: click-through with both phones, then every screen
- `sign-in.html` (M1), `write-translate.html` (M2), `conversation.html` (M3), `voice.html` (M4), `names-settings.html` (M5), `install-notify.html` (M6): the reference for each milestone

Each file works by itself in a browser. The names under the frames, such as `m2/preview`, are used in the plan. Messages, scores and translations are samples.

The HTML is built from `src/`: `node docs/mockups/src/build.mjs`. The app's own styles are in `src/app.css`, the page around them in `src/page.css`.
