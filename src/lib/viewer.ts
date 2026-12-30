import { langOf, type Person } from "../../convex/lib/person";
import type { Lang } from "./copy";

export interface Viewer {
	/** Who is signed in, or `null`. */
	person: Person | null;
	lang: Lang;
	/** Whose colour the page takes. */
	look: Person;
}

/**
 * Language and colour of the page. Until we know who it is, they follow the
 * browser: German for German, otherwise Turkish. Turquoise for Turkish,
 * otherwise tulip red.
 */
export function viewerFor(person: Person | null, acceptLanguage = ""): Viewer {
	if (person) return { person, lang: langOf(person), look: person };
	const first = acceptLanguage.trim().slice(0, 2).toLowerCase();
	return {
		person,
		lang: first === "de" ? "de" : "tr",
		look: first === "tr" ? "burak" : "susi",
	};
}
