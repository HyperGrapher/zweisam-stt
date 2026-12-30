export type Lang = "tr" | "de";

/** All text on screen, in both languages. The wording comes from the mockups. */
const tr = {
	appName: "Zweisam",
	notFound: "Bu sayfa yok.",
	failed: "Bir şeyler ters gitti.",
	tryAgain: "Tekrar dene",
};

/** Every language has exactly the Turkish keys, checked by the compiler. */
export type Copy = Readonly<typeof tr>;

const de: Copy = {
	appName: "Zweisam",
	notFound: "Diese Seite gibt es nicht.",
	failed: "Da ist etwas schiefgegangen.",
	tryAgain: "Nochmal versuchen",
};

export const copy: Readonly<Record<Lang, Copy>> = { tr, de };
