import { useAction, useConvexAuth, useMutation, useQuery } from "convex/react";
import { useCallback, useEffect, useReducer } from "react";
import { api } from "../../../convex/_generated/api";
import type { Doc } from "../../../convex/_generated/dataModel";
import type { EngineId } from "../../../convex/translators/types";
import { otherEngine, reducer, startState } from "./reducer";

/** Longer than the slowest answer, so waiting always ends. */
const PATIENCE = 120_000;

export type Draft = Pick<
	Doc<"messages">,
	"original" | "translated" | "engine" | "input"
>;

const newId = () => crypto.randomUUID();

/** Everything between writing and copying: the state, and what talks to Convex. */
export function useDock(person: string, onSend: (message: Draft) => void) {
	const draftKey = `zweisam:draft:${person}`;
	const voiceKey = `${draftKey}:voice`;
	const [state, dispatch] = useReducer(reducer, null, () =>
		startState(
			localStorage.getItem(draftKey) ?? "",
			localStorage.getItem(voiceKey) !== null,
		),
	);
	const { isAuthenticated } = useConvexAuth();
	const settings = useQuery(api.settings.get, isAuthenticated ? {} : "skip");
	const saveEngine = useMutation(api.settings.setEngine);
	const translate = useAction(api.translate.run);

	const { text, voice } = state;
	useEffect(() => {
		if (voice) localStorage.setItem(voiceKey, "1");
		else localStorage.removeItem(voiceKey);
	}, [voiceKey, voice]);
	useEffect(() => {
		if (text) localStorage.setItem(draftKey, text);
		else localStorage.removeItem(draftKey);
	}, [draftKey, text]);

	// Every tap on the switch is saved, and the settings change it as well.
	const saved = settings?.engine;
	useEffect(() => {
		if (saved) dispatch({ type: "prefer", engine: saved });
	}, [saved]);

	const remember = useCallback(
		(engine: EngineId) => {
			dispatch({ type: "prefer", engine });
			if (engine === saved) return;
			saveEngine({ engine }).catch(() => {}); // only a convenience
		},
		[saveEngine, saved],
	);

	const ask = useCallback(
		async (args: Parameters<typeof translate>[0]) => {
			if (!navigator.onLine) return null;
			let timer: ReturnType<typeof setTimeout> | undefined;
			try {
				const answer = await Promise.race([
					translate(args),
					new Promise<null>((resolve) => {
						timer = setTimeout(resolve, PATIENCE, null);
					}),
				]);
				return answer && "text" in answer ? answer : null;
			} catch {
				return null;
			} finally {
				clearTimeout(timer);
			}
		},
		[translate],
	);

	const send = async (asked: EngineId, id: string, avoid?: string) => {
		const answer = await ask({
			text,
			engine: asked,
			jobId: id,
			direction: "send",
			avoid,
		});
		dispatch(
			answer
				? { type: "answer", id, asked, ...answer }
				: { type: "fail", id, asked },
		);
	};

	const request = (engine: EngineId, avoid?: string) => {
		const id = newId();
		dispatch({ type: "request", engine, id });
		void send(engine, id, avoid);
	};

	/** Shows this engine's translation, and asks for it only if there is none. */
	const choose = (engine: EngineId) => {
		remember(engine);
		if (state.results[engine] === undefined) request(engine);
		else dispatch({ type: "show", engine });
	};

	return {
		state,
		dispatch,
		choose,
		translate: () => {
			if (state.results[state.engine] === undefined) {
				const engine =
					state.engine === state.usedUp
						? otherEngine(state.engine)
						: state.engine;
				request(engine);
			} else dispatch({ type: "show", engine: state.engine });
		},
		sendMessage: () => {
			const translated = state.results[state.engine];
			if (translated === undefined) return;
			onSend({
				original: text.trim(),
				translated,
				engine: state.engine,
				input: voice ? "voice" : "typed",
			});
			dispatch({ type: "discard" });
		},
		/**
		 * Sends what is written, without a translation. The server wants one, so
		 * it gets the same text twice, which is shown once.
		 */
		sendAsIs: () => {
			const written = text.trim();
			if (!written) return;
			onSend({
				original: written,
				translated: written,
				engine: state.engine,
				input: voice ? "voice" : "typed",
			});
			dispatch({ type: "discard" });
		},
		again: () => request(state.engine),
		// DeepL has no second wording, so Gemma looks for one.
		differently: () => request("gemma", state.results[state.engine]),
		compare: () => {
			const requests: Partial<Record<EngineId, string>> = {};
			for (const engine of ["gemma", "deepl"] as const) {
				if (state.results[engine] === undefined && state.usedUp !== engine) {
					requests[engine] = newId();
				}
			}
			dispatch({ type: "compare", requests });
			for (const [engine, id] of Object.entries(requests)) {
				void send(engine as EngineId, id);
			}
		},
		checkBack: async () => {
			const { engine } = state;
			const translated = state.results[engine];
			if (translated === undefined) return;
			const id = newId();
			dispatch({ type: "check", engine, id });
			const answer = await ask({
				text: translated,
				engine,
				jobId: id,
				direction: "check",
			});
			dispatch({ type: "checked", engine, id, text: answer?.text ?? null });
		},
	};
}

export type Dock = ReturnType<typeof useDock>;
