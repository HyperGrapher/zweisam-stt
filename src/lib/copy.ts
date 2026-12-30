export type Lang = "tr" | "de";

/** All text on screen, in both languages. The wording comes from the mockups. */
const tr = {
	appName: "Zweisam",
	notFound: "Bu sayfa yok.",
	failed: "Bir şeyler ters gitti.",
	tryAgain: "Tekrar dene",

	signInTitle: "Tekrar hoş geldin",
	email: "E-posta",
	password: "Şifre",
	showPassword: "Şifreyi göster",
	hidePassword: "Şifreyi gizle",
	signIn: "Giriş yap",
	signingIn: "Giriş yapılıyor",
	signInWrong: "E-posta veya şifre yanlış.",
	signInLocked: "Çok fazla deneme oldu. 15 dakika sonra tekrar dene.",
	signOut: "Çıkış yap",

	partner: "Susi",
	reading: "Türkçe okuyorsun",
};

/** Every language has exactly the Turkish keys, checked by the compiler. */
export type Copy = Readonly<typeof tr>;

const de: Copy = {
	appName: "Zweisam",
	notFound: "Diese Seite gibt es nicht.",
	failed: "Da ist etwas schiefgegangen.",
	tryAgain: "Nochmal versuchen",

	signInTitle: "Schön, dass du da bist",
	email: "E-Mail",
	password: "Passwort",
	showPassword: "Passwort zeigen",
	hidePassword: "Passwort verbergen",
	signIn: "Anmelden",
	signingIn: "Wird angemeldet",
	signInWrong: "E-Mail oder Passwort stimmt nicht.",
	signInLocked: "Zu viele Versuche. Probier es in 15 Minuten noch einmal.",
	signOut: "Abmelden",

	partner: "Burak",
	reading: "Du liest auf Deutsch",
};

export const copy: Readonly<Record<Lang, Copy>> = { tr, de };
