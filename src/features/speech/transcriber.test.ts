import { afterEach, beforeEach, expect, test, vi } from "vitest";
import type { FromWorker, ToWorker } from "./protocol";
import { createTranscriber, SILENCE } from "./transcriber";

vi.mock("./model-store", () => ({
	loadFiles: () => new Promise(() => {}),
}));

let workers: Fake[] = [];
class Fake {
	got: ToWorker[] = [];
	ended = false;
	onmessage?: (event: { data: FromWorker }) => void;
	onerror?: unknown;
	constructor() {
		workers.push(this);
	}
	postMessage(message: ToWorker) {
		this.got.push(message);
	}
	terminate() {
		this.ended = true;
	}
}

beforeEach(() => {
	workers = [];
	vi.useFakeTimers();
	vi.stubGlobal("Worker", Fake);
	vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {} });
});
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllGlobals();
});

const sound = () => new Float32Array(16_000);

test("a stuck engine is replaced, a slow one is not", async () => {
	const run = createTranscriber("tr").listen([], () => {});
	for (let i = 0; i < 3; i++) run.push(sound());
	const result = run.finish();
	// Slow, but it keeps reporting.
	for (let i = 0; i < 3; i++) {
		await vi.advanceTimersByTimeAsync(SILENCE - 1);
		workers[0].onmessage?.({
			data: { type: "progress", id: 1, writtenMs: 0, audioMs: 0 },
		});
	}
	expect(workers).toHaveLength(1);

	await vi.advanceTimersByTimeAsync(SILENCE);
	expect(workers).toHaveLength(2);
	expect(workers[0].ended).toBe(true);
	// The kept sound goes to the new one.
	expect(workers[1].got.map(({ type }) => type)).toEqual([
		"start",
		"audio",
		"audio",
		"audio",
		"finish",
	]);
	workers[1].onmessage?.({
		data: { type: "result", id: 1, text: "Merhaba", ms: 1, audioMs: 3000 },
	});
	expect(await result).toMatchObject({ text: "Merhaba" });
	await vi.advanceTimersByTimeAsync(SILENCE * 2);
	expect(workers).toHaveLength(2);
});
