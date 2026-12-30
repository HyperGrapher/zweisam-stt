# M5 Names and settings

**Goal:** the app knows your names for each other, and shows which translator does better.

**Match:** [names-settings.html](../mockups/names-settings.html): `m5/settings`, `names`, `names-add`, `names-empty`, and the desktop frame

## Do

- `convex/phrases.ts`, the page `/names` with add, edit and delete. Deleting offers undo.
- Use the list in both places: the names in the person's language go to TinyASR, the pairs go to Gemma. Give DeepL only the pairs that appear in the text, inside `context`.
- `/settings`: default engine, scores per engine from the ratings, DeepL characters used, speed test, sign out. The header button now opens it.
- For the DeepL number, read `/v2/usage` at most once an hour and keep the result.
- Leave out the notification switch until M6.

## Done when

- A new pet name changes the next Gemma translation and is recognised in speech. Show one example of each in the PR.
- Only the receiver's ratings count, and changing one updates both phones.
- All states match in both languages.

## For Burak

Add your pet names together with Susi.
