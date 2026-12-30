import type { Lang, Person } from "../lib/person";

export type EngineId = "gemma" | "deepl";

export interface TranslateInput {
	text: string;
	source: Lang;
	target: Lang;
	/** What was said before, oldest first. Only context, never translated. */
	earlier: { author: Person; text: string }[];
	phrases: { tr: string; de: string; note?: string }[];
	/** The wording to move away from, for "say it differently". */
	avoid?: string;
}

export type TranslateFailure =
	| "limit" // the free allowance is used up
	| "busy"
	| "timeout"
	| "bad_answer"
	| "unavailable";

export type TranslateOutput =
	| { ok: true; text: string }
	| { ok: false; reason: TranslateFailure };

export type Translator = (input: TranslateInput) => Promise<TranslateOutput>;
