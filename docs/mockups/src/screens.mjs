// Source of the mockups. `node docs/mockups/src/build.mjs` writes the HTML files next to this folder.
const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const I = {
  mic: s => svg('<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4"/>', s),
  gear: s => svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', s),
  back: s => svg('<path d="m15 5-7 7 7 7"/>', s), next: s => svg('<path d="m9 5 7 7-7 7"/>', s),
  send: s => svg('<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z"/>', s),
  copy: s => svg('<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>', s),
  check: s => svg('<path d="m5 13 4 4L19 7"/>', s), x: s => svg('<path d="M6 6l12 12M18 6 6 18"/>', s),
  pen: s => svg('<path d="M4 20h4L19 9l-4-4L4 16z"/>', s), plus: s => svg('<path d="M12 5v14M5 12h14"/>', s),
  up: s => svg('<path d="M7 11v9H3v-9zM7 11l4-8c2 0 3 1 3 3v4h5a2 2 0 0 1 2 2l-2 6a2 2 0 0 1-2 2H7"/>', s),
  odd: s => svg('<circle cx="12" cy="12" r="9"/><path d="M8 16c2-2 6 1 8-1M9 9h.01M15 9h.01"/>', s),
  bell: s => svg('<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4"/>', s),
  share: s => svg('<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8"/>', s), home: s => svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>', s),
  chat: s => svg('<path d="M4 5h16v11H9l-5 4z"/>', s), tag: s => svg('<path d="M4 6h16M4 12h16M4 18h9"/>', s), grow: s => svg('<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/>', s), shrink: s => svg('<path d="M20 10h-6V4M14 10l6-6M4 14h6v6M10 14l-6 6"/>', s),
  out: s => svg('<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9"/>', s),
};
export const logo = (s = 34) => `<svg width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true"><path d="M15 5a12 12 0 1 0-6 22.4L8 34l7-5a12 12 0 0 0 0-24z" fill="#0b6e79"/><path d="M25 9a12 12 0 1 1 6 22.4L32 38l-7-5a12 12 0 0 1 0-24z" fill="#bf3c2c" fill-opacity=".88"/></svg>`;

const L = {
  b: { me: "Burak", other: "Susi", cls: "burak", lang: "tr",
    hi: "Tekrar hoş geldin", mail: "E-posta", pass: "Şifre", login: "Giriş yap", logging: "Giriş yapılıyor", bad: "E-posta veya şifre yanlış.", lock: "Çok fazla deneme oldu. 15 dakika sonra tekrar dene.",
    read: "Türkçe okuyorsun", settings: "Ayarlar", back: "Geri", today: "Bugün", e1: "İlk mesajı sen yaz", e2: "Türkçe yaz ya da konuş, Susi Almanca okusun.",
    ph: "Türkçe yaz", speak: "Konuş", go: "Çevir", cancel: "Vazgeç", listen: "Dinliyorum", done: "Bitir", trans: "Yazıya dökülüyor", stay: "Sesin telefonundan çıkmıyor.",
    check: "Yazıyı kontrol et", redo: "Yeniden konuş", tring: "Almancaya çevriliyor", will: "Susi bunu okuyacak", edit: "Düzelt", ask: "Ne diyor?", askL: "Türkçesi şöyle:", other2: "Başka türlü", cmp: "Karşılaştır", cmpL: "Hangisi gitsin?", take: "Bunu seç",
    copy: "Kopyala", copied: "Kopyalandı", send: "Gönder", engine: "Çevirmen", err: "Çeviri olmadı. Yazın duruyor.", again: "Tekrar dene", viaD: "DeepL ile dene", lim: "Gemma'nın bugünkü ücretsiz hakkı doldu. Şimdi DeepL çeviriyor.",
    off: "Bağlantı yok. Bağlantı gelince gönderilecek.", wait: "Bekliyor", cT: "Çeviriyi kopyala", cB: "İki dilde kopyala", good: "Güzel çeviri", odd: "Kulağa tuhaf geliyor", newer: "Yeni mesaj",
    dl: "Türkçe konuşma modeli iniyor", dl2: "31 MB, sadece bir kez. Bu sırada yazabilirsin.", dlp: "19 / 31 MB", noMic: "Mikrofona izin yok", noMic2: "Tarayıcı ayarlarından mikrofona izin ver ya da yazarak devam et.", noHear: "Bir şey duyamadım", noHear2: "Telefona biraz daha yakın konuş.", write: "Yazarak devam et",
    names: "İsimler ve sözler", namesI: "Konuşma tanıma ve çeviri bu sözleri tanır.", add: "Ekle", tr: "Türkçe", de: "Almanca", note: "Not (isteğe bağlı)", save: "Kaydet", none: "Henüz söz yok", none2: "Birbirinize taktığınız isimleri ekle, çeviri onları doğru yazsın.", noteX: "Sadece Susi için",
    def: "Mesajlarımı kim çevirsin?", which: "Hangisi daha iyi çeviriyor?", scoreI: "İkinizin verdiği notlar", okN: "güzel", oddN: "tuhaf", quota: "DeepL hakkı: 1.000.000 karakterin 12.480'i kullanıldı", notif: "Yeni mesaj bildirimi", speech: "Konuşma tanıma", speed: "Hız testi", speedR: "10 saniyelik konuşma 4,2 saniyede yazıldı", signout: "Çıkış yap",
    inst: "Zweisam'ı ana ekrana ekle", instS: ["Chrome menüsünü aç", "\"Uygulamayı yükle\" seç", "Zweisam'ı oradan aç"], instB: "Yükle", later: "Şimdi değil", ntf: "Yeni mesaj gelince haber verelim mi?", ntf2: "Kilit ekranında mesajın içeriği görünmez.", ntfB: "Bildirimleri aç", ntfNo: "Bildirimler kapalı. Telefonun ayarlarından açabilirsin.", chat: "Sohbet",
    full: "Tam ekran düzenle", shrink: "Küçült", editT: "Metni düzenle", count: "85 kelime", moreV: "Konuşarak ekle", moreO: "Almancasının tamamı", lessO: "Almancasını kısalt", part: "3 bölümden 2'si çevrildi", wrote: "3:10 sürenin 2:40'ı yazıldı",
    draft: "Ararım canım, sekiz gibi. Seni çok özledim.", heard: "Ararım canım sekiz gibi, seni çok özledim.", gem: "Ich ruf dich an, Schatz, so gegen acht. Ich vermisse dich sehr.", dee: "Ich rufe dich an, mein Liebling, gegen acht Uhr. Ich vermisse dich sehr.", bk: "Seni ararım canım, sekiz gibi. Seni çok özlüyorum." },
  s: { me: "Susi", other: "Burak", cls: "susi", lang: "de",
    hi: "Schön, dass du da bist", mail: "E-Mail", pass: "Passwort", login: "Anmelden", logging: "Wird angemeldet", bad: "E-Mail oder Passwort stimmt nicht.", lock: "Zu viele Versuche. Probier es in 15 Minuten noch einmal.",
    read: "Du liest auf Deutsch", settings: "Einstellungen", back: "Zurück", today: "Heute", e1: "Schreib die erste Nachricht", e2: "Schreib oder sprich Deutsch, Burak liest es auf Türkisch.",
    ph: "Schreib auf Deutsch", speak: "Sprechen", go: "Übersetzen", cancel: "Abbrechen", listen: "Ich höre zu", done: "Fertig", trans: "Wird aufgeschrieben", stay: "Deine Stimme bleibt auf dem Handy.",
    check: "Text prüfen", redo: "Neu aufnehmen", tring: "Wird ins Türkische übersetzt", will: "Das liest Burak", edit: "Ändern", ask: "Was steht da?", askL: "Auf Deutsch heißt das:", other2: "Anders sagen", cmp: "Vergleichen", cmpL: "Welche soll raus?", take: "Diese nehmen",
    copy: "Kopieren", copied: "Kopiert", send: "Senden", engine: "Übersetzer", err: "Die Übersetzung hat nicht geklappt. Dein Text ist noch da.", again: "Nochmal versuchen", viaD: "Mit DeepL versuchen", lim: "Gemmas Gratis-Kontingent ist für heute aufgebraucht. Jetzt übersetzt DeepL.",
    off: "Keine Verbindung. Wird gesendet, sobald du online bist.", wait: "Wartet", cT: "Übersetzung kopieren", cB: "Beide Sprachen kopieren", good: "Klingt gut", odd: "Klingt komisch", newer: "Neue Nachricht",
    dl: "Deutsches Sprachmodell wird geladen", dl2: "32 MB, nur einmal. Du kannst solange schreiben.", dlp: "20 / 32 MB", noMic: "Kein Zugriff aufs Mikrofon", noMic2: "Erlaube das Mikrofon in den Browser-Einstellungen oder schreib einfach.", noHear: "Ich habe nichts gehört", noHear2: "Sprich etwas näher am Handy.", write: "Lieber schreiben",
    names: "Namen und Wörter", namesI: "Spracherkennung und Übersetzung kennen diese Wörter.", add: "Hinzufügen", tr: "Türkisch", de: "Deutsch", note: "Notiz (optional)", save: "Speichern", none: "Noch keine Wörter", none2: "Trag eure Kosenamen ein, damit die Übersetzung sie richtig schreibt.", noteX: "Nur für Susi",
    def: "Wer übersetzt meine Nachrichten?", which: "Wer übersetzt besser?", scoreI: "Eure Bewertungen", okN: "gut", oddN: "komisch", quota: "DeepL: 12.480 von 1.000.000 Zeichen verbraucht", notif: "Bei neuer Nachricht melden", speech: "Spracherkennung", speed: "Tempo testen", speedR: "10 Sekunden Sprache in 1,1 Sekunden aufgeschrieben", signout: "Abmelden",
    inst: "Zweisam auf den Home-Bildschirm", instS: ["Tippe in Safari auf Teilen", "Wähle „Zum Home-Bildschirm“", "Öffne Zweisam dort und melde dich an"], instB: "", later: "Nicht jetzt", ntf: "Bei neuen Nachrichten Bescheid sagen?", ntf2: "Auf dem Sperrbildschirm steht nicht, was in der Nachricht steht.", ntfB: "Benachrichtigungen einschalten", ntfNo: "Benachrichtigungen sind aus. Du kannst sie in den Handy-Einstellungen einschalten.", chat: "Chat",
    full: "In voller Höhe bearbeiten", shrink: "Verkleinern", editT: "Text bearbeiten", count: "137 Wörter", moreV: "Weitersprechen", moreO: "Türkisch ganz zeigen", lessO: "Türkisch kürzen", part: "2 von 3 Abschnitten übersetzt", wrote: "2:40 von 3:10 aufgeschrieben",
    draft: "Super, dann koch ich vorher. Ich freu mich auf dich!", heard: "Super dann koch ich vorher, ich freu mich auf dich.", gem: "Harika, o zaman önce yemeği yaparım. Seninle konuşmayı iple çekiyorum!", dee: "Harika, o zaman önceden yemek yaparım. Seni görmek için sabırsızlanıyorum!", bk: "Super, dann mache ich vorher das Essen. Ich kann es kaum erwarten, mit dir zu reden!" },
};
const longText = {
  tr: ["Günaydın canım! Dün akşam anlatamadım, şimdi uzun uzun anlatayım. Sabah erkenden pazara gittim, portakallar tam mevsiminde, tezgâhlar rengârenkti. Yaşlı bir amca bana üç portakal hediye etti, \u201csevdiğine götür\u201d dedi. Ben de \u201co biraz uzakta\u201d dedim, güldü.",
    "Sonra nehrin kenarında yürüdüm. Hava o kadar güzeldi ki montumu çıkardım. Aklıma planımız geldi: birlikte o küçük kahvaltıcıya gidecektik. Bu yaz kesin gidiyoruz, söz.",
    "Akşam da mercimek çorbası yaptım. Tarifini yazdım, sana da göndereceğim. Bir de şunu sormak istiyordum: haftaya hangi gün daha rahatsın? Uzun uzun konuşalım, acelemiz olmasın."],
  de: ["Guten Morgen, Schatz! Gestern Abend kam ich nicht dazu, deshalb erzähle ich es dir jetzt in Ruhe. Ich war ganz früh auf dem Markt, die Orangen sind gerade richtig reif und die Stände waren kunterbunt. Ein älterer Herr hat mir drei Orangen geschenkt und gesagt: \u201eBring sie deinem Schatz.\u201c Ich meinte: \u201eMein Schatz ist ein bisschen weit weg\u201c, da hat er gelacht.",
    "Danach bin ich am Fluss entlangspaziert. Das Wetter war so schön, dass ich die Jacke ausgezogen habe. Da fiel mir unser Plan wieder ein: Wir wollten doch zusammen in das kleine Frühstückslokal. Diesen Sommer gehen wir ganz bestimmt hin, versprochen.",
    "Abends habe ich Linsensuppe gekocht. Das Rezept habe ich aufgeschrieben, ich schicke es dir auch. Und noch eine Frage: An welchem Tag passt es dir nächste Woche besser? Lass uns mal ganz in Ruhe reden."],
};
const other = p => p === "b" ? "s" : "b";
const own = t => longText[t.lang].join("\n\n"), theirs = t => longText[t.lang === "tr" ? "de" : "tr"].join("\n\n");
const talk = [
  ["b", "Günaydın! İyi uyudun mu?", "Guten Morgen! Hast du gut geschlafen?", "08:12", 0],
  ["s", "Evet, çok iyi. Burada şu an kar yağıyor.", "Ja, sehr gut. Hier schneit es gerade.", "08:20", 1],
  ["b", "Ne güzel! Bir fotoğraf çeksene.", "Wie schön! Mach doch mal ein Foto.", "08:21", 1],
  ["s", "Hava aydınlanınca çekerim. Bu akşam arar mısın?", "Mach ich, wenn es heller ist. Rufst du heute Abend an?", "08:24", 0],
];
const btn = (k, t, go, x = "") => `<button type="button" class="btn ${k}"${go ? ` data-go="${go}"` : ""}${x}>${t}</button>`;
const bubble = (p, [w, tr, de, time, voice], extra = "", cls = "") => {
  const mine = w === p, big = p === "b" ? tr : de, small = p === "b" ? de : tr;
  return `<div class="msg${mine ? " mine" : ""}${cls}" data-go="menu"><p class="big" lang="${p === "b" ? "tr" : "de"}">${big}</p><p class="small" lang="${p === "b" ? "de" : "tr"}">${small}</p><p class="meta">${voice ? I.mic(14) : ""}${extra || time}</p></div>`;
};
const mineNew = (p, t) => p === "b" ? ["b", t.draft, t.gem, "08:27", 1] : ["s", t.gem, t.draft, "08:31", 1];
const theirsNew = p => { const o = p === "b" ? "s" : "b"; return mineNew(o, L[o]); };

const app = (p, inner) => `<div class="app ${L[p].cls}" lang="${L[p].lang}">${inner}</div>`;
const head = t => `<header class="top">${logo(32)}<h1>${t.other}<small>${t.read}</small></h1>${btn("icon", I.gear(), "settings", ` aria-label="${t.settings}"`)}</header>`;
const sub = (t, title, go, right = "") => `<header class="top back">${btn("icon", I.back(), go, ` aria-label="${t.back}"`)}<h1>${title}</h1>${right}</header>`;
const list = (p, rows, more = "") => `<main class="list"><p class="day">${L[p].today}</p>${rows.map(r => bubble(p, r)).join("")}${more}</main>`;
const chatty = (p, n = 4) => list(p, talk.slice(4 - n));
// the click-through page shows the conversation behind the dock, the M2 page an empty one
export const opts = { filled: false };
const none = t => opts.filled ? chatty(t.lang === "tr" ? "b" : "s", 3) : blank(t);
const blank = t => `<main class="list"><div class="empty">${logo(56)}<b>${t.e1}</b><p>${t.e2}</p></div></main>`;

const idle = t => `<footer class="dock"><div class="row"><button type="button" class="field ph grow" data-go="typing" style="text-align:left;cursor:text">${t.ph}</button><button type="button" class="mic" data-go="recording" aria-label="${t.speak}">${I.mic(26)}</button></div></footer>`;
const typing = (t, text = t.draft, top = "") => `<footer class="dock up">${top}<div class="box"><textarea class="field on" rows="${text.length > 200 ? 6 : 3}" aria-label="${t.ph}">${text}</textarea><button type="button" class="btn icon expand" data-go="editor" aria-label="${t.full}" title="${t.full}">${I.grow(20)}</button></div><div class="row">${btn("ghost", t.cancel, "chat")}<span class="grow"></span>${btn("primary", t.go, text.length > 200 ? "translating-long" : "translating")}</div></footer>`;
const seg = (on, dead) => `<div class="seg" role="group" aria-label="Gemma / DeepL"><button type="button" aria-pressed="${on === "g"}"${dead ? ' aria-disabled="true"' : ' data-go="preview"'}>Gemma</button><button type="button" aria-pressed="${on === "d"}" data-go="preview-deepl">DeepL</button></div>`;
const orig = t => `<div class="orig"><span lang="${t.lang}">${t.draft}</span>${btn("ghost", I.pen(18) + t.edit, "typing")}</div>`;
const preview = (t, e, o = {}) => `<footer class="dock up">${o.top || ""}<div class="row" style="justify-content:space-between"><span class="lab">${t.will}</span>${seg(e, o.dead)}</div>
<p class="trans" lang="${t.lang === "tr" ? "de" : "tr"}">${e === "g" ? t.gem : t.dee}</p>${o.back ? `<div class="backbox"><span class="lab">${t.askL}</span>${t.bk}</div>` : ""}${orig(t)}
<div class="tools">${o.back ? "" : btn("ghost", t.ask, "check-back")}${btn("ghost", t.other2, "translating")}${btn("ghost", t.cmp, "compare")}</div>
<div class="row">${btn("outline", I.copy(20) + t.copy, "copied")}${btn("primary grow", I.send(20) + t.send, "sent")}</div></footer>`;
const editor = (t, kb) => `<header class="top back">${btn("icon", I.shrink(), "typing-long", ` aria-label="${t.shrink}" title="${t.shrink}"`)}<h1>${t.editT}<small>${t.count}</small></h1></header><textarea class="full" aria-label="${t.editT}"${kb ? ' data-cursor' : ""}>${own(t)}</textarea>
<footer class="dock"><div class="row">${btn("ghost", I.mic(20) + t.moreV, "recording")}<span class="grow"></span>${btn("primary", t.go, "translating-long")}</div></footer>${kb ? keyboard : ""}`;
// stands for the phone's own keyboard. Not part of the app
const keyboard = `<div class="kb" aria-hidden="true">${["qwertyuıop", "asdfghjkl", "zxcvbnm"].map(l => `<div>${[...l].map(c => `<i>${c}</i>`).join("")}</div>`).join("")}<div><i class="sp"></i></div></div>`;
const previewLong = t => `<footer class="dock up tall"><div class="row" style="justify-content:space-between"><span class="lab">${t.will}</span>${seg("g", 1)}</div>
<div class="scroll" tabindex="0"><p class="trans long" lang="${t.lang === "tr" ? "de" : "tr"}">${theirs(t)}</p></div><div class="orig"><span class="one" lang="${t.lang}">${own(t)}</span>${btn("ghost", I.pen(18) + t.edit, "editor")}</div>
<div class="tools">${btn("ghost", t.ask, "")}${btn("ghost", t.other2, "translating-long")}${btn("ghost", t.cmp, "")}</div>
<div class="row">${btn("outline", I.copy(20) + t.copy, "")}${btn("primary grow", I.send(20) + t.send, "chat-long")}</div></footer>`;
// the reader's own language is always whole, the other one starts short. open: the other language is open
const longMsg = (p, author, open) => { const t = L[p]; return `<div class="msg long${author === p ? " mine" : ""}"><p class="big" lang="${t.lang}">${own(t)}</p><p class="small${open ? "" : " cut"}" lang="${t.lang === "tr" ? "de" : "tr"}">${theirs(t)}</p><button type="button" class="more" aria-expanded="${!!open}" data-more="${t.moreO}" data-less="${t.lessO}">${open ? t.lessO : t.moreO}</button><p class="meta">${I.mic(14)}08:40</p></div>`; };
const loading = (t, label, note = "") => `<footer class="dock up"><div class="row"><span class="spin"></span><b>${label}</b></div>${note}</footer>`;
const wave = [18, 40, 66, 34, 80, 100, 58, 30, 72, 92, 46, 24, 60, 84, 38, 20, 52, 76, 44, 22].map(h => `<i style="--h:${h}"></i>`).join("");
const problem = (t, a, b, acts) => `<footer class="dock up"><div class="note bad"><b>${a}</b>${b ? `<br>${b}` : ""}</div><div class="row">${acts}</div></footer>`;

const sign = (t, o = {}) => `<main class="sign"><div class="brand">${logo(40)}Zweisam</div><h1>${t.hi}</h1>${o.note ? `<p class="note bad" role="alert">${o.note}</p>` : ""}
<label>${t.mail}<input class="field" type="email" value="${t.me.toLowerCase()}@example.com"></label><label>${t.pass}<input class="field" type="password" value="sample-only"></label>
${btn("primary wide", (o.busy ? '<span class="spin"></span>' : "") + (o.busy ? t.logging : t.login), o.busy || o.lock ? "" : "empty", o.busy || o.lock ? ' aria-disabled="true"' : "")}</main>`;

const words = [["aşkım", "mein Schatz", 1], ["canım", "Liebling", 0], ["Susi", "Susi", 0], ["Çukurova", "Çukurova", 0]];
const names = (t, rows = true) => sub(t, t.names, "settings", rows ? btn("icon", I.plus(), "names-add", ` aria-label="${t.add}"`) : "") + `<main class="page">${rows ? `<p class="intro">${t.namesI}</p><div class="rows">${words.map(([a, b, n]) => `<button type="button" data-go="names-add"><span class="grow"><b lang="tr">${a}</b><small lang="de">${b}${n ? ` · ${t.noteX}` : ""}</small></span>${I.pen(18)}</button>`).join("")}</div>` : `<div class="empty"><b>${t.none}</b><p>${t.none2}</p>${btn("primary", I.plus(20) + t.add, "names-add")}</div>`}</main>`;
const score = (t, n, ok, odd) => `<div class="score"><div class="row"><b>${n}</b><span>${ok} ${t.okN}, ${odd} ${t.oddN}</span></div><div class="bar" style="width:100%"><i style="--w:${Math.round(100 * ok / (ok + odd))}%"></i></div></div>`;
const settingsBody = (t, off) => `<main class="page"><section class="group"><h2>${t.def}</h2><div>${seg("g")}</div></section>
<section class="group"><h2>${t.which}</h2><div class="rows">${score(t, "Gemma", 18, 3)}${score(t, "DeepL", 15, 2)}</div><p class="intro" style="font-size:14px">${t.quota}</p></section>
<div class="rows"><button type="button" data-go="names"><b class="grow">${t.names}</b>${I.next(20)}</button><div><b class="grow">${t.notif}</b><span class="switch${off ? " off" : ""}" role="switch" aria-checked="${!off}" aria-label="${t.notif}"></span></div><button type="button"><span class="grow"><b>${t.speech}</b><small>${t.speedR}</small></span><span class="btn ghost" style="padding:0">${t.speed}</span></button></div>
${off ? `<p class="note warn">${t.ntfNo}</p>` : ""}${btn("outline wide", I.out(20) + t.signout, "sign-in")}</main>`;
const side = (t, on) => `<nav class="side"><div class="brand">${logo(34)}Zweisam</div>${[["chat", t.chat, I.chat()], ["names", t.names, I.tag()], ["settings", t.settings, I.gear()]].map(([k, l, i]) => `<button type="button"${k === on ? ' aria-current="page"' : ""}>${i}${l}</button>`).join("")}<button type="button" class="foot">${I.out()}${t.signout}</button></nav>`;
const sheet = (h, b) => `<div class="veil"><section class="sheet"><h2>${h}</h2>${b}</section></div>`;

// [id, what it shows, render(p, t)]
export const groups = [
  ["m1", "M1 Sign-in", "sign-in.html", [
    ["sign-in", "Sign-in. The page language follows the browser until we know who it is.", (p, t) => sign(t)],
    ["sign-in-busy", "Loading: button shows progress and can't be pressed twice.", (p, t) => sign(t, { busy: 1 })],
    ["sign-in-error", "Error: same words for a wrong email and a wrong password.", (p, t) => sign(t, { note: t.bad })],
    ["sign-in-locked", "Paused after 5 wrong tries.", (p, t) => sign(t, { note: t.lock, lock: 1 })],
  ]],
  ["m2", "M2 Write, translate, copy", "write-translate.html", [
    ["empty", "Empty. In M2 this is always the background, because messages arrive in M3.", (p, t) => head(t) + blank(t) + idle(t)],
    ["typing", "Typing or editing. The dock rises and the field grows up to 6 lines.", (p, t) => head(t) + none(t) + typing(t)],
    ["typing-long", "Long text in the small box: it stops at 6 lines and scrolls. The corner button opens the editor.", (p, t) => head(t) + none(t) + typing(t, own(t))],
    ["editor", "Full-height editor. The corner button at the top makes it small again and keeps the text. The microphone arrives in M4.", (p, t) => editor(t)],
    ["editor-keyboard", "The same with the phone's keyboard open: the bar with the translate button sits on top of it.", (p, t) => editor(t, 1)],
    ["translating", "Loading: the original stays visible.", (p, t) => head(t) + none(t) + loading(t, t.tring, `<p class="intro">${t.draft}</p>`)],
    ["preview", "Preview from Gemma, with the switch.", (p, t) => head(t) + none(t) + preview(t, "g")],
    ["translating-long", "Loading a long text, with progress when it is translated in parts.", (p, t) => head(t) + none(t) + loading(t, t.tring, `<div class="bar" role="progressbar" aria-valuenow="67" aria-valuemin="0" aria-valuemax="100"><i style="--w:67%"></i></div><p class="intro">${t.part}</p>`)],
    ["preview-long", "Preview of a long text: only the translation scrolls, the buttons stay in place.", (p, t) => head(t) + none(t) + previewLong(t)],
    ["preview-deepl", "Preview from DeepL. Switching back is instant, both results are kept.", (p, t) => head(t) + none(t) + preview(t, "d")],
    ["compare", "Both at once. Picking one returns to the preview.", (p, t) => head(t) + none(t) + `<footer class="dock up"><span class="lab">${t.cmpL}</span>${[["Gemma", t.gem, "preview"], ["DeepL", t.dee, "preview-deepl"]].map(([n, x, g]) => `<div class="opt"><p class="trans" style="font-size:17px" lang="${t.lang === "tr" ? "de" : "tr"}">${x}</p><div class="row"><span class="lab">${n}</span>${btn("outline", t.take, g)}</div></div>`).join("")}</footer>`],
    ["check-back", "Check back: the translation, translated back.", (p, t) => head(t) + none(t) + preview(t, "g", { back: 1 })],
    ["copied", "Copied.", (p, t) => head(t) + `<div class="toast" role="status">${I.check(18)}${t.copied}</div>` + none(t) + preview(t, "g")],
    ["translate-error", "Error: text is kept, two ways on.", (p, t) => head(t) + none(t) + problem(t, t.err, "", btn("outline", t.again, "translating") + btn("primary grow", t.viaD, "preview-deepl"))],
    ["limit", "Free limit reached: the app moves to the other engine and says so.", (p, t) => head(t) + none(t) + preview(t, "d", { dead: 1, top: `<p class="note warn">${t.lim}</p>` })],
  ]],
  ["m3", "M3 Conversation", "conversation.html", [
    ["chat", "The conversation. The reader's own language is always large.", (p, t) => head(t) + chatty(p) + idle(t)],
    ["chat-loading", "Loading.", (p, t) => head(t) + `<main class="list" aria-busy="true"><div class="sk"></div><div class="sk r"></div><div class="sk l"></div><div class="sk r"></div></main>` + idle(t)],
    ["sent", "Just sent. It appears at once and the dock closes.", (p, t) => head(t) + list(p, [...talk.slice(2), mineNew(p, t)]) + idle(t)],
    ["received", "The same moment on the other phone.", (p, t) => head(t) + list(p, [...talk.slice(2), theirsNew(p)]) + idle(t)],
    ["chat-long", "The end of a long message you sent. Your own language is always whole. Only the other one starts short, at 2 lines.", (p, t) => head(t) + `<main class="list">${longMsg(p, p)}</main>` + idle(t)],
    ["received-long", "The same message on the other phone, again whole in the reader's own language.", (p, t) => head(t) + `<main class="list">${longMsg(p, other(p))}</main>` + idle(t)],
    ["received-long-other", "The other language opened. The same button shortens it again.", (p, t) => head(t) + `<main class="list">${longMsg(p, other(p), true)}</main>` + idle(t)],
    ["offline", "No connection: the message waits, dashed, and goes out later.", (p, t) => head(t) + `<p class="note warn" style="margin:10px 12px 0">${t.off}</p>` + list(p, talk.slice(3), bubble(p, mineNew(p, t), t.wait, " waiting")) + idle(t)],
    ["menu", "Tap or long-press a message. The two rating lines show only on messages you received.", (p, t) => head(t) + `<main class="list">${bubble(p, p === "b" ? talk[3] : talk[2], "", " picked")}<div class="menu" role="menu"><button type="button" data-go="chat">${I.copy(20)}${t.cT}</button><button type="button" data-go="chat">${I.copy(20)}${t.cB}</button><hr><button type="button" data-go="chat">${I.up(20)}${t.good}</button><button type="button" data-go="chat">${I.odd(20)}${t.odd}</button></div></main>` + idle(t)],
  ]],
  ["m4", "M4 Voice", "voice.html", [
    ["model-download", "First use: the speech model downloads once.", (p, t) => head(t) + chatty(p, 3) + `<footer class="dock up"><b>${t.dl}</b><div class="bar" role="progressbar" aria-valuenow="62" aria-valuemin="0" aria-valuemax="100"><i style="--w:62%"></i></div><div class="orig"><span>${t.dl2}</span><span style="white-space:nowrap">${t.dlp}</span></div><div class="row">${btn("ghost", t.write, "typing")}</div></footer>`],
    ["recording", "Recording. Bars follow the loudness. Stops by itself after 5 minutes and keeps everything said.", (p, t) => head(t) + chatty(p, 3) + `<footer class="dock up"><p class="center lab">${t.listen}</p><div class="wave" aria-hidden="true">${wave}</div><p class="time">0:06</p><div class="row">${btn("outline", t.cancel, "chat")}${btn("primary grow", I.check(20) + t.done, "transcribing")}</div></footer>`],
    ["transcribing", "Loading: writing down what was said.", (p, t) => head(t) + chatty(p, 3) + loading(t, t.trans, `<p class="intro">${t.stay}</p>`)],
    ["transcribing-long", "After a long recording. Most of it was written down while speaking, so only the rest is left.", (p, t) => head(t) + chatty(p, 3) + loading(t, t.trans, `<div class="bar" role="progressbar" aria-valuenow="84" aria-valuemin="0" aria-valuemax="100"><i style="--w:84%"></i></div><p class="intro">${t.wrote}</p>`)],
    ["edit-heard", "The recognised text, ready to fix. More than 6 lines open in m2/editor straight away.", (p, t) => head(t) + chatty(p, 2) + typing(t, t.heard, `<div class="row" style="justify-content:space-between"><span class="lab">${t.check}</span>${btn("ghost", I.mic(18) + t.redo, "recording")}</div>`)],
    ["nothing-heard", "Error: silence.", (p, t) => head(t) + chatty(p, 3) + problem(t, t.noHear, t.noHear2, btn("outline", t.write, "typing") + btn("primary grow", t.redo, "recording"))],
    ["mic-blocked", "Error: microphone not allowed.", (p, t) => head(t) + chatty(p, 3) + problem(t, t.noMic, t.noMic2, btn("outline", t.again, "recording") + btn("primary grow", t.write, "typing"))],
  ]],
  ["m5", "M5 Names and settings", "names-settings.html", [
    ["settings", "Settings, with the score of both translators.", (p, t) => sub(t, t.settings, "chat") + settingsBody(t)],
    ["names", "Names and words.", (p, t) => names(t)],
    ["names-add", "Add or edit a word.", (p, t) => names(t) + sheet(t.names, `<label>${t.tr}<input class="field" lang="tr" value="aşkım"></label><label>${t.de}<input class="field" lang="de" value="mein Schatz"></label><label>${t.note}<input class="field" value="${t.noteX}"></label><div class="row">${btn("outline", t.cancel, "names")}${btn("primary grow", t.save, "names")}</div>`)],
    ["names-empty", "Empty.", (p, t) => names(t, false)],
  ]],
  ["m6", "M6 Install and notifications", "install-notify.html", [
    ["install", "Shown once in the browser, never inside the installed app. Android gets a button where Chrome offers one.", (p, t) => head(t) + chatty(p, 3) + idle(t) + sheet(t.inst, `<ol class="steps">${t.instS.map((x, i) => `<li><span>${[p === "s" ? I.share(20) : I.gear(20), I.home(20), logo(22)][i]}</span>${x}</li>`).join("")}</ol><div class="row">${btn("outline grow", t.later, "chat")}${t.instB ? btn("primary grow", t.instB, "notify") : ""}</div>`)],
    ["notify", "Asked after the first message, only in the installed app on iPhone.", (p, t) => head(t) + chatty(p, 3) + idle(t) + sheet(t.ntf, `<p>${t.ntf2}</p>${btn("primary wide", I.bell(20) + t.ntfB, "chat")}${btn("ghost wide", t.later, "chat")}`)],
    ["notify-off", "Notifications blocked in the phone's settings.", (p, t) => sub(t, t.settings, "chat") + settingsBody(t, 1)],
  ]],
];
export const desktop = [
  ["desk-chat", "m3", "Desktop conversation with a preview open. The dock floats, 720 px wide.", (p, t) => `<div class="app desk ${t.cls}" lang="${t.lang}">${side(t, "chat")}<div class="main">${list(p, talk.slice(1))}${preview(t, "g")}</div></div>`],
  ["desk-editor", "m2", "Desktop editor: the text takes the whole height of the main area. Escape makes it small again.", (p, t) => `<div class="app desk ${t.cls}" lang="${t.lang}">${side(t, "chat")}<div class="main">${editor(t)}</div></div>`],
  ["desk-settings", "m5", "Desktop settings.", (p, t) => `<div class="app desk ${t.cls}" lang="${t.lang}">${side(t, "settings")}<div class="main">${settingsBody(t)}</div></div>`],
  ["desk-sign-in", "m1", "Desktop sign-in: the same card, centred.", (p, t) => app(p, sign(t))],
];
export const screen = (p, render) => app(p, render(p, L[p]));
export const desk = (p, render) => render(p, L[p]);
