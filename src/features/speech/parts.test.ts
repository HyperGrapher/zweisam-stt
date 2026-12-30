import { gzipSync } from "node:zlib";
import { expect, test, vi } from "vitest";
import { copy } from "#/lib/copy";
import { unpack } from "./model-store";
import { loudness } from "./recorder";
import { fastest, guessThreads } from "./speed";

vi.mock("./microphone.worklet.js?url&no-inline", () => ({ default: "" }));

/** Runs the real worklet with a microphone of the given rate. */
async function hear(rate: number, sound: Float32Array) {
	let Microphone: new () => {
		process(inputs: Float32Array[][]): boolean;
	} = class {
		process = () => true;
	};
	const pieces: Float32Array[] = [];
	vi.stubGlobal("sampleRate", rate);
	vi.stubGlobal(
		"AudioWorkletProcessor",
		class {
			port = { postMessage: (piece: Float32Array) => pieces.push(piece) };
		},
	);
	vi.stubGlobal("registerProcessor", (_: string, made: typeof Microphone) => {
		Microphone = made;
	});
	vi.resetModules();
	await import("./microphone.worklet.js");
	const microphone = new Microphone();
	for (let at = 0; at + 128 <= sound.length; at += 128) {
		microphone.process([[sound.slice(at, at + 128)]]);
	}
	vi.unstubAllGlobals();
	return Float32Array.from(pieces.flatMap((piece) => [...piece]));
}

test.each([
	48_000, 44_100, 16_000,
])("a tone at %i Hz stays the same tone at 16 kHz", async (rate) => {
	const tone = (hz: number, length: number) =>
		Float32Array.from({ length }, (_, i) =>
			Math.sin((2 * Math.PI * 440 * i) / hz),
		);
	const heard = await hear(rate, tone(rate, rate));
	// One second in, one second out, except for the last piece.
	expect(heard.length).toBeGreaterThan(16_000 - 700);
	expect(heard.length).toBeLessThanOrEqual(16_000);
	const right = tone(16_000, heard.length);
	const worst = Math.max(
		...heard.map((value, i) => Math.abs(value - right[i])),
	);
	expect(worst).toBeLessThan(0.05);
});

test("a file is unpacked, unless the server did it already", async () => {
	const plain = new TextEncoder().encode("Merhaba");
	const packed = new Uint8Array(gzipSync(plain));
	expect(await unpack(packed.buffer)).toEqual(plain);
	expect(await unpack(plain.buffer)).toEqual(plain);
});

test("the bars go from silence to loud speech", () => {
	const level = (value: number) => loudness(new Float32Array(640).fill(value));
	expect(level(0)).toBe(0);
	expect(level(0.02)).toBeGreaterThan(0.3);
	expect(level(0.5)).toBe(1);
});

test("the number of threads", () => {
	expect([1, 2, 6, 8, 16].map(guessThreads)).toEqual([1, 1, 3, 4, 4]);
	expect(
		fastest([
			{ threads: 1, ms: 5000 },
			{ threads: 2, ms: 3000 },
			{ threads: 4, ms: 3500 },
		]).threads,
	).toBe(2);
});

test("Turkish endings of the time", () => {
	const { written } = copy.tr;
	expect(written("2:40", "3:10")).toBe("3:10 sürenin 2:40'ı yazıldı");
	expect(written("0:20", "0:50")).toBe("0:50 sürenin 0:20'si yazıldı");
	expect(written("1:36", "2:00")).toBe("2:00 sürenin 1:36'sı yazıldı");
	expect(written("3:00", "3:10")).toBe("3:10 sürenin 3:00'ı yazıldı");
	const { quota } = copy.tr;
	expect(quota(12_480, 1_000_000)).toBe(
		"DeepL hakkı: 1.000.000 karakterin 12.480'i kullanıldı",
	);
	expect(quota(500, 1000)).toContain("500'ü");
	expect(quota(20_000, 1000)).toContain("20.000'i");
	expect(quota(70, 1000)).toContain("70'i");
});
