import {
	createContext,
	type ReactNode,
	type RefObject,
	useContext,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { useViewer } from "#/features/auth/viewer";
import { isDownloaded, tidyUp } from "./model-store";
import { readSpeed } from "./speed";
import { createTranscriber, type Transcriber } from "./transcriber";

/** The first screen comes first, then the engine. */
const CALM_MS = 1500;

interface SpeechEngine {
	transcriber: RefObject<Transcriber | undefined>;
	downloaded: RefObject<Promise<boolean> | undefined>;
	/** Somebody speaks or is about to. */
	busy: RefObject<boolean>;
}
const Context = createContext<SpeechEngine | null>(null);

/** One engine for the whole app, because it needs about 100 MB. */
export function SpeechEngineProvider({ children }: { children: ReactNode }) {
	const { lang } = useViewer();
	const transcriber = useRef<Transcriber>(undefined);
	const downloaded = useRef<Promise<boolean>>(undefined);
	const busy = useRef(false);

	useEffect(() => {
		const mine = createTranscriber(lang);
		transcriber.current = mine;
		downloaded.current = isDownloaded(lang).catch(() => false);
		let timer: ReturnType<typeof setTimeout> | undefined;
		let gone = false;
		downloaded.current.then((there) => {
			if (!there || gone) return;
			timer = setTimeout(() => {
				void tidyUp();
				if (busy.current) return;
				if (readSpeed()) void mine.prepare();
				else void mine.testSpeed();
			}, CALM_MS);
		});
		return () => {
			gone = true;
			clearTimeout(timer);
			mine.end();
			transcriber.current = undefined;
		};
	}, [lang]);

	const value = useMemo(() => ({ transcriber, downloaded, busy }), []);
	return <Context value={value}>{children}</Context>;
}

export function useSpeechEngine(): SpeechEngine {
	const engine = useContext(Context);
	if (!engine) throw new Error("SpeechEngineProvider is missing");
	return engine;
}

/** For the settings. */
export function useSpeedTest() {
	const { transcriber, downloaded } = useSpeechEngine();
	const [ms, setMs] = useState(() => readSpeed()?.ms);
	const [state, setState] = useState<"idle" | "testing" | "missing">("idle");
	async function test() {
		if (state === "testing") return;
		if (!(await downloaded.current)) return setState("missing");
		setState("testing");
		const speed = await transcriber.current?.testSpeed();
		if (speed) setMs(speed.ms);
		setState("idle");
	}
	return { ms, state, test };
}
