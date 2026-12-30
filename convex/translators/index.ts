import { deepl } from "./deepl";
import { gemma } from "./gemma";
import { split } from "./split";
import type {
	EngineId,
	TranslateInput,
	TranslateOutput,
	Translator,
} from "./types";

const translators: Record<EngineId, Translator> = { gemma, deepl };
const AT_ONCE = 4;
const PAUSE = 700;

export interface Progress {
	start(total: number): Promise<unknown>;
	step(): Promise<unknown>;
}

async function once(
	engine: EngineId,
	input: TranslateInput,
	again: (failed: TranslateOutput & { ok: false }) => boolean,
): Promise<TranslateOutput> {
	const first = await translators[engine](input);
	if (first.ok || !again(first)) return first;
	await new Promise((resolve) => setTimeout(resolve, PAUSE));
	return translators[engine](input);
}

/** Translates with one engine. A long text goes to Gemma in parts. */
export async function translateWith(
	engine: EngineId,
	input: TranslateInput,
	progress?: Progress,
): Promise<TranslateOutput> {
	const parts =
		engine === "gemma" ? split(input.text) : [{ text: input.text, after: "" }];
	if (parts.length === 1) {
		return once(engine, input, (failed) => failed.reason === "busy");
	}

	await progress?.start(parts.length);
	const author = input.source === "tr" ? "burak" : "susi";
	// The wording to avoid belongs to the whole text, so each part gets its share.
	const share = (index: number) => {
		const upTo = (count: number) =>
			parts.slice(0, count).reduce((sum, part) => sum + part.text.length, 0) /
			parts.reduce((sum, part) => sum + part.text.length, 0);
		const length = input.avoid?.length ?? 0;
		return input.avoid?.slice(upTo(index) * length, upTo(index + 1) * length);
	};
	const done: string[] = [];
	let failed: TranslateOutput | undefined;
	let next = 0;
	const work = async () => {
		while (next < parts.length && !failed) {
			const index = next++;
			// The end of the part before keeps "du", names and pronouns the same.
			const before = parts[index - 1]?.text.slice(-300);
			const result = await once(
				engine,
				{
					...input,
					text: parts[index].text,
					avoid: share(index),
					earlier: before ? [{ author, text: before }] : input.earlier,
				},
				(failed) => failed.reason !== "limit",
			);
			if (!result.ok) {
				failed = result;
				return;
			}
			done[index] = result.text + parts[index].after;
			await progress?.step();
		}
	};
	await Promise.all(Array.from({ length: AT_ONCE }, work));
	return failed ?? { ok: true, text: done.join("") };
}
