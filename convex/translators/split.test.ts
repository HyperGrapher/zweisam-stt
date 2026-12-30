import { expect, test } from "vitest";
import { LONG, split } from "./split";

const together = (text: string) =>
	split(text)
		.map((part) => part.text + part.after)
		.join("");

const sentence = "Heute war ich früh auf dem Markt, die Orangen waren reif. ";

test("a short text stays whole", () => {
	expect(split(" Hallo Schatz. Wie geht's? ")).toEqual([
		{ text: "Hallo Schatz. Wie geht's?", after: "" },
	]);
});

test("5,000 characters: cut only between sentences, nothing lost", () => {
	const text = sentence.repeat(87).trim();
	expect(text.length).toBeGreaterThan(5000);
	const parts = split(text);
	expect(parts.length).toBeGreaterThan(4);
	for (const part of parts) {
		expect(part.text.length).toBeLessThanOrEqual(LONG);
		expect(part.text).toMatch(/^Heute .*reif\.$/s);
	}
	expect(together(text)).toBe(text);
});

test("paragraphs come first, and line breaks stay", () => {
	const paragraph = sentence.repeat(15).trim();
	const text = [paragraph, paragraph, paragraph].join("\n\n");
	const parts = split(text);
	expect(parts.map((part) => part.text)).toEqual(Array(3).fill(paragraph));
	expect(parts[0].after).toBe("\n\n");
	expect(together(text)).toBe(text);
});

test("no cut after abbreviations and dates", () => {
	const text = "Ich war bei Dr. Meier am 3. Januar, z. B. wegen dir. ";
	for (const part of split(text.repeat(40))) {
		expect(part.text).toMatch(/^Ich war.*dir\.$/s);
	}
});

test("a text without any full stop is still cut into parts that fit", () => {
	const text = "ve sonra eve geldim ".repeat(300).trim();
	const parts = split(text);
	for (const part of parts) expect(part.text.length).toBeLessThan(2 * LONG + 1);
	expect(together(text)).toBe(text);
});
