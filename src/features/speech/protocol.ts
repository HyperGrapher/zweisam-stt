import type { Lang } from "../../../convex/lib/person";
import type { EngineFiles } from "./engine";

export type ToWorker =
	| { type: "load"; files: EngineFiles; threads: number }
	| { type: "start"; id: number; lang: Lang; names: readonly string[] }
	/** 16 kHz mono, about one second. */
	| { type: "audio"; id: number; pcm: Float32Array }
	| { type: "finish"; id: number }
	| { type: "cancel"; id: number };

export type FromWorker =
	| { type: "ready"; threads: number; ms: number }
	| { type: "progress"; id: number; writtenMs: number; audioMs: number }
	/** `ms` is how long the engine worked, without waiting for sound. */
	| { type: "result"; id: number; text: string; ms: number; audioMs: number }
	| { type: "failed"; id?: number; reason: "load" | "engine" };
