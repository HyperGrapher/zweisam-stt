import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

/**
 * A browser without `color-mix()` gets the first colour at full strength from
 * the build. That once put white text on the palest bubble, see design.md.
 */
test("no colour is mixed in the browser", () => {
	const mixing = readdirSync("src", { recursive: true, encoding: "utf8" })
		.filter((file) => /\.(css|tsx?)$/.test(file) && !file.includes(".test."))
		.filter((file) =>
			readFileSync(`src/${file}`, "utf8").includes("color-mix("),
		);
	expect(mixing).toEqual([]);
});
