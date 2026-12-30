# M6 Install and notifications

**Goal:** Zweisam sits on both home screens and tells you about new messages.

**Match:** [install-notify.html](../mockups/install-notify.html): `m6/install`, `notify`, `notify-off`

## Do

- Web app manifest: name, icons, `display: "standalone"`, `start_url: "/"`, colours.
- A small service worker for notifications only. It must not cache pages.
- The install hint, once per device, hidden when the app is already installed. On iPhone show the three steps, because there is no install button there. On Android use the browser's prompt when it offers one, otherwise the steps.
- Ask for notifications after the first message was sent or received, always from a tap. On iPhone only inside the installed app.
- `convex/push.ts`: a Node action with the `web-push` package, scheduled by `messages.send`. Remove a subscription when the push service answers 404 or 410.
- A notification says only "Yeni mesaj" or "Neue Nachricht". The text of the message stays out of the lock screen. Tapping it opens the conversation. Show the unread count on the icon where supported.
- The switch in settings, and the note for blocked notifications.
- A last pass on both phones: keyboard, also in the full-height editor, safe areas, slow network, dark mode.

## Good to know

- An installed iPhone app doesn't share Safari's sign-in or storage. Susi signs in once more there, and the speech model downloads once more.
- iPhones may ask for the microphone each time the installed app is opened. This is Safari's behaviour, not a bug of ours.

## Done when

- Both phones have the app installed, and a message sent from one shows a notification on the other while it is locked.
- Switching notifications off stops them within one message.
- Nothing private is in the notification payload.

## For Burak

1. Run the key script from this milestone and put the three `VAPID_` values into Convex.
2. Install the app on both phones and send a message each way.
