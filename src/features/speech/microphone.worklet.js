// Runs beside the browser's sound system: turns the microphone's own rate into
// 16 kHz and sends pieces of 40 ms. Plain JavaScript, because it is loaded as
// it is.

const PIECE = 640;

class Microphone extends AudioWorkletProcessor {
	constructor() {
		super();
		this.step = sampleRate / 16000;
		/** Where the next sample is, counted from the start of the block. */
		this.at = 0;
		this.lastIn = 0;
		this.lastSmooth = 0;
		/** @type {number[]} */
		this.out = [];
	}

	/** @param {Float32Array[][]} inputs */
	process([input]) {
		const sound = input?.[0];
		if (!sound) return true;
		const { step, out } = this;
		const { length } = sound;
		// Takes away what is too high for 16 kHz, by averaging three samples.
		const smooth = new Float32Array(length);
		for (let i = 0; i < length; i++) {
			const before = i > 0 ? sound[i - 1] : this.lastIn;
			const after = i + 1 < length ? sound[i + 1] : sound[i];
			smooth[i] = step >= 2 ? (before + sound[i] + after) / 3 : sound[i];
		}
		let { at } = this;
		for (; at < length - 1; at += step) {
			const left = Math.floor(at);
			const from = left < 0 ? this.lastSmooth : smooth[left];
			out.push(from + (smooth[left + 1] - from) * (at - left));
		}
		this.at = at - length;
		this.lastIn = sound[length - 1];
		this.lastSmooth = smooth[length - 1];
		if (out.length >= PIECE) {
			const piece = Float32Array.from(out);
			this.out = [];
			this.port.postMessage(piece, [piece.buffer]);
		}
		return true;
	}
}

registerProcessor("microphone", Microphone);

export {}; // a module, so nothing here is global
