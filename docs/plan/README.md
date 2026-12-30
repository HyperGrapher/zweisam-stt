# Zweisam: implementation plan

Written on 30 December 2026 against the starter in commit `152c237`.

## What we are building

A chat for exactly two people, Burak (Turkish) and Susi (German).

1. Speak or type in your own language.
2. The phone turns speech into text by itself, with TinyASR.
3. Fix the text if needed. Long texts have a full-height editor.
4. Translate it with Gemma or DeepL. A switch shows either one, or both side by side.
5. Send it in the app, or copy it for another messenger.
6. Both phones show the message with original and translation. Each person sees their own language large.

## Decisions

| Topic | Decision |
|---|---|
| Name | Zweisam |
| Web | TanStack Start on Vercel, React 19, Tailwind 4, shadcn/ui, as in the starter |
| Data and live updates | Convex |
| Sign-in | Two fixed people, no registration. Emails and password hashes in Vercel. See [sign-in.md](sign-in.md) |
| Better Auth | Removed. It is in the starter without a database, so it can't keep accounts, and two fixed people don't need it |
| Speech | TinyASR in the browser, on the phone. See [speech.md](speech.md) |
| Translation | Gemma 4 on Cloudflare Workers AI, and DeepL. Both in the first version, with a switch. See [architecture.md](architecture.md#translators) |
| Long messages | Up to 5 minutes of speech or 8,000 characters. In the conversation your own language always shows whole, only the other one starts short |
| Recordings | Not kept in this version |
| Live text while speaking | No. Burak's phone is too slow for it, so text appears after recording |
| Look | [docs/mockups](../mockups/) and [design.md](design.md) |

## Milestones

Do them in this order. Each one leaves something that works.

| | Milestone | Result | Mockup |
|---|---|---|---|
| [M0](m0-foundation.md) | Foundation | Clean starter, checks, CI, colours and fonts | none |
| [M1](m1-sign-in.md) | Sign-in | Both people can sign in, Convex accepts only them, live on Vercel | [sign-in.html](../mockups/sign-in.html) |
| [M2](m2-write-translate.md) | Write, translate, copy | Type, translate with either engine, compare, copy. Useful from here on | [write-translate.html](../mockups/write-translate.html) |
| [M3](m3-conversation.md) | Conversation | Send, and see it live on the other phone | [conversation.html](../mockups/conversation.html) |
| [M4](m4-voice.md) | Voice | Record and transcribe on the phone | [voice.html](../mockups/voice.html) |
| [M5](m5-names-settings.md) | Names and settings | Pet names both engines know, scores for the two translators | [names-settings.html](../mockups/names-settings.html) |
| [M6](m6-install-notify.md) | Install and notifications | Home-screen app with notifications on both phones | [install-notify.html](../mockups/install-notify.html) |

Ideas for afterwards are in [later.md](later.md). Don't build them now.

## How to work

- Read `CLAUDE.md`, this file, the milestone file, and the files the milestone names. Open its mockup file before writing any UI.
- Branch `m0-foundation`, `m1-sign-in` and so on, from `master`. Open one PR per milestone.
- When a library's real API differs from this plan, follow the library and note the difference in `progress.md`. Look up current docs for TanStack Start, Convex and Nitro. All three changed a lot in 2026.
- When a milestone needs something from Burak (a key, a phone test), finish everything else, then list it in the PR under "For Burak".
- PR description: what changed, how it was checked, a screenshot of every new screen beside its mockup, and "For Burak".

## The mockups are the design

They are not a suggestion. For each screen in the milestone, match layout, order, spacing, sizes, colours, wording and all states shown, including empty, loading and error. Reuse the token names and values from [design.md](design.md). If something in a mockup can't work, build the closest thing and say so in the PR.
