import type { Lang } from "../../../convex/lib/person";
import { SAMPLE_RATE } from "./engine";
import { loadFiles } from "./model-store";
import type { FromWorker, ToWorker } from "./protocol";
import {
	fastest,
	guessThreads,
	readSpeed,
	type Speed,
	saveSpeed,
	threadsToTry,
} from "./speed";
import { readWav } from "./wav";

/**
 * Longer than the slowest single step on an old phone. A slow engine still
 * reports each second of sound, only a stuck one says nothing for this long.
 */
export const SILENCE = 30_000;

export interface Progress {
	writtenMs: number;
	audioMs: number;
}

interface Job {
	id: number;
	names: readonly string[];
	/** Kept until the text is there, so a crash can be answered with a new try. */
	sound: Float32Array[];
	finished: boolean;
	retried: boolean;
	onProgress: (progress: Progress) => void;
	resolve: (result: { text: string; ms: number }) => void;
	reject: (error: Error) => void;
}

/** Owns the worker: starts it, feeds it and replaces it after a crash. */
export function createTranscriber(lang: Lang) {
	let worker: Worker | undefined;
	let ready: Promise<number> | undefined;
	let job: Job | undefined;
	/** The speed test that is running. Gone as soon as somebody speaks. */
	let test: object | undefined;
	let lastId = 0;
	/** Pieces the worker has not answered yet. */
	let owed = 0;
	let watch: ReturnType<typeof setTimeout> | undefined;
	let stuck = () => {};

	const rest = () => {
		clearTimeout(watch);
		watch = undefined;
	};
	const wait = () => {
		rest();
		if (owed > 0 && job) watch = setTimeout(() => stuck(), SILENCE);
	};
	const send = (message: ToWorker, transfer: Transferable[] = []) => {
		worker?.postMessage(message, transfer);
		if (message.type === "audio" || message.type === "finish") {
			owed++;
			if (watch === undefined) wait();
		}
	};

	function stop() {
		rest();
		owed = 0;
		worker?.terminate();
		worker = undefined;
		ready = undefined;
	}

	function start(threads: number): Promise<number> {
		stop();
		const mine = new Worker(new URL("./asr.worker.ts", import.meta.url), {
			type: "module",
		});
		worker = mine;
		ready = new Promise<number>((resolve, reject) => {
			const crash = () => {
				if (worker !== mine) return;
				reject(new Error("The speech engine stopped"));
				stop();
				retry();
			};
			stuck = crash;
			mine.onerror = (event) => {
				event.preventDefault();
				crash();
			};
			mine.onmessage = ({ data }: MessageEvent<FromWorker>) => {
				if (data.type === "ready") resolve(data.threads);
				else if (data.type === "failed") crash();
				else if (job?.id !== data.id) return;
				else if (data.type === "progress") {
					owed = Math.max(0, owed - 1);
					wait();
					job.onProgress(data);
				} else {
					const { resolve } = job;
					job = undefined;
					owed = 0;
					rest();
					resolve(data);
				}
			};
			loadFiles(lang).then((files) => {
				if (worker !== mine) return;
				mine.postMessage({ type: "load", files, threads } satisfies ToWorker, [
					files.model.buffer as ArrayBuffer,
					files.voice.buffer as ArrayBuffer,
					files.paragraphs.buffer as ArrayBuffer,
				]);
			}, crash);
		});
		ready.catch(() => {}); // whoever waits for it hears about it
		return ready;
	}

	/** Once more from the start, with one thread, then we give up. */
	function retry() {
		if (!job) return;
		if (job.retried) {
			const { reject } = job;
			job = undefined;
			reject(new Error("The speech engine failed twice"));
			return;
		}
		job.retried = true;
		void start(1);
		const { id, names, sound, finished } = job;
		send({ type: "start", id, lang, names });
		for (const pcm of sound) send({ type: "audio", id, pcm });
		if (finished) send({ type: "finish", id });
	}

	/** Loads the engine, if it isn't there yet. */
	const prepare = () => ready ?? start(readSpeed()?.threads ?? guessThreads());

	function begin(names: readonly string[], onProgress: Job["onProgress"]) {
		const id = ++lastId;
		let resolve!: Job["resolve"];
		let reject!: Job["reject"];
		const result = new Promise<{ text: string; ms: number }>((yes, no) => {
			resolve = yes;
			reject = no;
		});
		result.catch(() => {});
		const mine: Job = {
			id,
			names,
			sound: [],
			finished: false,
			retried: false,
			onProgress,
			resolve,
			reject,
		};
		job = mine;
		owed = 0;
		rest();
		send({ type: "start", id, lang, names });
		return {
			push(pcm: Float32Array) {
				mine.sound.push(pcm);
				if (job === mine) send({ type: "audio", id, pcm });
			},
			finish() {
				mine.finished = true;
				if (job === mine) send({ type: "finish", id });
				return result;
			},
			cancel() {
				if (job === mine) {
					job = undefined;
					owed = 0;
					rest();
				}
				send({ type: "cancel", id });
			},
		};
	}

	return {
		prepare,
		/** One recording. Send about one second of sound at a time. */
		listen(names: readonly string[], onProgress: Job["onProgress"]) {
			if (test) {
				// The person comes first, the test can wait for another day.
				test = undefined;
				job = undefined;
				stop();
			}
			void prepare();
			return begin(names, onProgress);
		},
		/** Finds the best number of threads. Null if somebody started to speak. */
		async testSpeed(): Promise<Speed | null> {
			if (job || test) return null;
			const mine = {};
			test = mine;
			const tried: Speed[] = [];
			try {
				const response = await fetch(`/asr/clips/${lang}.wav`);
				const clip = readWav(await response.arrayBuffer());
				const seconds = clip.length / SAMPLE_RATE;
				for (const wanted of threadsToTry()) {
					if (test !== mine) return null;
					const threads = await start(wanted);
					let ms = 0;
					// The first time is slower, because the browser still compiles.
					for (let round = 0; round < 2; round++) {
						if (test !== mine) return null;
						const run = begin([], () => {});
						run.push(clip);
						// Never answers if somebody starts to speak now, that's fine.
						ms = (await run.finish()).ms;
					}
					tried.push({ threads, ms: (ms * 10) / seconds });
				}
			} catch {
				// Whatever was measured so far still counts.
			}
			if (test !== mine) return null;
			test = undefined;
			if (tried.length === 0) return null;
			const best = fastest(tried);
			saveSpeed(best);
			// The last one is still loaded.
			if (best !== tried.at(-1)) void start(best.threads);
			return best;
		},
		end: stop,
	};
}

export type Transcriber = ReturnType<typeof createTranscriber>;
