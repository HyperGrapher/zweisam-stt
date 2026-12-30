# M4 Voice

**Goal:** tap, speak, tap, and the text is there to fix and translate.

**Read:** [speech.md](speech.md)

**Match:** [voice.html](../mockups/voice.html): `m4/model-download`, `recording`, `transcribing`, `transcribing-long`, `edit-heard`, `nothing-heard`, `mic-blocked`. The microphone button is in `m2/empty` and `m3/chat`

## Do

- `scripts/fetch-asr.mjs`, the files in `public/asr/`, the cache headers.
- Model store, worker, recorder and speed test.
- Connect them to the dock. After recording, the text opens in the edit state, never straight in the translation.
- Transcribe while the person speaks, as described in `speech.md`. A long recording then needs little waiting at the end.
- A transcript over 6 lines opens in the full-height editor. There, the microphone button adds more speech at the cursor instead of replacing the text.
- Load the engine after the first screen is ready, not before. Start the model download only when the person taps the microphone for the first time.
- If the app goes into the background while recording, stop and keep what was said.
- Text from speech is sent with `input: "voice"`.

## Done when

- An automated test runs the real engine in Node on one short Turkish and one short German clip and finds the expected words.
- On a second visit nothing is downloaded again.
- With threads blocked, it still works with one.
- A test feeds 5 minutes of sound (the clips repeated) in one-second pieces and gets the same text as in one go. Memory stays under 150 MB.
- Working while recording drops no sound. Check it on the S7 Edge.
- Memory stays steady over 20 recordings in a row.
- All states match in both languages.

## For Burak

On the S7 Edge, record 10 seconds and note the wait. Then record 3 minutes and note the wait again. Do the same with Susi's iPhone. Put both into the PR. If yours stays above about 8 seconds for the short one, stop here and choose one of the ways out in [later.md](later.md).
