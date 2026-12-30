import { expect, test } from "vitest";
import { copy } from "./copy";

test("Turkish and German have the same keys", () => {
	expect(Object.keys(copy.de).sort()).toEqual(Object.keys(copy.tr).sort());
});

test("no text is empty", () => {
	for (const texts of Object.values(copy)) {
		for (const text of Object.values(texts)) {
			expect(text.trim()).not.toBe("");
		}
	}
});
