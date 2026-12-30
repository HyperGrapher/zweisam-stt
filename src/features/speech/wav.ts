/** The sound of a 16-bit mono file with 16,000 samples a second. */
export function readWav(data: ArrayBufferLike): Float32Array {
	const view = new DataView(data);
	let at = 12;
	while (view.getUint32(at) !== 0x64617461 /* "data" */) {
		at += 8 + view.getUint32(at + 4, true);
	}
	const bytes = Math.min(
		view.getUint32(at + 4, true),
		data.byteLength - at - 8,
	);
	return Float32Array.from(
		{ length: bytes >> 1 },
		(_, i) => view.getInt16(at + 8 + 2 * i, true) / 32768,
	);
}
