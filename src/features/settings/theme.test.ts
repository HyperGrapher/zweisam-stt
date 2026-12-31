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
});

test("without a choice the phone decides, also if storage is closed", () => {
	expect(shown(null, true)).toBe("dark");
	expect(shown(null, false)).toBe("light");
	expect(shown(new Error("closed"), true)).toBe("dark");
});
