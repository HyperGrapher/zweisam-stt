# Speech with TinyASR

[TinyASR](https://github.com/dkaraush/tinyasr) runs in the browser as WebAssembly. Apache 2.0 since commit `ded454f` (29 December 2026). Use commit `c2e03f26442ab2e4b9e14c3919a85eede2f86d84`, or a newer one on purpose. There is no npm package.

## Files

Copy these into `public/asr/c2e03f2/`, with the same names, plus `LICENSE`. Write a script `scripts/fetch-asr.mjs` that downloads them from GitHub at that commit and checks size and SHA-256. Commit the files: the biggest is 32 MB and a build then depends on nobody.

| File in the TinyASR repository | Bytes | SHA-256 |
|---|---|---|
| `models/tr-az.tzf.gz` | 31,313,514 | `84120b4649fa4d0d44888ef149d03cac9e4cdfd895d3dd17739f07cc63c85f67` |
| `models/fr-de.tzf.gz` | 32,274,593 | `bad824503ae2250abab9004e36e863746e540209e01200a2294314e185a6b226` |
| `models/silero_vad.onnx.gz` | 1,936,861 | `4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13` |
| `models/tinypar.tpar.gz` | 714,848 | `e8b35212b43fd673de7fd86ced813fe44a2b126132a52b1c394d227e04917f4c` |
| `web/tinyasr.wasm` | 885,977 | `feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7` |
| `web/tinyasr-relaxed.wasm` | 881,201 | `02f5b68c069a71596817992adfdfeb1657e979b39fdb9463c48ecbef7acf1e1d` |
| `web/tinyasr-mt.wasm` | 940,066 | `80207fee72bef4b7302531f47707c33529e33c2d49f2e6cb9b9f227e8c91676e` |
| `web/tinyasr-mt-relaxed.wasm` | 935,138 | `a129bb4e1eb5beabd3bdf544fc0491c7d3231d2f01aad5d1273eeb960dc4923f` |

Burak's phone loads only `tr-az` with language `tr`. Susi's loads only `fr-de` with language `de`. Leave out the language detector.

`include/tinyasr.h` describes every function. `web/index.html` is a complete working example. Take from it the threads, the helper worker, the microphone worklet and the memory handling, and rewrite them in TypeScript.

## Pieces

**`model-store.ts`** downloads the files with progress, keeps them in Cache Storage under `zweisam-asr-c2e03f2` and deletes older versions. Some servers unpack `.gz` on the way, so check for the bytes `1f 8b` before using `DecompressionStream`. Ask for `navigator.storage.persist()`. Cache headers for `/asr/**`: one year, immutable.

**`asr.worker.ts`** loads the engine once and keeps it.

```ts
type ToWorker =
  | { type: "load"; files: AsrFiles; threads: number }
  | { type: "start"; id: number; lang: "tr" | "de"; names: string[] }
  | { type: "audio"; id: number; pcm: Float32Array } // 16 kHz mono, about one second
  | { type: "finish"; id: number }
  | { type: "cancel"; id: number };
type FromWorker =
  | { type: "ready"; build: string; threads: number; ms: number }
  | { type: "progress"; id: number; writtenMs: number; audioMs: number }
  | { type: "result"; id: number; text: string; ms: number; audioMs: number }
  | { type: "failed"; id?: number; reason: "load" | "memory" | "engine" };
```

- Choose the build: relaxed if `WebAssembly.validate` accepts it, otherwise the plain one. Threaded only when `crossOriginIsolated` is true. If threads fail to start within 10 seconds, go on with one.
- Use the recorded-file functions: `tinyasr_file_new`, `_set_context`, `_push`, `_next` until it returns null, `_finish`, `_next` again, `_free`. Beam width 1. Don't use the live session, which is three to five times slower.
- **Work while the person speaks.** Send one second of sound at a time to the worker during the recording and call `_push` and `_next` right away. The engine writes in blocks of about 20 seconds, so after a 3-minute recording only the last block is left instead of all three minutes. Don't show this text while recording.
- If the phone is slower than speech, the rest waits in a queue. Show how much is written, as in `m4/transcribing-long`.
- Join the words with a space unless `join` is true.
- Give `_set_context` (weight 3, with `beam` 4, see `progress.md`) the names and pet names from the phrase list in the person's own language, as the title argument.

**`recorder.ts`** opens the microphone when the person taps, records at the device's own rate, turns it into 16 kHz mono in an AudioWorklet and reports the loudness for the bars. Create or resume the `AudioContext` inside the tap, or iPhones stay silent. Ask for sound without echo cancellation, noise suppression and automatic gain, as the example does. Stop the tracks as soon as recording ends, so the phone's microphone sign goes off. Longest recording: 5 minutes (`MAX_RECORDING`). Show the time left for the last 30 seconds, then stop and keep everything. Keep the screen on with a wake lock while recording, because a phone that locks itself ends the recording.

Keep the sound in memory until the text is there, so a crash of the worker can be answered with one new try. Five minutes are about 19 MB. Then let it go.

**`speed-test.ts`** transcribes a short clip with 1, 2 and 4 threads, keeps the fastest number in `localStorage` and returns the time for 10 seconds of speech. The S7 Edge has four fast and four slow cores, and mixing them can be slower. Record the clip yourself or use a text-to-speech voice you may ship.

## Two headers for threads

Threads need these on every page and on the worker files, set with `routeRules` in the `nitro()` options of `vite.config.ts`:

```
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

Set them already in M0. From then on, fonts, images and scripts from other sites are blocked unless those sites allow it, so everything comes from our own site. Check that `crossOriginIsolated` is `true` in the browser, in development and on Vercel.

## What to expect

- Measured on a 2.1 GHz server, not on a phone: 6 times faster than speech with one thread, 11 to 13 times with four. About 90 MB of memory.
- A 5-minute recording on the same server: 58 seconds for Turkish and 63 for German on one thread, when done afterwards in one go. Memory stayed under 95 MB from start to end.
- On the S7 Edge this is unknown. If it is only twice as fast as speech, three minutes done afterwards would mean a wait of a minute and a half. Working while the person speaks brings that down to the last block.
- Burak tried TinyASR's demo page: a bit slow, but it works.
- The makers report about 7.5% wrong words for Turkish and 7.7% for German on read-aloud sentences. Everyday talk will be worse, which is why editing comes before translating.

If Burak's phone turns out too slow in daily use, see [later.md](later.md) for the two ways out.
