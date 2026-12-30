import { expect, test } from "vitest";
import { createEngine } from "./engine";
import { readClip, readFiles } from "./real-engine";

test("German: 20 recordings in a row give the same text and need no more memory", async () => {
	const engine = await createEngine(await readFiles("de"));
	const pcm = await readClip("de");
	const hear = () => {
		const listener = engine.listen("de", ["Susi"]);
		listener.push(pcm);
		const text = listener.finish();
		listener.free();
		return text;
	};
	const text = hear();
	for (const word of ["festivals", "familien", "kleinen", "kindern"]) {
		expect(text.toLowerCase()).toContain(word);
	}
	const memory = engine.memoryBytes();
	for (let i = 1; i < 20; i++) expect(hear()).toBe(text);
	expect(engine.memoryBytes()).toBe(memory);
}, 120_000);
