import type { Lang } from "../../../convex/lib/person";

/** The commit of TinyASR in `public/asr/`, see `scripts/fetch-asr.mjs`. */
export const ASR_VERSION = "c2e03f2";

export interface AsrFile {
	name: string;
	bytes: number;
}
const file = (name: string, bytes: number): AsrFile => ({ name, bytes });

export const ASR = {
	model: {
		tr: file("tr-az.tzf.gz", 31_313_514),
		de: file("fr-de.tzf.gz", 32_274_593),
	},
	voice: file("silero_vad.onnx.gz", 1_936_861),
	paragraphs: file("tinypar.tpar.gz", 714_848),
	wasm: {
		plain: file("tinyasr.wasm", 885_977),
		relaxed: file("tinyasr-relaxed.wasm", 881_201),
	},
	/** The same with threads. */
	threaded: {
		plain: file("tinyasr-mt.wasm", 940_066),
		relaxed: file("tinyasr-mt-relaxed.wasm", 935_138),
	},
};

// A tiny program with one of the "relaxed" instructions.
const RELAXED = new Uint8Array([
	0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 15, 1,
	13, 0, 65, 1, 253, 15, 65, 2, 253, 15, 253, 128, 2, 11,
]);
export const canRelax = () => WebAssembly.validate(RELAXED);

export function filesFor(lang: Lang, threaded: boolean) {
	const build = threaded ? ASR.threaded : ASR.wasm;
	return {
		model: ASR.model[lang],
		voice: ASR.voice,
		paragraphs: ASR.paragraphs,
		wasm: canRelax() ? build.relaxed : build.plain,
	};
}
export const sizeOf = (files: Record<string, AsrFile>) =>
	Object.values(files).reduce((sum, { bytes }) => sum + bytes, 0);
