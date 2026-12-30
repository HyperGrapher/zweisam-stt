import { SAMPLE_RATE } from "./engine";
import microphoneUrl from "./microphone.worklet.js?url&no-inline";

export const MAX_RECORDING = 5 * 60;
/** People tap while they say the last word. */
const TAIL_MS = 200;

/** Why there is no recording. */
export class MicrophoneError extends Error {
	constructor(readonly blocked: boolean) {
		super("No microphone");
	}
}

interface Handlers {
	/** 16 kHz mono, about 40 ms. */
	onSound: (pcm: Float32Array) => void;
	/** The phone took the microphone away, or the time is up. */
	onEnd: () => void;
}

/**
 * Opens the microphone. Call it right after the tap, or iPhones stay
 * silent.
 */
export async function record({ onSound, onEnd }: Handlers) {
	const context = new AudioContext();
	const awake = context.resume().catch(() => {});
	let stream: MediaStream | undefined;
	let source: MediaStreamAudioSourceNode | undefined;
	let closed = false;
	let samples = 0;

	const close = () => {
		if (closed) return;
		closed = true;
		document.removeEventListener("visibilitychange", onHidden);
		release();
		context.close().catch(() => {});
	};
	const release = () => {
		source?.disconnect();
		for (const track of stream?.getTracks() ?? []) {
			track.onended = null;
			track.stop();
		}
	};
	const onHidden = () => {
		if (document.visibilityState === "hidden") onEnd();
	};

	try {
		await context.audioWorklet.addModule(microphoneUrl);
		const node = new AudioWorkletNode(context, "microphone");
		// It stays silent, but some browsers only run what is connected.
		node.connect(context.destination);
		const connect = async (raw: boolean) => {
			// The engine learned from sound as it is, without the phone's filters.
			const next = await navigator.mediaDevices.getUserMedia({
				audio: raw
					? {
							echoCancellation: false,
							noiseSuppression: false,
							autoGainControl: false,
						}
					: true,
			});
			if (closed) {
				for (const track of next.getTracks()) track.stop();
				return;
			}
			release();
			stream = next;
			for (const track of next.getTracks()) track.onended = onEnd;
			source = context.createMediaStreamSource(next);
			source.connect(node);
		};
		await connect(true);
		await Promise.race([
			awake,
			new Promise((resolve) => setTimeout(resolve, 3000)),
		]);
		if (context.state !== "running") throw new Error("No sound");

		let silent = true;
		node.port.onmessage = ({ data }: MessageEvent<Float32Array>) => {
			if (closed) return;
			samples += data.length;
			if (silent) {
				silent = data.every((value) => Math.abs(value) < 0.001);
				// Some phones only give sound with their own filters.
				if (silent && samples >= 2 * SAMPLE_RATE) {
					silent = false;
					connect(false).catch(onEnd);
				}
			}
			onSound(data);
			if (samples >= MAX_RECORDING * SAMPLE_RATE) onEnd();
		};
		context.onstatechange = () => {
			// A phone call, for example.
			if (!closed && context.state !== "running") onEnd();
		};
		document.addEventListener("visibilitychange", onHidden);
	} catch (error) {
		close();
		throw new MicrophoneError(
			error instanceof DOMException && error.name === "NotAllowedError",
		);
	}

	return {
		cancel: close,
		async stop() {
			if (document.visibilityState === "visible") {
				await new Promise((resolve) => setTimeout(resolve, TAIL_MS));
			}
			close();
		},
	};
}

export type Recording = Awaited<ReturnType<typeof record>>;

/** Keeps the screen on, because a phone that locks itself ends the recording. */
export function stayAwake(): () => void {
	const lock = navigator.wakeLock?.request("screen").catch(() => null);
	return () => {
		lock?.then((held) => held?.release()).catch(() => {});
	};
}

/** From 0 to 1, for the bars. Quiet speech has to show as well. */
export function loudness(pcm: Float32Array): number {
	let sum = 0;
	for (const value of pcm) sum += value * value;
	const decibels = 10 * Math.log10(sum / pcm.length + 1e-10);
	return Math.min(1, Math.max(0, (decibels + 55) / 40));
}
