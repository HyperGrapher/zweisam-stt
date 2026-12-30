# M3 Conversation

**Goal:** a sent message is on the other phone a moment later.

**Match:** [conversation.html](../mockups/conversation.html): `m3/chat`, `chat-loading`, `sent`, `received`, `chat-long`, `received-long`, `received-long-other`, `offline`, `menu`, and the desktop frame. The empty state is `m2/empty`

## Do

- `convex/messages.ts` and the message list with paging upwards.
- "Send" becomes the main button in the preview, "copy" the second one, as in `m2/preview`.
- Show a sent message at once, before the server confirms it. `clientId` keeps it from appearing twice.
- Without a connection, keep unsent messages in `localStorage`, show them as in `m3/offline`, and send them in order when the connection is back, also after the app was closed.
- Mark messages as read when they are on screen and the page is visible. Show the count of unread ones in the page title.
- **Long messages: only the other language is shortened.** The text in the reader's own language always shows in full, however long it is. The text in the other language under it starts at 2 lines, with a button below that opens it fully and shortens it again. This is the same for sent and received messages: Burak always sees the whole Turkish text, Susi the whole German one. Show the button only when lines are really cut off: measure it, don't count characters. Short messages look as before.
- Opening the text grows downwards and doesn't move what the person is reading. Shortening keeps the button in view. Remember what is open while the app is open, not longer.
- When a new message is taller than the screen, scroll to its start, not to its end.
- Copying always takes the whole text, open or not.
- The message menu: tap and long-press on phones, right-click on desktop. Copy the translation, copy both languages, and rate it if you received it. The rating belongs to the engine that wrote the translation.
- Day labels in the reader's language. Times in the reader's own time zone, since the two live in different countries.

## Done when

- Two browser windows, one per person, show each other's messages without reloading.
- Turning the network off, sending, closing the page, and turning it on again delivers one message, once.
- A long conversation (seed 500 messages in development) scrolls smoothly and loads older ones without jumping.
- A message of 5,000 characters shows whole in the reader's language on both phones. The other language opens and closes, and the list doesn't jump.
- All states match in both languages.

## For Burak

Send a few messages between both phones, and turn on flight mode once.
