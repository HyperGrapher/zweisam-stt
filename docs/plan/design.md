# Design

The mockups are the reference: open `docs/mockups/index.html` to click through, or the file of your milestone to see its screens. Each frame has a name such as `m2/preview`. Use those names in PRs.

`docs/mockups/src/` holds the source. `node docs/mockups/src/build.mjs` rebuilds the HTML. Don't change mockups to fit the code.

## Ideas to keep

- **Colour says who speaks.** Burak is turquoise, Susi is tulip red, on both phones. Your own messages are solid, the other person's are pale.
- **Your language is always the large text**, in every bubble. The other language is small underneath.
- **One dock.** Speaking, fixing, translating and sending all happen at the bottom of the conversation. No page changes in between.
- **One main button per state**, in the person's colour.

## Tokens

Put these into `src/styles.css` in place of the starter's colours. Names follow shadcn/ui.

| Token | Light | Dark |
|---|---|---|
| `--background` | `#fbfcfd` | `#0f151b` |
| `--foreground` | `#17202b` | `#edf2f6` |
| `--card`, `--popover` | `#ffffff` | `#182029` |
| `--muted`, `--secondary` | `#eef2f5` | `#1f2933` |
| `--muted-foreground` | `#54606d` | `#a5b2be` |
| `--border`, `--input` | `#dbe2e8` | `#2c3844` |
| `--destructive` | `#a92318` | `#ff9c8f` |
| `--destructive-tint` | `#fdeeec` | `#3a1c19` |
| `--warn-tint`, `--warn-ink` | `#fdf3dc`, `#6b4a00` | `#352a10`, `#f5d58c` |
| turquoise, pale | `#0b6e79`, `#dcf0f1` | `#5cc4ce`, `#143a40` |
| tulip, pale | `#bf3c2c`, `#fbe7e3` | `#ff8f7d`, `#4a231d` |
| `--primary-foreground` | `#ffffff` | `#0f151b` |

`--primary`, `--ring` and `--primary-tint` take the person's own colour, `--partner-tint` the other's pale one. Set them with `data-person="burak"` or `"susi"` on `<html>`. Before sign-in, a Turkish browser gets turquoise and any other browser gets tulip red. Dark follows the phone's setting.

- **Logo:** `src/components/logo.tsx`. The mockups still show an older drawing.
- **Font:** Figtree, from the package `@fontsource-variable/figtree`, including `latin-ext` for Turkish letters. Remove the Google Fonts import.
- **Sizes:** body 16, message 16.5, translation in the preview 19, page title 18, sign-in title 28. Nothing under 13. Text fields at least 16, or iPhones zoom in.
- **Corners:** buttons 14, fields and cards 16, bubbles 18 with one 5 px corner towards the speaker, dock and sheets 22.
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
