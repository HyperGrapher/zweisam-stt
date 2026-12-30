import type { Lang } from "../../../convex/lib/person";
import type { EngineFiles } from "./engine";
import { ASR_VERSION, type AsrFile, filesFor, sizeOf } from "./files";

/** Downloads the engine once and keeps it on the phone. */

const PREFIX = "zweisam-asr-";
const NAME = `${PREFIX}${ASR_VERSION}`;
const urlOf = (file: AsrFile) => `/asr/${ASR_VERSION}/${file.name}`;

const files = (lang: Lang) => filesFor(lang, window.crossOriginIsolated);
export const downloadSize = (lang: Lang) => sizeOf(files(lang));

/** Null where the browser has no storage, for example in a private window. */
const open = () => caches.open(NAME).catch(() => null);

export async function isDownloaded(lang: Lang): Promise<boolean> {
	if (!("caches" in window)) return false;
	const cache = await open();
	if (!cache) return false;
	const found = await Promise.all(
		Object.values(files(lang)).map((file) => cache.match(urlOf(file))),
	);
	return found.every(Boolean);
}

/** Everything the engine needs, from the phone or from our own site. */
export async function loadFiles(
	lang: Lang,
	onProgress: (bytes: number) => void = () => {},
): Promise<EngineFiles> {
	const cache = "caches" in window ? await open() : null;
	const wanted = files(lang);
	const loaded = new Map<AsrFile, number>();
	const get = async (file: AsrFile) => {
		const report = (bytes: number) => {
			// A server may unpack on the way, then more arrives than expected.
			loaded.set(file, Math.min(bytes, file.bytes));
			onProgress([...loaded.values()].reduce((a, b) => a + b, 0));
		};
		const kept = await cache?.match(urlOf(file));
		if (kept) {
			const data = await kept.arrayBuffer();
			report(file.bytes);
			return unpack(data);
		}
		const response = await fetch(urlOf(file));
		if (!response.ok) throw new Error(`Status ${response.status}`);
		const data = await readAll(response, report);
		// A full phone is no reason to stop, it only loads again next time.
		await cache?.put(urlOf(file), new Response(data)).catch(() => {});
		report(file.bytes);
		return unpack(data);
	};
	const [model, voice, paragraphs, wasm] = await Promise.all([
		get(wanted.model),
		get(wanted.voice),
		get(wanted.paragraphs),
		get(wanted.wasm),
	]);
	return { model, voice, paragraphs, wasm };
}

/** Asks the phone to keep the files, and throws older versions away. */
export async function tidyUp() {
	await navigator.storage?.persist?.().catch(() => false);
	if (!("caches" in window)) return;
	const names = await caches.keys().catch(() => []);
	for (const name of names) {
		if (name.startsWith(PREFIX) && name !== NAME) await caches.delete(name);
	}
}

async function readAll(
	response: Response,
	onBytes: (bytes: number) => void,
): Promise<ArrayBuffer> {
	const reader = response.body?.getReader();
	if (!reader) return response.arrayBuffer();
	const parts: Uint8Array<ArrayBuffer>[] = [];
	let bytes = 0;
	for (;;) {
		const { done, value } = await reader.read();
		if (done) return new Blob(parts).arrayBuffer();
		parts.push(value);
		bytes += value.length;
		onBytes(bytes);
	}
}

export async function unpack(
	data: ArrayBuffer,
): Promise<Uint8Array<ArrayBuffer>> {
	const bytes = new Uint8Array(data);
	// Some servers have unpacked it already.
	if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return bytes;
	const stream = new Blob([data])
		.stream()
		.pipeThrough(new DecompressionStream("gzip"));
	return new Uint8Array(await new Response(stream).arrayBuffer());
}
