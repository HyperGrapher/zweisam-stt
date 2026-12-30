# Code review of the web app

31 December 2026, `master` at `e081e60`. It covers the whole web app, the Convex functions and the two addresses that the Android app also uses. No app code was changed.

**Result:** nothing critical and nothing high. 5 medium and 6 low findings. Sign-in, tokens and the access rules in Convex hold up. The findings to fix first are 1 to 3, because they show up in ordinary use.

| # | Severity | Finding | Also in Android |
|---|---|---|---|
| 1 | Medium | A link, an address or a text that is already in the other language can't be sent | Yes, it is in the backend |
| 2 | Medium | The app keeps another translator than the one chosen in the settings | Check its reducer |
| 3 | Medium | A message looks sent before the server has it | Check it |
| 4 | Medium | "Writing down" and "translating" have no way out, and a stuck speech engine takes the recording with it | Check it |
| 5 | Medium | Commits pushed straight to `master` go live without the checks | Check its workflow |
| 6 | Low | One refused message blocks all later ones and can't be removed | Check it |
| 7 | Low | Quotation marks are cut off some translations | Yes, it is in the backend |
| 8 | Low | Names, ratings and the choice of translator look saved without a connection | Check it |
| 9 | Low | An app that stays open doesn't learn about a new version | No |
| 10 | Low | "Text is selected, copy it by hand" isn't true on phones | No |
| 11 | Low | The pause after wrong passwords can last an hour, the text says 15 minutes | Yes, the limit is shared |

**How it was checked.** "Run" means that the real module was run with made-up input. "Read" means that it follows from the code, and nobody has seen it happen yet.

## Medium

### 1. A link, an address or a text in the other language can't be sent

`convex/translators/request.ts:63-74` (`checkAnswer`), used by `gemma.ts:127` and `deepl.ts:91`

An answer with more than two words that equals the original counts as `bad_answer`. That is right when a model only repeats the text. But the right translation of a link is the same link, and its parts count as words: `https`, `www`, `youtube`, `com`.

Run, with both translators answering correctly:

| Text | Gemma | DeepL |
|---|---|---|
| `https://www.youtube.com/watch?v=...` | `bad_answer` | `bad_answer` |
| `https://maps.app.goo.gl/...` | `bad_answer` | `bad_answer` |
| `Ich liebe dich`, written by Burak | `bad_answer` | `bad_answer` |
| `Hotel Seyhan Adana` | `bad_answer` | `bad_answer` |
| `Okay Schatz` | ok | ok |

The screen says "Çeviri olmadı", the other translator fails the same way, and there is no way to send a text without a translation.

**Fix:** leave out web and mail addresses before counting the words. If a text with more than two other words comes back unchanged, ask once more, and accept it if it is the same again. The person sees it in the preview before it goes out. The shape of the answer must stay as it is, because the Android app reads it.

### 2. The app keeps another translator than the one chosen in the settings

`src/features/dock/reducer.ts:125-126` and `182-190`, `src/features/dock/use-dock.ts:43-47`

`discard`, which also runs after sending, keeps the translator of the last message. The saved choice is only applied when it changes on the server. So a switch that was meant for one message stays:

- DeepL is saved, "Başka türlü" is tapped once, and Gemma translates everything after that.
- Gemma is saved, its daily allowance runs out once, and DeepL goes on the next day too. DeepL's free characters are a one-time amount.

It lasts until the page loads again, and an installed app can stay open for days. The settings show the saved translator all the time, and tapping it there changes nothing, because it is already saved.

Run with the real reducer, both cases.

**Fix:** keep the saved choice in the state next to the current one, and go back to it whenever a new text starts (`discard`, `edit`, `heard`). A tap on the switch changes both at once.

### 3. A message looks sent before the server has it

`src/features/chat/bubble.tsx:98-114`, `src/features/chat/message-list.tsx:183`, `src/features/chat/use-outbox.ts:64-80`

A message in the outbox looks exactly like a delivered one, with its time. It only becomes "Bekliyor" when the phone reports no network, when the connection has been gone for 3 seconds, or when the server refused it. Convex's library needs up to 60 seconds without an answer to notice a dead connection (`serverInactivityThreshold` in version 1.52.0). In weak signal, a message can look sent for that long.

If the app is closed in that time, the message stays on the phone until the app is opened again. Nothing tells the writer.

Read, in the app and in Convex's library.

**Fix:** any message still in the outbox after 2 seconds gets the waiting look. The first 2 seconds stay as they are, so nothing flickers on a good connection. Signing out with waiting messages should say that they are still there.

### 4. No way out while writing down or translating

`src/features/speech/speech-panel.tsx:201-228`, `src/features/speech/transcriber.ts:50-106`, `src/features/speech/engine.ts:86-105`, `src/features/dock/panels.tsx:19-65`

- **Writing down** has no button. After a long recording on the S7 Edge that can take minutes, and the person can only watch.
- **Nobody notices a stuck engine.** A new try only starts after an error. If a helper thread dies in the middle of a step, the main thread waits for it forever and can't even receive the error. The panel stays, the microphone button does nothing any more, and a reload throws the recording away.
- **Translating** has no button on phones either. Only Escape leads back, so a slow answer means up to 2 minutes of waiting (`PATIENCE` in `use-dock.ts:9`).

Read. A stuck thread was not produced on a phone.

**Fix:** a "Vazgeç" / "Abbrechen" button on both panels. While translating it leads back to the text. While writing down it asks first, because the recording would be gone. In `transcriber.ts`, treat 30 seconds without any sign from the worker as a crash while there is work to do, so the kept sound goes to a new worker with one thread. The limit has to be longer than the slowest single step on the S7 Edge, so measure one first.

### 5. Commits pushed straight to master go live without the checks

`.github/workflows/checks.yml:3-4`

The workflow runs for pull requests only. The last three commits (`4bd1c76`, `ffe5207`, `e081e60`) went to `master` without one. GitHub shows only Vercel's deployment for them, and that builds the app but runs no lint, no type check and no tests. All three are live, one of them with a function that deletes the conversation.

**Fix:** add `push: branches: [master]` to the workflow, and go back to one pull request per change.

## Low

### 6. One refused message blocks all later ones

`src/features/chat/use-outbox.ts:36-57`, `src/features/chat/message-menu.tsx:83-106`

The outbox sends the oldest message first and tries it again forever. If the server refuses that one for good, nothing after it is ever sent, and the menu of a waiting message has no way to delete it. Today that is unlikely, for example with a translation of over 16,000 characters. A later change to `messages.send` would do it for every phone that still has an old message waiting.

**Fix:** "Sil" / "Löschen" in the menu of a waiting message. After 5 refusals while the connection is there, let the next message pass.

### 7. Quotation marks are cut off some translations

`convex/translators/gemma.ts:58-68` (`stripQuotes`)

If the answer starts with one quote and ends with another, the outer two marks are removed, although they don't belong together. Turkish and German order words differently, so this can happen when the original didn't look that way.

Run: `"Buraya gel" dedi annem, babam da "hayır"` becomes `Buraya gel" dedi annem, babam da "hayır`.

**Fix:** remove them only when the same marks don't appear again inside.

### 8. Changes without a connection look saved

`src/features/names/use-phrases.ts:14-48`, `src/features/names/names-page.tsx:106-124`, `src/features/dock/use-dock.ts:49-55`, `src/features/chat/message-menu.tsx:90-92`

A new pet name shows at once, but without a connection it only waits in memory. If the app is closed first, it is gone without a word. The same goes for ratings and the choice of translator. Photos do it right: they check the connection and say so.

**Fix:** without a connection, don't close the sheet and say "Kaydedilemedi" / "Konnte nicht gespeichert werden", as the photo does.

### 9. An app that stays open doesn't learn about a new version

`src/features/speech/recorder.ts:2` and `53`

The microphone's program is loaded when somebody first speaks, from an address that changes with its content. After a deployment that changes it, an app that was already open asks for a file that no longer exists. It says "Mikrofon açılmadı", and trying again can't help. Phones that used the microphone before mostly have the file in their cache.

**Fix:** load that file together with the speech engine, 1.5 seconds after the start. When the app comes back on screen and nothing is being written, compare the version and reload quietly.

### 10. "Text is selected" isn't true on phones

`src/lib/copy-text.ts:9-12`, `src/features/chat/bubble.tsx:94`

If the browser refuses to copy, the app selects the text and says so. In the conversation, text can't be selected on phones (`pointer-coarse:select-none`), so nothing is selected.

**Fix:** allow selecting on that bubble for this moment, or say that copying didn't work.

### 11. The pause after wrong passwords can be longer than the text says

`convex/signIn.ts:6-9`, `src/features/auth/sign-in-form.tsx:14`

There are two limits: 5 wrong tries in 15 minutes per email and network, and 30 in an hour per email. Both show "15 dakika sonra tekrar dene". With the second one, the next try after 15 minutes can fail again.

**Fix:** "Biraz sonra tekrar dene" / "Probier es später noch einmal" fits both.

## Looked at and fine

- Every public Convex function starts with `requirePerson` or `requireServer`, and a test fails when a new one is missing from the list. The author never comes from the phone.
- Passwords, the cookie, the 90-day session, the 10-minute tokens and the two Android addresses. Changing a password signs out every device, the Android app too.
- No keys, passwords or tokens in the files or in the whole Git history.
- Notifications go only to the four known push services and never contain the message or its writer.
- Cutting long texts: 4,000 made-up texts came back complete, no part was empty.
- A tap on a message works on iPhones since iOS 18.2, where a click says that it came from a finger.
- Cloudflare's codes for "used up" (3036) and "busy" (3040) are still the documented ones.

## Not checked

- Nothing was tried on a phone. The voice orb while the S7 Edge writes at the same time, the click sound and the keyboard need both phones.
- No call was made to Gemma, DeepL or a push service, and the live app was not opened.
- The tests were not run on the reviewer's computer. GitHub runs all four checks on the pull request that adds this file, and its app code is the same as `e081e60`.
