import { useCallback, useEffect, useRef, useState } from "react";
import { useViewer } from "#/features/auth/viewer";
import { SAMPLE_RATE } from "./engine";
import { downloadSize, isDownloaded, loadFiles, tidyUp } from "./model-store";
import {
	loudness,
	MicrophoneError,
	type Recording,
	record,
	stayAwake,
} from "./recorder";
import { readSpeed } from "./speed";
import {
	createTranscriber,
	type Progress,
	type Transcriber,
} from "./transcriber";

export type SpeechState =
	| { phase: "off" }
	| { phase: "download"; step: "loading" | "ready" | "failed" }
	| { phase: "recording" }
	| ({ phase: "writing" } & Progress)
	| { phase: "problem"; what: "nothing" | "blocked" | "broken" | "failed" };

/** Pet names join in M5. */
const NAMES: readonly string[] = [];
/** The first screen comes first, then the engine. */
const CALM_MS = 1500;

const later = (work: () => void) => {
	const timer = setTimeout(work, CALM_MS);
	return () => clearTimeout(timer);
};

/** From the tap on the microphone to the text. */
export function useSpeech(onText: (text: string) => void) {
	const { lang } = useViewer();
	const [state, setState] = useState<SpeechState>({ phase: "off" });
	const [opening, setOpening] = useState(false);
	const [bytes, setBytes] = useState(0);
	const [seconds, setSeconds] = useState(0);
	const heard = useRef(onText);
	heard.current = onText;

	const transcriber = useRef<Transcriber>(undefined);
	const downloaded = useRef<Promise<boolean>>(undefined);
	const downloading = useRef(false);
	const busy = useRef(false);
	const session = useRef<{ finish: () => void; cancel: () => void }>(undefined);
	/** Moves the bars, without drawing the page again each time. */
	const onLevel = useRef<(level: number) => void>(undefined);

	useEffect(() => {
		const mine = createTranscriber(lang);
		transcriber.current = mine;
		downloaded.current = isDownloaded(lang).catch(() => false);
		let gone = false;
		let stopWaiting = () => {};
		downloaded.current.then((there) => {
			if (!there || gone) return;
			stopWaiting = later(() => {
				void tidyUp();
				if (busy.current) return;
				if (readSpeed()) void mine.prepare();
				else void mine.testSpeed();
			});
		});
		return () => {
			gone = true;
			stopWaiting();
			session.current?.cancel();
			mine.end();
			transcriber.current = undefined;
		};
	}, [lang]);

	const download = useCallback(async () => {
		setState({ phase: "download", step: "loading" });
		if (downloading.current) return;
		downloading.current = true;
		// Only the panel changes. Somebody may be writing in the meantime.
		const show = (step: "ready" | "failed") =>
			setState((now) =>
				now.phase === "download" ? { phase: "download", step } : now,
			);
		try {
			let shown = 0;
			await loadFiles(lang, (now) => {
				if (now - shown < 200_000) return;
				shown = now;
				setBytes(now);
			});
			downloaded.current = Promise.resolve(true);
			show("ready");
			void tidyUp();
			// Without storage, every start of the engine would download it again.
			if (await isDownloaded(lang)) void transcriber.current?.testSpeed();
		} catch {
			setBytes(0);
			show("failed");
		} finally {
			downloading.current = false;
		}
	}, [lang]);

	/** Call it inside the tap. */
	const talk = useCallback(async () => {
		if (busy.current || !transcriber.current) return;
		busy.current = true;
		if (!(await downloaded.current)) {
			busy.current = false;
			void download();
			return;
		}
		setOpening(true);

		let piece: Float32Array[] = [];
		let pieceLength = 0;
		let samples = 0;
		let ended = false;
		let recording: Recording | undefined;
		let take: ReturnType<Transcriber["listen"]> | undefined;
		let letSleep = () => {};

		const pass = () => {
			if (pieceLength === 0) return;
			const pcm = new Float32Array(pieceLength);
			let at = 0;
			for (const part of piece) {
				pcm.set(part, at);
				at += part.length;
			}
			piece = [];
			pieceLength = 0;
			take?.push(pcm);
		};
		const over = (next: SpeechState) => {
			letSleep();
			session.current = undefined;
			busy.current = false;
			setState(next);
		};
		const finish = async () => {
			if (ended || !recording || !take) return;
			ended = true;
			const audioMs = () => (samples / SAMPLE_RATE) * 1000;
			setState({ phase: "writing", writtenMs: written, audioMs: audioMs() });
			await recording.stop();
			pass();
			try {
				const { text } = await take.finish();
				if (!text) return over({ phase: "problem", what: "nothing" });
				heard.current(text);
				over({ phase: "off" });
			} catch {
				over({ phase: "problem", what: "failed" });
			}
		};
		let written = 0;

		try {
			recording = await record({
				onSound: (pcm) => {
					samples += pcm.length;
					piece.push(pcm);
					pieceLength += pcm.length;
					onLevel.current?.(loudness(pcm));
					setSeconds(Math.floor(samples / SAMPLE_RATE));
					if (pieceLength >= SAMPLE_RATE) pass();
				},
				onEnd: () => void finish(),
			});
		} catch (error) {
			setOpening(false);
			const blocked = error instanceof MicrophoneError && error.blocked;
			over({ phase: "problem", what: blocked ? "blocked" : "broken" });
			return;
		}
		if (!transcriber.current) return recording.cancel(); // signed out
		setOpening(false);
		setSeconds(0);
		letSleep = stayAwake();
		take = transcriber.current.listen(NAMES, ({ writtenMs }) => {
			written = writtenMs;
			setState((now) =>
				now.phase === "writing"
					? { ...now, writtenMs, audioMs: (samples / SAMPLE_RATE) * 1000 }
					: now,
			);
		});
		session.current = {
			finish: () => void finish(),
			cancel: () => {
				ended = true;
				recording?.cancel();
				take?.cancel();
				over({ phase: "off" });
			},
		};
		setState({ phase: "recording" });
	}, [download]);

	return {
		state,
		opening,
		seconds,
		download: { bytes, total: downloadSize(lang), again: download },
		onLevel,
		talk,
		finish: () => session.current?.finish(),
		cancel: () => session.current?.cancel(),
		/** Leaves a message or the download, which goes on in the background. */
		close: () => setState({ phase: "off" }),
	};
}

export type Speech = ReturnType<typeof useSpeech>;
