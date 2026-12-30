/** Longer texts go to Gemma in parts. */
export const LONG = 1200;
const ENOUGH = 800;
/** A text without any full stop has to be cut somewhere, or it never fits. */
const TOO_LONG = 2 * LONG;

export interface Part {
	text: string;
	/** The space or line breaks that followed it in the original. */
	after: string;
}

const ABBREVIATION =
	/(?:^|[\s(])(?:\p{L}|\d+|dr|prof|hr|fr|bzw|usw|ca|evtl|ggf|inkl|nr|str|vgl|vs|örn|sn|sok|cad)\.$/iu;

/** One sentence each, with what follows it. */
function sentences(paragraph: string): Part[] {
	const parts: Part[] = [];
	let start = 0;
	const end = /[.!?…]+["'”“»«)\]]*(\s+)/gu;
	for (const match of paragraph.matchAll(end)) {
		const stop = match.index + match[0].length - match[1].length;
		const text = paragraph.slice(start, stop);
		if (ABBREVIATION.test(text)) continue; // "Dr. Meier", "3. Januar", "z. B."
		parts.push({ text, after: match[1] });
		start = match.index + match[0].length;
	}
	if (start < paragraph.length) {
		parts.push({ text: paragraph.slice(start), after: "" });
	}
	return parts;
}

/** Only for text without punctuation: at a comma if there is one, else a space. */
function force(sentence: Part): Part[] {
	const parts: Part[] = [];
	let rest = sentence.text;
	while (rest.length > TOO_LONG) {
		const window = rest.slice(0, LONG);
		const comma = window.lastIndexOf(", ") + 1;
		const space = window.lastIndexOf(" ");
		const at = comma > ENOUGH ? comma : space;
		if (at <= 0) break;
		parts.push({ text: rest.slice(0, at), after: " " });
		rest = rest.slice(at).trimStart();
	}
	return [...parts, { text: rest, after: sentence.after }];
}

/**
 * Cuts a long text at paragraphs if it can, otherwise between sentences.
 * Putting `text + after` of all parts together gives the original again.
 */
export function split(text: string): Part[] {
	const whole = text.trim();
	if (whole.length <= LONG) return [{ text: whole, after: "" }];

	const pieces: Part[] = [];
	const paragraphs = whole.split(/(\s*\n\s*)/);
	for (let i = 0; i < paragraphs.length; i += 2) {
		const inside = sentences(paragraphs[i]).flatMap(force);
		const last = inside.at(-1);
		if (last) last.after = paragraphs[i + 1] ?? "";
		pieces.push(...inside);
	}

	const parts: Part[] = [];
	for (const piece of pieces) {
		const part = parts.at(-1);
		const fits =
			part &&
			part.text.length + part.after.length + piece.text.length <= LONG &&
			!(part.after.includes("\n") && part.text.length >= ENOUGH);
		if (fits) {
			part.text += part.after + piece.text;
			part.after = piece.after;
		} else {
			parts.push({ ...piece });
		}
	}
	return parts;
}
