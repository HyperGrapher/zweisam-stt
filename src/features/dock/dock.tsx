import { type RefObject, useEffect, useRef } from "react";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { Compare, Failed, Preview, Translating } from "./panels";
import { type Dock as DockType, type Draft, useDock } from "./use-dock";
import { Writer } from "./writer";

const PANELS = {
	translating: Translating,
	preview: Preview,
	compare: Compare,
	error: Failed,
};

/** Everything between writing and copying happens here, without a new page. */
export function Dock({ onSend }: { onSend: (message: Draft) => void }) {
	const person = useViewer().person ?? "burak";
	const dock = useDock(person, onSend);
	const { mode } = dock.state;
	const field = useRef<HTMLTextAreaElement>(null);
	const panel = useRef<HTMLElement>(null);
	const box = useRef<HTMLButtonElement>(null);

	// The focus follows, so a keyboard or a screen reader is never left behind.
	const before = useRef(mode);
	useEffect(() => {
		if (before.current === mode) return;
		before.current = mode;
		if (mode === "typing" && field.current) {
			const end = field.current.value.length;
			field.current.focus({ preventScroll: true });
			field.current.setSelectionRange(end, end);
		} else {
			(mode === "idle" ? box : panel).current?.focus({ preventScroll: true });
		}
	}, [mode]);

	useEffect(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key === "Escape") stepBack(dock);
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [dock]);

	if (mode === "idle") return <Idle dock={dock} box={box} />;
	if (mode === "typing") return <Writer dock={dock} field={field} />;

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
}: {
	dock: DockType;
	box: RefObject<HTMLButtonElement | null>;
}) {
	const t = useCopy();
	const { text } = dock.state;
	return (
		<section className="dock">
			<button
				ref={box}
				type="button"
				onClick={() => dock.dispatch({ type: "open" })}
				className="min-h-13 w-full cursor-text truncate rounded-lg border border-input bg-background px-3.5 py-3 text-left text-[16.5px] leading-[1.4] text-muted-foreground transition-colors duration-150 hover:border-primary"
			>
				{text || t.write}
			</button>
		</section>
	);
}
