import { type RefObject, useEffect, useMemo, useRef } from "react";
import { MicIcon } from "#/components/icons";
import { Button } from "#/components/ui/button";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { usePhrases } from "#/features/names/use-phrases";
import { SpeechPanel } from "#/features/speech/speech-panel";
import { type Speech, useSpeech } from "#/features/speech/use-speech";
import { Compare, Failed, Preview, Translating } from "./panels";
import { insert, isLong, type Selection } from "./reducer";
import { type Dock as DockType, type Draft, useDock } from "./use-dock";
import { showCursor } from "./viewport";
import { Writer } from "./writer";

const PANELS = {
	translating: Translating,
	preview: Preview,
	compare: Compare,
	error: Failed,
};

/** Everything between writing and copying happens here, without a new page. */
export function Dock({
	active,
	onIdle,
	onSend,
}: {
	active: boolean;
	/** Whether nothing is being written, said or translated. */
	onIdle: (idle: boolean) => void;
	onSend: (message: Draft) => void;
}) {
	const viewer = useViewer();
	const person = viewer.person ?? "burak";
	const phrases = usePhrases();
	const dock = useDock(person, onSend);
	const { mode, text } = dock.state;
	/** Where the cursor goes when the text box opens. At the end without one. */
	const cursor = useRef<number>(undefined);
	const target = useRef<Selection>(undefined);
	const names = useMemo(
		() => phrases?.map((phrase) => phrase[viewer.lang]) ?? [],
		[phrases, viewer.lang],
	);
	const speech = useSpeech({ active, names, onText });
	function onText(spoken: string) {
		const at = target.current;
		// A long text is read from its beginning.
		if (at) cursor.current = insert(text, spoken, at).cursor;
		else cursor.current = isLong(spoken) ? 0 : undefined;
		dock.dispatch({ type: "heard", text: spoken, at });
	}
	const talk = (at?: Selection) => {
		target.current = at;
		cursor.current = at?.end;
		speech.talk();
	};
	const view = speech.state.phase === "off" ? mode : speech.state.phase;
	useEffect(() => onIdle(view === "idle"), [onIdle, view]);
	const field = useRef<HTMLTextAreaElement>(null);
	const panel = useRef<HTMLElement>(null);
	const box = useRef<HTMLButtonElement>(null);

	// The focus follows, so a keyboard or a screen reader is never left behind.
	const before = useRef<string>(view);
	useEffect(() => {
		if (before.current === view) return;
		before.current = view;
		if (view === "typing" && field.current) {
			const at = cursor.current ?? field.current.value.length;
			cursor.current = undefined;
			field.current.focus({ preventScroll: true });
			field.current.setSelectionRange(at, at);
			showCursor(field.current);
		} else {
			(view === "idle" ? box : panel).current?.focus({ preventScroll: true });
		}
	}, [view]);

	useEffect(() => {
		if (!active) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key !== "Escape") return;
			// What is being said right now is never thrown away by a key.
			if (view === mode) stepBack(dock);
			else if (view !== "recording" && view !== "writing") speech.close();
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [active, dock, speech, view, mode]);

	if (speech.state.phase !== "off") {
		return (
			<section
				key={speech.state.phase}
				ref={panel}
				tabIndex={-1}
				className="dock dock-up !outline-none"
			>
				<SpeechPanel
					speech={speech}
					onWrite={() => {
						speech.close();
						dock.dispatch({ type: "open" });
					}}
				/>
			</section>
		);
	}
	if (mode === "idle") {
		return <Idle dock={dock} box={box} speech={speech} onTalk={talk} />;
	}
	if (mode === "typing") {
		return <Writer dock={dock} field={field} onTalk={talk} />;
	}

	const Panel = PANELS[mode];
	return (
		<section
			key={mode}
			ref={panel}
			tabIndex={-1}
			className="dock dock-up !outline-none"
		>
			<Panel dock={dock} />
		</section>
	);
}

/** Escape goes one step back and never throws a text away. */
function stepBack({ state, dispatch }: DockType) {
	if (state.mode === "typing") {
		dispatch(state.full ? { type: "full", full: false } : { type: "fold" });
	} else if (state.mode === "compare" && state.results[state.engine]) {
		dispatch({ type: "show", engine: state.engine });
	} else if (state.mode !== "idle") dispatch({ type: "write" });
}

function Idle({
	dock,
	box,
	speech,
	onTalk,
}: {
	dock: DockType;
	speech: Speech;
	onTalk: (at?: Selection) => void;
	box: RefObject<HTMLButtonElement | null>;
}) {
	const t = useCopy();
	const { text } = dock.state;
	return (
		<section className="dock dock-idle !flex-row items-center !gap-2.5">
			<button
				ref={box}
				type="button"
				onClick={() => dock.dispatch({ type: "open" })}
				className="min-h-14 min-w-0 flex-1 cursor-text truncate rounded-full border border-input bg-card px-5 py-3 text-left text-[16.5px] leading-[1.4] text-muted-foreground shadow-(--shadow-float) transition-colors duration-150 hover:border-primary"
			>
				{text || t.write}
			</button>
			<Button
				className="size-14 rounded-full shadow-[0_12px_24px_-10px_var(--mine-to)]"
				aria-label={t.speak}
				title={t.speak}
				aria-busy={speech.opening}
				// Unfinished text stays, the speech is added to it.
				onClick={() =>
					onTalk(text ? { start: text.length, end: text.length } : undefined)
				}
			>
				<MicIcon size={26} />
			</Button>
		</section>
	);
}
