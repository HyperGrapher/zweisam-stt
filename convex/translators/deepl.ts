import { checkAnswer, failure, postJson } from "./request";
import { LONG } from "./split";
import type { Translator } from "./types";

const NAME = { burak: "Burak", susi: "Susi" };

/** Free keys end in ":fx" and have their own address. */
const host = (key: string) =>
	process.env.DEEPL_API_URL?.replace(/\/+$/, "") ||
	(key.endsWith(":fx")
		? "https://api-free.deepl.com"
		: "https://api.deepl.com");

export const deepl: Translator = async (input) => {
	const key = process.env.DEEPL_API_KEY;
	if (!key) {
		console.error("DEEPL_API_KEY is not set");
		return failure("unavailable");
	}

	const answer = await postJson(
		`${host(key)}/v2/translate`,
		`DeepL-Auth-Key ${key}`,
		{
			text: [input.text],
			source_lang: input.source.toUpperCase(),
			target_lang: input.target.toUpperCase(),
			formality: "prefer_less",
			// Not billed and not translated.
			context: input.earlier
				.map(({ author, text }) => `${NAME[author]}: ${text}`)
				.join("\n"),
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
