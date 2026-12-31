import { expect, test } from "vitest";
import script from "./theme-script.js?raw";

/** Runs the script of <head> and says which theme it showed. */
function shown(choice: string | null | Error, phoneIsDark: boolean) {
	const dataset: Record<string, string> = {};
	const bar = { content: "" };
	new Function(
		"localStorage",
		"matchMedia",
		"document",
		"addEventListener",
		script,
	)(
		{
			getItem: () => {
				if (choice instanceof Error) throw choice;
				return choice;
			},
		},
		() => ({ matches: phoneIsDark, addEventListener: () => {} }),
		{ documentElement: { dataset }, getElementById: () => bar },
		() => {},
	);
	return dataset.theme;
}

test("a choice wins over the phone", () => {
	expect(shown("light", true)).toBe("light");
	expect(shown("dark", false)).toBe("dark");
	expect(shown("auto", true)).toBe("dark");
	expect(shown("auto", false)).toBe("light");
});

test("without a choice it is dark, also if storage is closed", () => {
	expect(shown(null, false)).toBe("dark");
	expect(shown(new Error("closed"), false)).toBe("dark");
});
