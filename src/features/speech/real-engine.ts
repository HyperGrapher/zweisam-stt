import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import type { Lang } from "../../../convex/lib/person";
import { type EngineFiles, SAMPLE_RATE } from "./engine";
import { ASR_VERSION, filesFor } from "./files";
import { readWav } from "./wav";

/** Only for the tests: the real files and clips, read in Node. */

const folder = new URL("../../../public/asr/", import.meta.url);
const read = async (name: string) => {
	const data = await readFile(new URL(name, folder));
	return new Uint8Array(name.endsWith(".gz") ? gunzipSync(data) : data);
};

export const readClip = async (lang: Lang) =>
	readWav((await read(`clips/${lang}.wav`)).buffer);

export async function readFiles(
	lang: Lang,
	threaded = false,
): Promise<EngineFiles> {
	const files = filesFor(lang, threaded);
	const get = ({ name }: { name: string }) => read(`${ASR_VERSION}/${name}`);
	const [model, voice, paragraphs, wasm] = await Promise.all([
		get(files.model),
		get(files.voice),
		get(files.paragraphs),
		get(files.wasm),
	]);
	return { model, voice, paragraphs, wasm };
}

/** The clip again and again, with half a second in between. */
export function repeat(pcm: Float32Array, seconds: number) {
	const long = new Float32Array(seconds * SAMPLE_RATE);
	for (let at = 0; at < long.length; at += pcm.length + SAMPLE_RATE / 2) {
		long.set(pcm.subarray(0, long.length - at), at);
	}
	return long;
}

export const secondOf = (pcm: Float32Array, i: number) =>
	pcm.subarray(i * SAMPLE_RATE, (i + 1) * SAMPLE_RATE);
