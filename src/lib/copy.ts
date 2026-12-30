export type Lang = "tr" | "de";

// "0'ı, 1'i, 2'si ...", by how the last digit is spoken.
const TURKISH_ENDING = [
	"ı",
	"i",
	"si",
	"ü",
	"ü",
	"i",
	"sı",
	"si",
	"i",
	"u",
] as const;
// 10, 20, 30 ... by the word for the ten.
const TURKISH_TENS = [
	"ı",
	"u",
	"si",
	"u",
	"ı",
	"si",
	"ı",
	"i",
	"i",
	"ı",
] as const;
/** By the last word of the number when it is spoken. */
function turkishEnding(number: number): string {
	if (number % 10 !== 0 || number === 0) return TURKISH_ENDING[number % 10];
	if (number % 100 !== 0) return TURKISH_TENS[(number / 10) % 10];
	if (number % 1000 !== 0) return "ü"; // yüz
	return number % 1_000_000 === 0 ? "u" : "i"; // milyon, bin
}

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
	chat: "Sohbet",
	emptyTitle: "İlk mesajı sen yaz",
	emptyText: "Türkçe yaz ya da konuş, Susi Almanca okusun.",

	write: "Türkçe yaz",
	cancel: "Vazgeç",
	translate: "Çevir",
	fullScreen: "Tam ekran düzenle",
	shrink: "Küçült",
	editText: "Metni düzenle",
	words: (count: number) => `${count.toLocaleString("tr")} kelime`,
	tooLong: "En fazla 8.000 karakter çevirebilirim.",
	discarded: "Yazı silindi",
	undo: "Geri al",

	speak: "Konuş",
	listening: "Dinliyorum",
	secondsLeft: (seconds: number) => `${seconds} saniye kaldı`,
	done: "Bitir",
	writingDown: "Yazıya dökülüyor",
	voiceStays: "Sesin telefonundan çıkmıyor.",
	written: (done: string, total: string) =>
		`${total} sürenin ${done}'${turkishEnding(Number(done.slice(-2)))} yazıldı`,
	checkText: "Yazıyı kontrol et",
	speakAgain: "Yeniden konuş",
	speakMore: "Konuşarak ekle",
	modelLoading: "Türkçe konuşma modeli iniyor",
	modelReady: "Türkçe konuşma modeli hazır",
	modelFailed: "Konuşma modeli inmedi",
	modelNote: (size: number) =>
		`${size} MB, sadece bir kez. Bu sırada yazabilirsin.`,
	keepWriting: "Yazarak devam et",
	nothingHeard: "Bir şey duyamadım",
	speakCloser: "Telefona biraz daha yakın konuş.",
	micBlocked: "Mikrofona izin yok",
	micAllow: "Tarayıcı ayarlarından mikrofona izin ver ya da yazarak devam et.",
	micBroken: "Mikrofon açılmadı",
	writingFailed: "Yazıya dökemedim",

	translating: "Almancaya çevriliyor",
	parts: (done: number, total: number) =>
		`${total} bölümden ${done}'${turkishEnding(done)} çevrildi`,

	willRead: "Susi bunu okuyacak",
	engine: "Çevirmen",
	edit: "Düzelt",
	checkBack: "Ne diyor?",
	checkBackTitle: "Türkçesi şöyle:",
	differently: "Başka türlü",
	compare: "Karşılaştır",
	compareTitle: "Hangisi gitsin?",
	take: "Bunu seç",
	copy: "Kopyala",
	copied: "Kopyalandı",
	copyByHand: "Metin seçili, şimdi elle kopyala",
	send: "Gönder",
	sent: "Gönderildi",

	loading: "Yükleniyor",
	offline: "Bağlantı yok. Bağlantı gelince gönderilecek.",
	waiting: "Bekliyor",
	newMessage: "Yeni mesaj",
	otherWhole: "Almancasının tamamı",
	otherShort: "Almancasını kısalt",
	copyTranslation: "Çeviriyi kopyala",
	copyBoth: "İki dilde kopyala",
	good: "Güzel çeviri",
	odd: "Kulağa tuhaf geliyor",

	translateFailed: "Çeviri olmadı. Yazın duruyor.",
	tryWith: { gemma: "Gemma ile dene", deepl: "DeepL ile dene" },
	usedUp: {
		gemma: "Gemma'nın bugünkü ücretsiz hakkı doldu. Şimdi DeepL çeviriyor.",
		deepl: "DeepL'in ücretsiz hakkı doldu. Şimdi Gemma çeviriyor.",
	},

	settings: "Ayarlar",
	back: "Geri",
	names: "İsimler ve sözler",
	namesIntro: "Konuşma tanıma ve çeviri bu sözleri tanır.",
	add: "Ekle",
	turkish: "Türkçe",
	german: "Almanca",
	note: "Not (isteğe bağlı)",
	save: "Kaydet",
	delete: "Sil",
	wordDeleted: "Söz silindi",
	listFull: "Liste dolu. En fazla 200 söz olabilir.",
	notSaved: "Kaydedilemedi",
	noNames: "Henüz söz yok",
	noNamesText:
		"Birbirinize taktığınız isimleri ekle, çeviri onları doğru yazsın.",
	whoTranslates: "Mesajlarımı kim çevirsin?",
	whoIsBetter: "Hangisi daha iyi çeviriyor?",
	score: (good: number, odd: number) => `${good} güzel, ${odd} tuhaf`,
	quota: (used: number, limit: number) =>
		`DeepL hakkı: ${limit.toLocaleString("tr")} karakterin ${used.toLocaleString("tr")}'${turkishEnding(used)} kullanıldı`,
	speech: "Konuşma tanıma",
	speedTest: "Hız testi",
	speed: (seconds: string) =>
		`10 saniyelik konuşma ${seconds} saniyede yazıldı`,
	testing: "Test ediliyor",
	speechMissing: "Önce sohbette mikrofona dokun.",
	myPhoto: "Fotoğrafım",
	choosePhoto: "Fotoğraf seç",
	changePhoto: "Değiştir",
	removePhoto: "Kaldır",
	adjustPhoto: "Fotoğrafı ayarla",
	zoom: "Yakınlaştır",
	photoFailed: "Fotoğraf kaydedilemedi",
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
	chat: "Chat",
	emptyTitle: "Schreib die erste Nachricht",
	emptyText: "Schreib oder sprich Deutsch, Burak liest es auf Türkisch.",

	write: "Schreib auf Deutsch",
	cancel: "Abbrechen",
	translate: "Übersetzen",
	fullScreen: "In voller Höhe bearbeiten",
	shrink: "Verkleinern",
	editText: "Text bearbeiten",
	words: (count) =>
		count === 1 ? "1 Wort" : `${count.toLocaleString("de")} Wörter`,
	tooLong: "Ich kann höchstens 8.000 Zeichen übersetzen.",
	discarded: "Text gelöscht",
	undo: "Rückgängig",

	speak: "Sprechen",
	listening: "Ich höre zu",
	secondsLeft: (seconds) =>
		seconds === 1 ? "Noch 1 Sekunde" : `Noch ${seconds} Sekunden`,
	done: "Fertig",
	writingDown: "Wird aufgeschrieben",
	voiceStays: "Deine Stimme bleibt auf dem Handy.",
	written: (done, total) => `${done} von ${total} aufgeschrieben`,
	checkText: "Text prüfen",
	speakAgain: "Neu aufnehmen",
	speakMore: "Weitersprechen",
	modelLoading: "Deutsches Sprachmodell wird geladen",
	modelReady: "Deutsches Sprachmodell ist bereit",
	modelFailed: "Das Sprachmodell konnte nicht geladen werden",
	modelNote: (size) => `${size} MB, nur einmal. Du kannst solange schreiben.`,
	keepWriting: "Lieber schreiben",
	nothingHeard: "Ich habe nichts gehört",
	speakCloser: "Sprich etwas näher am Handy.",
	micBlocked: "Kein Zugriff aufs Mikrofon",
	micAllow:
		"Erlaube das Mikrofon in den Browser-Einstellungen oder schreib einfach.",
	micBroken: "Das Mikrofon geht gerade nicht",
	writingFailed: "Das Aufschreiben hat nicht geklappt",

	translating: "Wird ins Türkische übersetzt",
	parts: (done, total) => `${done} von ${total} Abschnitten übersetzt`,

	willRead: "Das liest Burak",
	engine: "Übersetzer",
	edit: "Ändern",
	checkBack: "Was steht da?",
	checkBackTitle: "Auf Deutsch heißt das:",
	differently: "Anders sagen",
	compare: "Vergleichen",
	compareTitle: "Welche soll raus?",
	take: "Diese nehmen",
	copy: "Kopieren",
	copied: "Kopiert",
	copyByHand: "Text ist markiert, jetzt von Hand kopieren",
	send: "Senden",
	sent: "Gesendet",

	loading: "Wird geladen",
	offline: "Keine Verbindung. Wird gesendet, sobald du online bist.",
	waiting: "Wartet",
	newMessage: "Neue Nachricht",
	otherWhole: "Türkisch ganz zeigen",
	otherShort: "Türkisch kürzen",
	copyTranslation: "Übersetzung kopieren",
	copyBoth: "Beide Sprachen kopieren",
	good: "Klingt gut",
	odd: "Klingt komisch",

	translateFailed: "Die Übersetzung hat nicht geklappt. Dein Text ist noch da.",
	tryWith: { gemma: "Mit Gemma versuchen", deepl: "Mit DeepL versuchen" },
	usedUp: {
		gemma:
			"Gemmas Gratis-Kontingent ist für heute aufgebraucht. Jetzt übersetzt DeepL.",
		deepl: "DeepLs Gratis-Kontingent ist aufgebraucht. Jetzt übersetzt Gemma.",
	},

	settings: "Einstellungen",
	back: "Zurück",
	names: "Namen und Wörter",
	namesIntro: "Spracherkennung und Übersetzung kennen diese Wörter.",
	add: "Hinzufügen",
	turkish: "Türkisch",
	german: "Deutsch",
	note: "Notiz (optional)",
	save: "Speichern",
	delete: "Löschen",
	wordDeleted: "Eintrag gelöscht",
	listFull: "Die Liste ist voll. Mehr als 200 Wörter gehen nicht.",
	notSaved: "Konnte nicht gespeichert werden",
	noNames: "Noch keine Wörter",
	noNamesText:
		"Trag eure Kosenamen ein, damit die Übersetzung sie richtig schreibt.",
	whoTranslates: "Wer übersetzt meine Nachrichten?",
	whoIsBetter: "Wer übersetzt besser?",
	score: (good, odd) => `${good} gut, ${odd} komisch`,
	quota: (used, limit) =>
		`DeepL: ${used.toLocaleString("de")} von ${limit.toLocaleString("de")} Zeichen verbraucht`,
	speech: "Spracherkennung",
	speedTest: "Tempo testen",
	speed: (seconds) =>
		`10 Sekunden Sprache in ${seconds} Sekunden aufgeschrieben`,
	testing: "Wird getestet",
	speechMissing: "Tipp zuerst im Chat aufs Mikrofon.",
	myPhoto: "Mein Foto",
	choosePhoto: "Foto auswählen",
	changePhoto: "Ändern",
	removePhoto: "Entfernen",
	adjustPhoto: "Foto anpassen",
	zoom: "Vergrößern",
	photoFailed: "Das Foto konnte nicht gespeichert werden",
};

export const copy: Readonly<Record<Lang, Copy>> = { tr, de };
