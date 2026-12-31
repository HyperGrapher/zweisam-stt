import type { TranslateFailure, TranslateOutput } from "./types";

export const failure = (reason: TranslateFailure): TranslateOutput => ({
	ok: false,
	reason,
});

/**
 * Sends JSON, or only asks if there is no `body`, and waits for the whole
 * answer, at most `ms`. Gives the status and
 * the parsed body, or why there is none. Never logs what was sent or received.
 */
export async function askJson(
	url: string,
	authorization: string,
	body: unknown,
	ms: number,
): Promise<
	{ status: number; body: unknown } | { failed: "timeout" | "unavailable" }
> {
	const abort = new AbortController();
	let timer: ReturnType<typeof setTimeout> | undefined;
	const tooLate = new Promise<{ failed: "timeout" }>((resolve) => {
		timer = setTimeout(() => {
			resolve({ failed: "timeout" });
			abort.abort();
		}, ms);
	});
	const answer = (async () => {
		try {
			const response = await fetch(url, {
				method: body === undefined ? "GET" : "POST",
				headers: {
					Authorization: authorization,
					"Content-Type": "application/json",
				},
				body: body === undefined ? undefined : JSON.stringify(body),
				signal: abort.signal,
			});
			const text = await response.text();
			let parsed: unknown = null;
			try {
				parsed = JSON.parse(text);
			} catch {
				// Some errors come as plain text. The status is enough then.
			}
			return { status: response.status, body: parsed };
		} catch {
			return { failed: "unavailable" as const };
		}
	})();
	try {
		return await Promise.race([answer, tooLate]);
	} finally {
		clearTimeout(timer);
	}
}

/** Web and mail addresses stay as they are in every language. */
const ADDRESS = /\b(?:https?:\/\/|www\.)\S+|\S+@\S+\.\p{L}+/giu;

/** The text came back as it was. */
export const UNCHANGED = failure("bad_answer");

/**
 * A model that only repeats the text is asked once more. If it comes back the
 * same again, it is taken as it is, such as a name or a text that already is in
 * the other language. The person sees it before sending.
 */
export async function askTwice(
	original: string,
	ask: () => Promise<TranslateOutput>,
): Promise<TranslateOutput> {
	const first = await ask();
	if (first !== UNCHANGED) return first;
	const second = await ask();
	return second === UNCHANGED ? { ok: true, text: original.trim() } : second;
}

/**
 * An empty answer is no translation. One or two words may stay the same, such
 * as a name, "Okay" or an emoji, and so may addresses.
 */
export function checkAnswer(
	original: string,
	answer: unknown,
): TranslateOutput {
	if (typeof answer !== "string" || !answer.trim()) {
		return failure("bad_answer");
	}
	const text = answer.trim();
	const words = text.replace(ADDRESS, " ").match(/\p{L}+/gu)?.length ?? 0;
	if (words > 2 && text === original.trim()) return UNCHANGED;
	return { ok: true, text };
}
