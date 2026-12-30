import { expect, test } from "vitest";
import { createEngine } from "./engine";
import { readClip, readFiles, repeat, secondOf } from "./real-engine";

// 5 minutes, as in the plan, take too long for every run:
// LONG_SPEECH=1 pnpm vitest run engine-long
const seconds = process.env.LONG_SPEECH ? 300 : 45;

test(`${seconds} seconds in small pieces give the same text as in one go`, async () => {
	const engine = await createEngine(await readFiles("tr"));
	const pcm = repeat(await readClip("tr"), seconds);
	const pieces = engine.listen("tr");
	for (let i = 0; i < seconds; i++) pieces.push(secondOf(pcm, i));
	// Most of it is written before the recording ends.
	expect(pieces.position()).toBeGreaterThan(seconds - 30);
	const text = pieces.finish();
	pieces.free();
	expect(text.match(/festival/gi)?.length).toBeGreaterThan(seconds / 9);

	const whole = engine.listen("tr");
	whole.push(pcm);
	expect(whole.finish()).toBe(text);
	whole.free();
	expect(engine.memoryBytes()).toBeLessThan(150_000_000);
}, 300_000);
