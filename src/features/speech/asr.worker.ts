/// <reference lib="webworker" />
import {
	type Engine,
	type HelperSetup,
	SAMPLE_RATE,
	startEngine,
} from "./engine";
import type { FromWorker, ToWorker } from "./protocol";

/** Loads the engine once, keeps it and writes down one recording at a time. */

declare const self: DedicatedWorkerGlobalScope;
const PATIENCE = 10_000;
const tell = (message: FromWorker) => self.postMessage(message);

let engine: Engine | undefined;
let current:
	| {
			id: number;
			listener: ReturnType<Engine["listen"]>;
			samples: number;
			ms: number;
	  }
	| undefined;

type Work = Exclude<ToWorker, { type: "load" | "cancel" }>;
let queue: Work[] = [];
let working = false;

self.onmessage = ({ data }: MessageEvent<ToWorker>) => {
	if (data.type === "load") void load(data);
	else if (data.type === "cancel") cancel(data.id);
	else {
		queue.push(data);
		void work();
	}
};

async function load({
	files,
	threads,
}: Extract<ToWorker, { type: "load" }>): Promise<void> {
	const start = performance.now();
	try {
		const wanted = self.crossOriginIsolated ? threads : 1;
		engine = await startEngine(files, wanted, startHelpers);
		tell({
			type: "ready",
			threads: engine.threads,
			ms: performance.now() - start,
		});
		void work();
	} catch {
		tell({ type: "failed", reason: "load" });
	}
}

/** What arrives while the engine loads or works waits here. */
async function work() {
	if (working || !engine) return;
	working = true;
	for (let next = queue.shift(); next; next = queue.shift()) {
		try {
			handle(engine, next);
		} catch {
			drop();
			tell({ type: "failed", id: next.id, reason: "engine" });
		}
		// Lets a "cancel" in between two pieces.
		await new Promise((resolve) => setTimeout(resolve));
	}
	working = false;
}

function handle(engine: Engine, message: Work) {
	const start = performance.now();
	if (message.type === "start") {
		drop();
		const listener = engine.listen(message.lang, message.names);
		current = { id: message.id, listener, samples: 0, ms: 0 };
		return;
	}
	if (current?.id !== message.id) return;
	const { id, listener } = current;
	const audioMs = () => ((current?.samples ?? 0) / SAMPLE_RATE) * 1000;
	if (message.type === "audio") {
		listener.push(message.pcm);
		current.samples += message.pcm.length;
		current.ms += performance.now() - start;
		tell({
			type: "progress",
			id,
			writtenMs: listener.position() * 1000,
			audioMs: audioMs(),
		});
	} else {
		const text = listener.finish();
		const ms = current.ms + performance.now() - start;
		tell({ type: "result", id, text, ms, audioMs: audioMs() });
		drop();
	}
}

function cancel(id: number) {
	queue = queue.filter((message) => message.id !== id);
	if (current?.id === id) drop();
}

function drop() {
	current?.listener.free();
	current = undefined;
}

/** One more worker per thread, on the same memory. */
async function startHelpers(setups: HelperSetup[]) {
	const helpers: Worker[] = [];
	const end = () => {
		for (const helper of helpers) helper.terminate();
	};
	let timer: ReturnType<typeof setTimeout> | undefined;
	try {
		await Promise.race([
			Promise.all(
				setups.map(
					(setup) =>
						new Promise<void>((resolve, reject) => {
							const helper = new Worker(
								new URL("./helper.worker.ts", import.meta.url),
								{ type: "module" },
							);
							helpers.push(helper);
							helper.onmessage = () => resolve();
							const fail = (event: Event) => {
								event.preventDefault();
								reject(new Error("A thread did not start"));
							};
							helper.addEventListener("error", fail);
							helper.addEventListener("messageerror", fail);
							helper.postMessage(setup);
						}),
				),
			),
			new Promise((_, reject) => {
				timer = setTimeout(
					reject,
					PATIENCE,
					new Error("Threads took too long"),
				);
			}),
		]);
		return end;
	} catch (error) {
		end();
		throw error;
	} finally {
		clearTimeout(timer);
	}
}
