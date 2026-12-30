/// <reference lib="webworker" />
import {
	CONTEXT,
	COUNT,
	FINISHED,
	type HelperSetup,
	NEXT,
	now,
	SPIN,
	STEP,
	TASK,
} from "./engine";

/**
 * One helping thread: the same program on the same memory, with its own stack.
 * Does its share of every step, see `parallelFor` in `engine.ts`.
 */
declare const self: DedicatedWorkerGlobalScope;

self.onmessage = async ({ data }: MessageEvent<HelperSetup>) => {
	const { module, memory, control, top, tls } = data;
	const instance = await WebAssembly.instantiate(module, {
		env: {
			memory,
			now,
			parallel_for: () => {
				throw new Error("A step inside a step");
			},
		},
	});
	const x = instance.exports as unknown as {
		__stack_pointer: WebAssembly.Global;
		__wasm_init_tls(at: number): void;
		tinyasr_web_task(task: number, context: number, i: number): void;
	};
	x.__stack_pointer.value = top;
	x.__wasm_init_tls(tls);
	self.postMessage("up");

	let seen = 0;
	for (;;) {
		for (let k = 0; Atomics.load(control, STEP) === seen; k++) {
			if (k > SPIN) Atomics.wait(control, STEP, seen);
		}
		seen = Atomics.load(control, STEP);
		const count = control[COUNT];
		const task = control[TASK];
		const context = control[CONTEXT];
		for (;;) {
			const i = Atomics.add(control, NEXT, 1);
			if (i >= count) break;
			x.tinyasr_web_task(task, context, i);
		}
		Atomics.add(control, FINISHED, 1);
		Atomics.notify(control, FINISHED);
	}
};
