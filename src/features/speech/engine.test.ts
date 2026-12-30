import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { createEngine, joinWords, SAMPLE_RATE, startEngine } from "./engine";
import { readClip, readFiles } from "./real-engine";
import { readWav } from "./wav";

test("Turkish: the real engine writes down a clip, also if threads can't start", async () => {
	const engine = await startEngine(await readFiles("tr", true), 4, async () => {
		throw new Error("blocked");
	});
	expect(engine.threads).toBe(1);
	const listener = engine.listen("tr", ["Çukurova"]);
	listener.push(await readClip("tr"));
	const text = listener.finish().toLocaleLowerCase("tr");
	for (const word of ["festivaller", "çocuklu", "aileler", "kamp"]) {
		expect(text).toContain(word);
	}
}, 60_000);

test("a name from the list is written as in the list", async () => {
	const engine = await createEngine(await readFiles("de"));
	const wav = await readFile(new URL("./fixtures/name.wav", import.meta.url));
	const pcm = readWav(new Uint8Array(wav).buffer);
	const hear = (names: string[]) => {
		const listener = engine.listen("de", names);
		listener.push(pcm);
		return listener.finish();
	};
	expect(hear([])).not.toContain("Martellys");
	expect(hear(["mein Schatz", "Martellys"])).toContain("Martellys fünftes");
}, 60_000);

test("silence gives no text", async () => {
	const engine = await createEngine(await readFiles("de"));
	const listener = engine.listen("de");
	listener.push(new Float32Array(3 * SAMPLE_RATE));
	expect(listener.finish()).toBe("");
}, 60_000);

test("words are joined with spaces, except where the engine says so", () => {
	const words = [
		{ text: "Hallo" },
		{ text: ",", join: true },
		{ text: "du." },
		{ text: "\n\n", join: true },
		{ text: "Na?" },
	];
	expect(joinWords("", words)).toBe("Hallo, du.\n\nNa?");
	expect(joinWords("Hallo", [{ text: "du" }])).toBe("Hallo du");
});
