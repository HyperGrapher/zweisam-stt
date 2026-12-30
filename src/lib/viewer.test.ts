import { expect, test } from "vitest";
import { viewerFor } from "./viewer";

test("before sign-in the page follows the browser", () => {
	const look = (languages: string) => {
		const { lang, look } = viewerFor(null, languages);
		return [lang, look];
	};
	expect(look("de-DE,de;q=0.9,en;q=0.8")).toEqual(["de", "susi"]);
	expect(look("tr-TR,tr;q=0.9")).toEqual(["tr", "burak"]);
	expect(look("en-US,de;q=0.5")).toEqual(["tr", "susi"]);
	expect(look("")).toEqual(["tr", "susi"]);
});

test("afterwards it follows the person", () => {
	expect(viewerFor("burak", "de")).toEqual({
		person: "burak",
		lang: "tr",
		look: "burak",
	});
	expect(viewerFor("susi", "tr").lang).toBe("de");
});
