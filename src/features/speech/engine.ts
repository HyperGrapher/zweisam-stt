/**
 * TinyASR, compiled to WebAssembly. Runs in our worker, and in Node for the
 * tests. Only moves bytes and text, all the recognition is in the library.
 * `include/tinyasr.h` in its repository describes every function.
 */
import type { Lang } from "../../../convex/lib/person";

export const SAMPLE_RATE = 16_000;
/** 256 MB. Asking for more fails on old phones, and it needs about 100. */
const MAX_PAGES = 4096;
const STACK = 1 << 20;
/** Checks before sleeping, because the next step usually comes at once. */
export const SPIN = 2000;
/** How widely it searches. 1 is the fastest, but then names have no effect. */
const BEAM = 1;
const BEAM_WITH_NAMES = 4;
/**
 * How much the names count. On recorded sentences they never won with the
 * library's own weight, and with 10 it heard names that nobody said.
 */
const NAME_SCORE = 3;

type Fn = (...args: number[]) => number;
interface Exports {
	memory: WebAssembly.Memory;
	__tls_size: WebAssembly.Global;
	[name: `tinyasr_${string}`]: Fn;
}

/** What a second thread needs to help. */
export interface HelperSetup {
	module: WebAssembly.Module;
	memory: WebAssembly.Memory;
	control: Int32Array;
	top: number;
	tls: number;
}

/** Starts one helper per setup, and gives a function that ends them all. */
export type StartHelpers = (setups: HelperSetup[]) => Promise<() => void>;

export interface EngineFiles {
	wasm: BufferSource;
	model: Uint8Array;
	voice: Uint8Array;
	paragraphs: Uint8Array;
}

interface Word {
	text: string;
	/** Belongs to the word before, without a space. */
	join?: boolean;
}

/** Slots of the shared numbers: step, tasks, next task, finished helpers. */
export const STEP = 0;
export const COUNT = 1;
export const NEXT = 2;
export const FINISHED = 3;
export const TASK = 4;
export const CONTEXT = 5;

export const now = () => performance.now() / 1000;

export async function createEngine(
	files: EngineFiles,
	threads = 1,
	startHelpers?: StartHelpers,
) {
	const module = await WebAssembly.compile(files.wasm);
	const shared = WebAssembly.Module.imports(module).some(
		({ kind }) => kind === "memory",
	);
	const helpers = shared ? threads - 1 : 0;
	let memory: WebAssembly.Memory;
	let x: Exports;
	let endHelpers = () => {};

	if (shared) {
		memory = new WebAssembly.Memory({
			initial: 1024,
			maximum: MAX_PAGES,
			shared: true,
		});
		const control = new Int32Array(new SharedArrayBuffer(64));
		const parallelFor = (count: number, task: number, context: number) => {
			control[COUNT] = count;
			control[TASK] = task;
			control[CONTEXT] = context;
			Atomics.store(control, NEXT, 0);
			Atomics.store(control, FINISHED, 0);
			Atomics.add(control, STEP, 1);
			Atomics.notify(control, STEP);
			for (;;) {
				const i = Atomics.add(control, NEXT, 1);
				if (i >= count) break;
				x.tinyasr_web_task(task, context, i);
			}
			// Every helper reports once per step. `context` is gone after this.
			for (let k = 0; ; k++) {
				const finished = Atomics.load(control, FINISHED);
				if (finished >= helpers) return;
				if (k > SPIN) Atomics.wait(control, FINISHED, finished, 1);
			}
		};
		const instance = await WebAssembly.instantiate(module, {
			env: { memory, now, parallel_for: parallelFor },
		});
		x = instance.exports as unknown as Exports;
		if (helpers > 0) {
			if (!startHelpers) throw new Error("No way to start threads");
			endHelpers = await startHelpers(
				Array.from({ length: helpers }, () => ({
					module,
					memory,
					control,
					top: x.tinyasr_alloc(STACK) + STACK,
					tls: x.tinyasr_alloc(x.__tls_size.value),
				})),
			);
		}
	} else {
		const instance = await WebAssembly.instantiate(module, { env: { now } });
		x = instance.exports as unknown as Exports;
		memory = x.memory;
	}

	// Always a new view, because growing the memory detaches the old one.
	const bytes = () => new Uint8Array(memory.buffer);

	function read(pointer: number): string {
		const all = bytes();
		let end = pointer;
		while (all[end]) end++;
		// Copied, because text can't be decoded from shared memory.
		return new TextDecoder().decode(all.slice(pointer, end));
	}

	/** Lends some bytes to the library for one call. */
	function lend<T>(data: Uint8Array, use: (pointer: number) => T): T {
		const pointer = x.tinyasr_alloc(data.length);
		bytes().set(data, pointer);
		try {
			return use(pointer);
		} finally {
			x.tinyasr_dealloc(pointer, data.length);
		}
	}
	const lendText = <T>(text: string, use: (pointer: number) => T) =>
		lend(new TextEncoder().encode(`${text}\0`), use);

	/** Calls something that answers with 0 and a reason if it fails. */
	const check = (call: (error: number, length: number) => number) =>
		lend(new Uint8Array(512), (error) => {
			const result = call(error, 512);
			if (!result) throw new Error(read(error) || "TinyASR refused");
			return result;
		});

	const { model, voice, paragraphs } = files;
	const models = lend(model, (m) =>
		lend(voice, (v) =>
			check((error, length) =>
				x.tinyasr_load(m, model.length, v, voice.length, error, length),
			),
		),
	);
	lend(paragraphs, (p) =>
		check((error, length) =>
			x.tinyasr_set_para(models, p, paragraphs.length, error, length),
		),
	);
	if (helpers > 0) {
		x.tinyasr_set_parallel_for(
			models,
			x.tinyasr_web_parallel_for(),
			0,
			helpers + 1,
		);
	}

	return {
		threads: helpers + 1,
		memoryBytes: () => memory.buffer.byteLength,
		/** One recording, fed piece by piece. */
		listen(lang: Lang, names: readonly string[] = []) {
			const file = lendText(lang, (code) =>
				check((error, length) =>
					x.tinyasr_file_new(
						models,
						code,
						names.length > 0 ? BEAM_WITH_NAMES : BEAM,
						error,
						length,
					),
				),
			);
			if (names.length > 0) {
				lendText(names.join(", "), (title) =>
					x.tinyasr_file_set_context(file, title, 0, 0, NAME_SCORE),
				);
			}
			let text = "";
			const write = () => {
				for (;;) {
					const words = x.tinyasr_file_next(file);
					if (!words) return;
					text = joinWords(text, JSON.parse(read(words)));
				}
			};
			return {
				push(pcm: Float32Array) {
					const data = new Uint8Array(
						pcm.buffer,
						pcm.byteOffset,
						pcm.byteLength,
					);
					lend(data, (p) => x.tinyasr_file_push(file, p, pcm.length));
					write();
				},
				/** How many seconds are written so far. */
				position: () => x.tinyasr_file_position(file),
				finish() {
					x.tinyasr_file_finish(file);
					write();
					return text.trim();
				},
				free: () => {
					x.tinyasr_file_free(file);
				},
			};
		},
		end: () => endHelpers(),
	};
}

export type Engine = Awaited<ReturnType<typeof createEngine>>;

/** With helpers if they start, otherwise with one thread. */
export async function startEngine(
	files: EngineFiles,
	threads: number,
	startHelpers: StartHelpers,
): Promise<Engine> {
	if (threads > 1) {
		try {
			return await createEngine(files, threads, startHelpers);
		} catch {
			// Some browsers block workers or shared memory.
		}
	}
	return createEngine(files);
}

export function joinWords(before: string, words: readonly Word[]): string {
	let text = before;
	for (const word of words) {
		const space = text && !word.join && !text.endsWith("\n");
		text += space ? ` ${word.text}` : word.text;
	}
	return text;
}
