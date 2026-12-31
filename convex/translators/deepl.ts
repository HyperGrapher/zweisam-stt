import type { Lang } from "../lib/person";
import { askJson, askTwice, checkAnswer, failure } from "./request";
import { LONG } from "./split";
import type { TranslateInput, Translator } from "./types";

const NAME = { burak: "Burak", susi: "Susi" };

/** Free keys end in ":fx" and have their own address. */
const host = (key: string) =>
	process.env.DEEPL_API_URL?.replace(/\/+$/, "") ||
	(key.endsWith(":fx")
		? "https://api-free.deepl.com"
		: "https://api.deepl.com");

/** Small letters as in this language. Turkish has two kinds of i. */
const lower = (text: string, lang: Lang) =>
	(lang === "tr"
		? text.replaceAll("I", "ı").replaceAll("İ", "i")
		: text
	).toLowerCase();

/** Only the words that are in the text. Turkish adds endings to them. */
export function phrasesIn({ text, source, phrases }: TranslateInput) {
	const where = lower(text, source);
	return phrases.filter((phrase) => {
		const word = lower(phrase[source], source);
		for (let at = where.indexOf(word); at !== -1; ) {
			if (!/[\p{L}\p{N}]$/u.test(where.slice(0, at))) return true;
			at = where.indexOf(word, at + 1);
		}
		return false;
	});
}

/** What DeepL says is used of its free characters, or null. */
export async function deeplUsage() {
	const key = process.env.DEEPL_API_KEY;
	if (!key) return null;
	const answer = await askJson(
		`${host(key)}/v2/usage`,
		`DeepL-Auth-Key ${key}`,
		undefined,
		20_000,
	);
	if ("failed" in answer || answer.status !== 200) return null;
	const body = answer.body as {
		character_count?: number;
		character_limit?: number;
	} | null;
	const used = body?.character_count;
	const limit = body?.character_limit;
	return typeof used === "number" && typeof limit === "number"
		? { used, limit }
		: null;
}

const once: Translator = async (input) => {
	const key = process.env.DEEPL_API_KEY;
	if (!key) {
		console.error("DEEPL_API_KEY is not set");
		return failure("unavailable");
	}

	const answer = await askJson(
		`${host(key)}/v2/translate`,
		`DeepL-Auth-Key ${key}`,
		{
			text: [input.text],
			source_lang: input.source.toUpperCase(),
			target_lang: input.target.toUpperCase(),
			formality: "prefer_less",
			// Not billed and not translated.
			context: [
				...phrasesIn(input).map(
					({ tr, de, note }) => `${tr} = ${de}${note ? ` (${note})` : ""}`,
				),
				...input.earlier.map(({ author, text }) => `${NAME[author]}: ${text}`),
			].join("\n"),
		},
		input.text.length > LONG ? 45_000 : 20_000,
	);
	if ("failed" in answer) return failure(answer.failed);
	if (answer.status === 456) return failure("limit");
	if (answer.status === 429 || answer.status === 529) return failure("busy");
	if (answer.status !== 200) {
		console.error("DeepL answered with status", answer.status);
		return failure("unavailable");
	}

	const body = answer.body as { translations?: { text?: string }[] } | null;
	return checkAnswer(input.text, body?.translations?.[0]?.text);
};

export const deepl: Translator = (input) =>
	askTwice(input.text, () => once(input));
