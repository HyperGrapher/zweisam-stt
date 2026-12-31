# Design

Burak asked on 31 December 2026 for a more appealing look, with free choice of colours. **This file describes that look and wins over the mockups.** The mockups still show what is on each screen and in which order: open `docs/mockups/index.html` to click through, or the file of your milestone. Each frame has a name such as `m2/preview`.

`docs/mockups/src/` holds the source. `node docs/mockups/src/build.mjs` rebuilds the HTML. Don't change mockups to fit the code.

## Ideas to keep

- **Colour says who speaks.** Burak is turquoise, Susi is indigo, in the web app. The Android app and the logo still use tulip red. Your own messages are a deep gradient with white text, the other person's are cards with a breath of their colour.
- **Your language is always the large text**, in every bubble. The other language is small underneath.
- **One dock.** Speaking, fixing, translating and sending all happen at the bottom of the conversation. No page changes in between.
- **One main button per state**, in the person's colour.

## Tokens

They are in `src/styles.css`, names follow shadcn/ui.

| Token | Light | Dark |
|---|---|---|
| `--background` | `#f3f3f7` | `#0c0f18` |
| `--foreground` | `#1b2032` | `#eef1f8` |
| `--card` | `#ffffff` | `#171c29` |
| `--muted`, `--secondary` | `#ebecf2` | `#232a3a` |
| `--muted-foreground` | `#555b70` | `#a6b0c6` |
| `--border`, `--input` | `#dfe1ea` | `#2b3346` |
| `--destructive` | `#a92318` | `#ff9c8f` |
| `--destructive-tint` | `#fdeeec` | `#3a1c19` |
| `--warn-tint`, `--warn-ink` | `#fdf3dc`, `#6b4a00` | `#352a10`, `#f5d58c` |
| turquoise (text), pale | `#196570`, `#dcecee` | `#6cc3cb`, `#14343b` |
| indigo (text), pale | `#474c8c`, `#e5e6f4` | `#adb3ea`, `#272b4a` |
| turquoise gradient | `#185d66` to `#114550` | `#175760` to `#103f4d` |
| indigo gradient | `#494e85` to `#31356a` | `#444881` to `#2e3160` |

`--primary`, `--ring`, `--primary-tint`, `--ring-soft` and `--mine` take the person's own colour, `--partner`, `--theirs` and `--theirs-field` the other's. Set them with `data-person="burak"` or `"susi"` on `<html>`. Before sign-in, a Turkish browser gets turquoise and any other browser gets indigo. Light or dark is chosen in the settings: dark (the default), light or automatic (the phone's setting). It is kept on the device, and `<html data-theme>` carries it. White on a gradient has to keep a contrast of 7, also at its lightest corner, so that small times and check marks stay readable. The voice orb reads `--primary` and `--partner`, so both stay hex colours.

## Surfaces

No bare `dvh` for something that has to fill the screen: an older browser drops it. Use `inset-0`, or `min-h-screen` with `min-h-dvh` behind `supports-`.

**Starting up.** The installed app starts dark: the manifest's colour and the icons' background are the dark page's. Android takes one colour from the manifest and can't follow a theme. An iPhone takes a picture from `public/splash` by screen size and by the phone's light or dark setting, see `features/phone/splash.ts`.

No `color-mix()`. Burak's phone has a browser without it, and the build's fallback is the colour at full strength, which made the other one's bubbles unreadable. Write the mixed colour out, as `--turquoise-card` and its neighbours do. The development server doesn't add the fallback, so only a built page shows such a mistake.

- **Wallpaper** (`.wallpaper`): soft light in both colours, and small drawings from `public/wallpaper.svg`. It stands still behind the list, so scrolling costs nothing extra.
- **Bubbles:** 20 px corners, 7 px where they touch the next one in a row. The last one in a row has a tail (`.tail`). 3 px between bubbles of a row, more between speakers. The other language sits in its own field.
- **Pictures:** only the other one's, beside their last bubble and in the header. Your own is in the settings.
- **Header and panels:** cards with a soft shadow (`--shadow-soft`, `--shadow-float`), no hard lines. At rest the field and the microphone float on the wallpaper.
- **Buttons:** pills. The main one has your gradient.

- **Logo:** `src/components/logo.tsx`. The mockups still show an older drawing.
- **Font:** Figtree, from the package `@fontsource-variable/figtree`, including `latin-ext` for Turkish letters. Remove the Google Fonts import.
- **Sizes:** body 16, message 16.5, translation in the preview 19, page title 18, sign-in title 28. Nothing under 13. Text fields at least 16, or iPhones zoom in.
- **Corners:** buttons are pills, fields 16, cards 22, bubbles 20, dock and sheets 28.
- **Touch:** at least 44 px high. Main buttons 48, microphone 56.

## Components

| In the mockup | shadcn/ui |
|---|---|
| `.more` | Button, link style, with `aria-expanded` |
| `.btn` primary, outline, ghost, icon | Button, with these variants |
| `.field` | Input and Textarea |
| `.seg` (Gemma, DeepL) | ToggleGroup, single |
| `.sheet` | Drawer on phones, Dialog on desktop |
| `.menu` | DropdownMenu |
| `.toast` | Sonner |
| `.sk` | Skeleton |
| `.switch`, `.bar` | Switch, Progress |
| `.note` | Alert |
| `.msg`, `.dock`, `.wave` | our own, in `features/` |

## Phones

- Smallest width is 360 px. Nothing scrolls sideways.
- Use `100dvh` and `env(safe-area-inset-*)`, with `viewport-fit=cover`. The dock sits above the keyboard and above the iPhone's home bar.
- In long messages only the other language starts short, see [M3](m3-conversation.md). The full-height editor and its keyboard rules are in [architecture.md](architecture.md#full-height-editor).
- The message list keeps its place when older messages load, and jumps to the newest one after sending.
- From 1024 px the side menu appears and the dock floats, 720 px wide.
- Motion: the dock rises in 200 ms. No effects while recording or transcribing, because the old phone needs its strength for the speech. Respect `prefers-reduced-motion`.

## Accessibility

Every icon button has a name. Bubbles and previews carry the right `lang`. Announce "copied", "sent" and errors in a live region. Everything works with a keyboard, and focus moves into the dock when its state changes.
