import type { EngineId } from "../../../convex/translators/types";

export type Mode =
	| "idle"
	| "typing"
	| "translating"
	| "preview"
	| "compare"
	| "error";

type PerEngine<T> = Partial<Record<EngineId, T>>;

/** The translation, translated back. */
export type CheckBack =
	| { state: "loading"; id: string }
	| { state: "done"; text: string }
	| { state: "failed" };

export interface DockState {
	mode: Mode;
	text: string;
	/** The text takes the full height. Only while typing. */
	full: boolean;
	/** Whose translation is shown or asked for. */
	engine: EngineId;
	/** Finished translations of exactly this text. */
	results: PerEngine<string>;
	/** Requests we still want an answer to. Any other answer is ignored. */
	waiting: PerEngine<string>;
	checks: PerEngine<CheckBack>;
	/** This engine's free allowance is used up. */
	usedUp?: EngineId;
	/** A new wording didn't come, so the old translation is shown again. */
	keptOld: boolean;
}

export type DockAction =
	| { type: "open" }
	| { type: "fold" }
	| { type: "discard" }
	| { type: "restore"; text: string }
	| { type: "edit"; text: string }
	| { type: "full"; full: boolean }
	| { type: "write" }
	| { type: "prefer"; engine: EngineId }
	| { type: "request"; engine: EngineId; id: string }
	| { type: "show"; engine: EngineId }
	| { type: "compare"; requests: PerEngine<string> }
	| {
			type: "answer";
			id: string;
			asked: EngineId;
			engine: EngineId;
			text: string;
			switchedFrom?: EngineId;
	  }
	| { type: "fail"; id: string; asked: EngineId }
	| { type: "check"; engine: EngineId; id: string }
	| { type: "checked"; engine: EngineId; id: string; text: string | null };

export const otherEngine = (engine: EngineId): EngineId =>
	engine === "gemma" ? "deepl" : "gemma";

/** More than the small box shows at once. */
export const isLong = (text: string) =>
	text.length > 240 || text.split("\n").length > 6;

const nothing = {
	results: {},
	waiting: {},
	checks: {},
	usedUp: undefined,
	keptOld: false,
} satisfies Partial<DockState>;

/** A text that was not finished last time is there again. */
export const startState = (draft: string): DockState => ({
	mode: draft ? "typing" : "idle",
	text: draft,
	full: false,
	engine: "gemma",
	...nothing,
});

const without = <T>(map: PerEngine<T>, engine: EngineId): PerEngine<T> => ({
	...map,
	[engine]: undefined,
});

export function reducer(state: DockState, action: DockAction): DockState {
	switch (action.type) {
		case "open":
			return { ...state, mode: "typing" };

		case "fold":
			return { ...state, mode: "idle", full: false };

		case "discard":
			return { ...startState(""), engine: state.engine };

		case "restore":
			// Something new may have been written in the meantime.
			return state.text
				? state
				: { ...state, mode: "typing", text: action.text };

		case "edit":
			return action.text === state.text
				? state
				: { ...state, ...nothing, text: action.text };

		case "full":
			return state.mode === "typing" ? { ...state, full: action.full } : state;

		case "write":
			return {
				...state,
				mode: "typing",
				full: isLong(state.text),
				waiting: {},
				keptOld: false,
			};

		case "prefer":
			// Only before there is something to look at.
			return state.mode === "idle" || state.mode === "typing"
				? { ...state, engine: action.engine }
				: state;

		case "request":
			return {
				...state,
				mode: "translating",
				full: false,
				engine: action.engine,
				waiting: { [action.engine]: action.id },
				keptOld: false,
			};

		case "show":
			return state.results[action.engine] === undefined
				? state
				: {
						...state,
						mode: "preview",
						engine: action.engine,
						waiting: {},
						keptOld: false,
					};

		case "compare":
			return {
				...state,
				mode: "compare",
				waiting: action.requests,
				keptOld: false,
			};

		case "answer": {
			if (state.waiting[action.asked] !== action.id) return state;
			const waiting = without(state.waiting, action.asked);
			// While comparing, the other engine's own answer counts, not this one.
			const isExtra =
				state.mode === "compare" && action.engine !== action.asked;
			const next: DockState = {
				...state,
				waiting,
				results:
					isExtra && state.results[action.engine] !== undefined
						? state.results
						: { ...state.results, [action.engine]: action.text },
				checks: without(state.checks, action.engine),
				usedUp: action.switchedFrom ?? state.usedUp,
			};
			return state.mode === "translating"
				? { ...next, mode: "preview", engine: action.engine }
				: next;
		}

		case "fail": {
			if (state.waiting[action.asked] !== action.id) return state;
			const waiting = without(state.waiting, action.asked);
			const next = { ...state, waiting };
			if (state.mode === "translating") {
				return state.results[action.asked] === undefined
					? { ...next, mode: "error" }
					: { ...next, mode: "preview", keptOld: true };
			}
			const other = otherEngine(action.asked);
			const nothingLeft =
				!waiting[other] &&
				state.results[other] === undefined &&
				state.results[action.asked] === undefined;
			return nothingLeft ? { ...next, mode: "error" } : next;
		}

		case "check":
			return {
				...state,
				checks: {
					...state.checks,
					[action.engine]: { state: "loading", id: action.id },
				},
			};

		case "checked": {
			const check = state.checks[action.engine];
			if (check?.state !== "loading" || check.id !== action.id) return state;
			return {
				...state,
				checks: {
					...state.checks,
					[action.engine]:
						action.text === null
							? { state: "failed" }
							: { state: "done", text: action.text },
				},
			};
		}
	}
}
