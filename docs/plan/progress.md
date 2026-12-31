# Progress

Update this in every milestone PR: the date, the PR, anything done differently from the plan, and what is still open.

| Milestone | State | PR | Notes |
|---|---|---|---|
| M0 Foundation | done, 30 December 2026 | [#2](https://github.com/HyperGrapher/zweisam-stt/pull/2) | Clean starter, checks, CI, colours, font, logo and icons |
| M1 Sign-in | done and live, 30 December 2026 | [#3](https://github.com/HyperGrapher/zweisam-stt/pull/3) | Sign-in, session, Convex token, limits, motion |
| M2 Write, translate, copy | done, 30 December 2026 | [#5](https://github.com/HyperGrapher/zweisam-stt/pull/5) | Dock, editor, both translators, compare, check back, copy |
| M3 Conversation | done, 30 December 2026 | [#7](https://github.com/HyperGrapher/zweisam-stt/pull/7) | Messages, outbox, long texts, menu, ratings |
| M4 Voice | done, 30 December 2026. Times on both phones are open | [#8](https://github.com/HyperGrapher/zweisam-stt/pull/8) | Speech engine on the phone, recorder, speed test |
| M5 Names and settings | done, 30 December 2026 | [#9](https://github.com/HyperGrapher/zweisam-stt/pull/9) | Name list, settings, scores, speed test, profile pictures |
| M6 Install and notifications | built, 30 December 2026. Keys and the test on both phones are open | [#10](https://github.com/HyperGrapher/zweisam-stt/pull/10) | Manifest, service worker, hints, notifications, switch |
| For the Android app | built, 30 December 2026 | [#11](https://github.com/HyperGrapher/zweisam-stt/pull/11) | Two addresses to sign in and to get tokens, see [sign-in.md](sign-in.md#android-app) |

## Differences from the plan

**M0**

- Nitro's `routeRules` reach files such as images and scripts only in the built app. In development Vite serves those itself, so `vite.config.ts` sets the two cross-origin headers in `server.headers` as well.
- `VITE_CONVEX_URL` is optional for now, so the app and CI run without a deployment. M1 makes it required.
- `<html>` has a fixed `lang="de"` and the tulip colours. M1 sets both from the browser and the person.
- The mockups have no text for an unknown page or an unexpected error, and the router's own is English. Both now show a short line in Turkish and German, worded by us.
- `convex/schema.ts` is empty. Each milestone adds its own tables.
- `@tailwindcss/typography` is gone too, only the starter's styles used it.

**M1**

- **Motion and polish**, asked for by Burak on 30 December 2026: layout, wording and colours still follow the mockups. On top there are a soft glow in both colours behind the sign-in, fields that rise in, a logo whose bubbles meet and take turns while loading, a shake for a wrong password, and a logo that travels into the header. Only CSS, only `transform` and `opacity` for anything that keeps running, and all of it off with "reduce motion". Later screens should reuse the classes in `src/styles.css`.
- A sign-in try counts as a failure when it starts and is taken back when the password is right (`signIn.begin` and `signIn.succeeded`). Asking first and recording later would let many tries at the same moment slip past the limit.
- The keys for the limits are an HMAC with `SESSION_SECRET`, not a plain SHA-256, so nobody can test guessed emails against them.
- `_app` uses `ssr: "data-only"` instead of `false`. The page is still drawn only on the phone, but the server already sends strangers to `/sign-in`, without a flash of an empty page.
- The Convex client is only in the signed-in part, so the sign-in page neither loads it nor opens a connection.
- Without signal, the app keeps asking for a Convex token. Only a clear "not signed in" leads back to the sign-in page.
- If Convex can't be reached, nobody can sign in, and the form says "Bir şeyler ters gitti." The mockups have no state for this.
- shadcn's components now come with its own package `cn`, which replaces `clsx` and `tailwind-merge`.
- `convex/_generated/api.d.ts` was extended by hand, in the generator's format. The next `convex dev` writes it again.

**After M1**, asked for by Burak

- The logo is redrawn: the mockups' version was cut off on both sides and had a kink in each bubble. `src/components/logo.tsx` is the one to follow, not the mockups.
- The password field has an eye that shows and hides the password.
- In Vercel the framework is set to Nitro, not TanStack Start.

**M2**

- Gemma gets `max_completion_tokens`. Cloudflare has deprecated `max_tokens`.
- If a part of a long text has no full stop at all, as spoken text sometimes does, it is cut at a comma or a space. Otherwise it would never fit.
- When a long text is said differently, each part only gets its own share of the old wording.
- The button in the header still signs out, and the desktop menu has only the chat and sign-out. Names and settings join in M5.
- When an engine is used up, "compare" is hidden, and so is "say it differently" if that engine is Gemma. The mockup still shows them, but they couldn't work.
- The logo's bubbles take turns while translating, instead of the mockup's ring.
- "Cancel" clears the text and offers to undo it. Unfinished text stays on the phone and is there again after a reload.
- Not in the mockups, so worded by us: "En fazla 8.000 karakter çevirebilirim." / "Ich kann höchstens 8.000 Zeichen übersetzen.", "Yazı silindi" / "Text gelöscht" and "Metin seçili, şimdi elle kopyala" / "Text ist markiert, jetzt von Hand kopieren".

Times with real keys, measured by Burak on 30 December 2026 with `pnpm translate:try` and `pnpm translate:try --long`. Most of Gemma's answers took about a second, but in both runs three of twelve took 3 to 11 seconds.

| | Gemma | DeepL |
|---|---|---|
| short sentence, median of 12 | 0.7 s | 0.3 s |
| about 5,000 characters | 8 s and 34 s | 0.9 s and 1.1 s |

In the first run Gemma added hearts, wrote "sie/ihn" and took two idioms literally. Its instructions got stricter, and emoji that nobody wrote are now removed in code. In the second run all of that was gone, and a long text with numbered sentences came back with none missing or doubled.

**M3**

- Unsent messages wait in an outbox in `localStorage`. A message goes there first and is shown from there, so it appears at once, and it leaves only when the server has it. `clientId` stops doubles.
- The notice about the connection comes after 3 seconds without one, or at once when the phone itself says it is offline.
- The app can't be opened without a connection, also when it is installed: the service worker keeps no pages (M6). Messages that wait are sent the next time it opens.
- The translation of a message may have 16,000 characters. With 8,000 for both, a long Turkish text could be translated but not sent, because German is longer.
- `messages` has one more index, `by_author_read`, to count unread messages. `messages.unread` is a new query for the page title.
- The list keeps its place with our own code (`use-place.ts`), because iPhones don't do it themselves.
- When a message arrives while you read older ones, a button "Yeni mesaj" / "Neue Nachricht" leads to it. The mockups have the words but no screen for it.
- On phones, text in a message can't be selected, because a long press opens the menu. Copying is in the menu.
- Not in the mockups, so worded by us, and only read out by screen readers: "Gönderildi" / "Gesendet" and "Yükleniyor" / "Wird geladen".

**M4**

- The download is 35 MB for Turkish and 36 MB for German, and the app says so. The mockups' 31 and 32 MB are the language model alone, without the three smaller files.
- When the download is finished, the panel offers "Konuş" / "Sprechen". Recording never starts by itself. The mockups have no screen for this moment.
- The number of threads is found once, in the background, after the download. If somebody starts to speak, the test stops and comes back another day. Until then the app uses half the phone's cores, at most four. The result is in `localStorage` under `zweisam:speech-speed`, ready for the settings page in M5.
- If the worker crashes, the kept sound goes to a new one with a single thread. After a second crash the app says so.
- If the microphone gives only silence for 2 seconds, it is opened again with the phone's own filters, as in TinyASR's example.
- Recording goes on for 0.2 seconds after "Bitir" / "Fertig", because people tap while they say the last word.
- Escape doesn't end a recording, so nothing that was said gets lost by a key.
- The threaded build also runs with one thread, so a phone that blocks threads needs no second download.
- Names for the speech recognition (`_set_context`) are connected, but the list stays empty until M5.
- The two test clips are read sentences from Google's FLEURS, licence CC BY 4.0, see `public/asr/clips/README.md`.
- `pnpm test` feeds 45 seconds in one-second pieces. The 5 minutes from the plan take a minute and a half: `LONG_SPEECH=1 pnpm vitest run engine-long`. Same text as in one go, 148 MB.
- Not in the mockups, so worded by us: "Türkçe konuşma modeli hazır" / "Deutsches Sprachmodell ist bereit", "Konuşma modeli inmedi" / "Das Sprachmodell konnte nicht geladen werden", "Mikrofon açılmadı" / "Das Mikrofon geht gerade nicht", "Yazıya dökemedim" / "Das Aufschreiben hat nicht geklappt" and "30 saniye kaldı" / "Noch 30 Sekunden".

Waiting time after the tap on "Bitir" / "Fertig":

| | 10 seconds | 3 minutes |
|---|---|---|
| S7 Edge | | |
| Susi's iPhone | | |

**M5**

- **Profile pictures**, asked for by Burak on 30 December 2026. There is one beside the last message in a row, for both people, and the first letter in the person's colour until there is a photo. It is chosen in the settings, moved and zoomed there, and only a 320-pixel JPEG goes to Convex file storage. Drawing it again on the phone also removes where and when the photo was taken. The old file is deleted when a new one comes.
- The upload is an action (`avatars.upload`), not Convex's upload address. So the server checks who it is, the size and that it is a JPEG before anything is stored.
- A stored picture has an address that nobody can guess, but whoever has the address can open it without signing in. That is how Convex file storage works.
- Names had no effect on the speech recognition with the settings from M4. With names in the list it now searches wider (`beam` 4 instead of 1) and gives names a weight of 3. Tried first on 3 recorded sentences: with the library's own weight no name won, with 10 it heard names nobody said. Then 2, 3 and 4 on 24 sentences and on noise: none of them added a name nobody said, and 3 changed the fewest other words while still finding the names. It takes about 18% longer, no matter how long the list is. An empty list costs nothing.
- DeepL gets a pair also when Turkish adds an ending ("aşkımın"), and with Turkish capitals ("AŞKIM").
- The scores are kept as numbers in a small table, so nobody has to read all messages to count them. Ratings from before M5 are counted in.
- The conversation stays in place underneath the names and the settings, so unfinished text, a translation or a download isn't lost. Messages count as read only while the conversation is on screen. A recording ends when another page opens, and what was said is kept.
- The default translator is now one and the same setting in the dock and in the settings page.
- Not in the mockups, so worded by us: "Sil" / "Löschen", "Söz silindi" / "Eintrag gelöscht", "Kaydedilemedi" / "Konnte nicht gespeichert werden", the note about a full list, "Test ediliyor" / "Wird getestet", "Önce sohbette mikrofona dokun." / "Tipp zuerst im Chat aufs Mikrofon.", and everything about the photo.
- The switch for notifications comes with M6.

One example for each kind of name:

- Speech, with a real recording: "Es ist Martellis fünftes CEP" without a list, "Martellys fünftes CEP" with "Martellys" in it. `engine.test.ts` checks this.
- Translation: `pnpm translate:try --names` shows a sentence without and with a pet name. It needs the real keys, so Burak runs it.

**M6**

- `convex/push.ts` holds the queries and mutations, and `convex/pushSend.ts` the Node action, because Convex allows only actions in a Node file.
- A notification goes out 2 seconds after the message, and only if the message is still unread. So nobody is disturbed while the conversation is open. If a push service has a problem, it is tried again after 10 seconds and after a minute.
- The payload has the title, the language and the number of unread messages. Not who wrote, and not what.
- Convex sends only to the push services of Google, Apple, Mozilla and Microsoft, never to any other address a browser might send.
- Several messages share one notification. It goes away on its own when everything is read.
- Signing out also ends the notifications on that phone. If a new password signs a phone out, they end there the next time the app is opened. Until then it still shows "Neue Nachricht", without any content.
- One hint per visit: installing first, notifications another time. Both wait until nothing is being written, said or translated.
- In Safari on the iPhone, the switch in the settings explains how to install the app, because notifications work only there.
- Without the three `VAPID_` values everything else works, and the app offers no notifications.
- Not in the mockups, so worded by us: the steps for the other phone in each language, "Installieren", and "Bildirimler açılamadı" / "Benachrichtigungen gehen gerade nicht".

**After M6**

- Asked for by Burak on 30 December 2026, the same as in the Android app:
  - A short click when a message from the other one arrives while the app is on screen. Browsers allow it only after the page was touched once. On an iPhone, the silent switch mutes it.
  - Unread messages from the other one have a ring. 5 seconds after they are on screen the rings fade, one after the other, the oldest first.

## Open for Burak

- Try the click and the rings on both phones. The click was not heard on a real phone yet.

- M6: run `pnpm push:setup`, put the three values into Convex, install the app on both phones and send a message each way while the other phone is locked.
- M6, last pass on both phones: keyboard, also in the full-height editor, the edges of the screen, dark mode and a slow network.

- M5: add your pet names together with Susi, choose a photo on each phone, and run `pnpm translate:try --names`.

- M2: let Susi judge the German, and check the editor with the keyboard open on both phones.
- M3: send a few messages between both phones, and turn on flight mode once.
- M4: fill in the table above. If the S7 Edge stays over about 8 seconds for the short recording, choose a way out in `later.md` before M5. While recording 3 minutes on it, check that no words are missing.

**The voice orb (30 December 2026, not in the mockups).** While recording, a WebGL shader draws an orb in both colours that ripples with the voice, instead of the bars. Without WebGL or with reduced motion the bars stay. `src/features/speech/voice.frag` is the same file as in the Android app, `app/src/main/res/raw/voice.frag`: change both. Not tried on a phone.

## Code review of 31 December

Fixed the medium findings 1 to 5: a repeated translation is asked for once more and then taken, the chosen translator comes back for every new text, a message on its way for more than 2 seconds looks waiting, writing down and translating can be cancelled and a stuck speech engine is replaced after 30 seconds, and the checks also run on `master`. A Convex token now lasts 25 hours, so it is renewed about once a day. The low findings are open.

## A new look (31 December 2026)

Asked for by Burak: a wallpaper in both colours, gradient bubbles with tails, only the other one's picture, a floating field and microphone, and soft cards everywhere. `docs/plan/design.md` describes it and wins over the mockups. The server and the Android app are unchanged. Checked in a headless browser with made-up data, not on a phone.

The same day Burak found the pink too bright. Susi's colour is now a calm indigo instead of tulip red, the turquoise is deeper, and the background and greys are cooler. Then white text on the bubbles was still hard to read, so all the gradients are darker: at least 7 to 1. The reason for both complaints turned out to be a bug: on a browser without `color-mix()` the other one's bubbles had their colour at full strength, first pink, then lavender. Those colours are now written out, and a test forbids `color-mix()`.

Also asked for by Burak: the settings have a switch for light and dark, with "automatic" as the default. Not in the mockups, so worded by us: "Görünüm" / "Aussehen", "Otomatik" / "Automatisch", "Açık" / "Hell", "Koyu" / "Dunkel".

Also asked for by Burak: a message can be sent without translating. The writing box has "Çevirmeden gönder" / "So senden" beside the translate button, and a text without letters (emoji, numbers) just has "Gönder" / "Senden". The server wants a translation, so both fields get the same text, and such a message is shown once and can't be rated. No server change.\n\nAlso asked for by Burak: dark is now the default theme, the installed app starts dark (manifest, icons, and splash pictures for iPhones), and the loading logo is centred also on a browser without `dvh`.\n