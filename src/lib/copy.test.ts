import { expect, test } from "vitest";
import { copy } from "./copy";

test("Turkish and German have the same keys", () => {
	expect(Object.keys(copy.de).sort()).toEqual(Object.keys(copy.tr).sort());
});

test("no text is empty", () => {
	const check = (value: unknown) => {
		if (typeof value === "string") expect(value.trim()).not.toBe("");
		else if (value && typeof value === "object") {
			for (const inner of Object.values(value)) check(inner);
		}
	};
	check(copy);
});

test("counting", () => {
	expect(copy.tr.parts(2, 3)).toBe("3 bölümden 2'si çevrildi");
	expect(copy.tr.parts(0, 4)).toBe("4 bölümden 0'ı çevrildi");
	expect(copy.de.parts(2, 3)).toBe("2 von 3 Abschnitten übersetzt");
	expect(copy.de.words(1)).toBe("1 Wort");
	expect(copy.de.words(1370)).toBe("1.370 Wörter");
});
