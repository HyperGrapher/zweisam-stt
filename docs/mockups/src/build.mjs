// Writes docs/mockups/*.html from screens.mjs. Needs only Node: node docs/mockups/src/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { groups, desktop, screen, desk, opts } from "./screens.mjs";
const here = new URL(".", import.meta.url), out = new URL("../", here);
const read = f => readFileSync(new URL(f, here), "utf8");
const css = read("page.css") + read("app.css"), js = read("click.js");
const who = { b: "Burak", s: "Susi" };
const font = `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;500;600;700&display=swap">`;
const pick = `<div class="pick" role="group" aria-label="Whose phone"><button type="button" data-who-pick="b">Burak, Türkçe</button><button type="button" data-who-pick="s">Susi, Deutsch</button></div>`;
const shot = (g, [id, text, r], open) => ["b", "s"].map(p => `<figure class="shot for-${p}"><figcaption><b>${text}</b><code>${g}/${id}</code>${open ? ` <button type="button" class="pbtn" data-open="${id}">Try it</button>` : ""}</figcaption>
<div class="phone" data-s="${id}" data-p="${p}" inert>${screen(p, r)}</div></figure>`).join("\n");
const wide = (g, d) => d.filter(x => x[1] === g).map(([id, , text, r]) => ["b", "s"].map(p => `<div class="for-${p}"><p style="margin:28px 0 0"><b>${text}</b> <code>${g}/${id}</code></p><div class="wide" style="margin-top:10px"><div class="deskframe" inert>${desk(p, r)}</div></div></div>`).join("\n")).join("\n");
const page = (title, body, script, search = "") => `<!DOCTYPE html>
<html lang="en" data-who="b">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>${search}
${font}
<style>
${css}</style></head>
<body>
${body}
<script>
${script}</script>
</body></html>
`;
for (const [g, name, file, list] of groups) {
  writeFileSync(new URL(file, out), page(`Zweisam ${name}`, `<section class="pband"><div class="pin"><h1>${name}</h1><p class="lead">Build these screens to match. Phone frames are 360 px wide. Sample messages only.</p>${pick}<button type="button" class="pbtn" data-theme>Light or dark</button>
<div class="grid">
${list.map(s => shot(g, s)).join("\n")}
</div>${wide(g, desktop)}</div></section>`, js));
}
opts.filled = true;
const m2 = groups.find(g => g[0] === "m2")[3].filter(s => s[0] !== "empty").map(([id, , r]) => ["b", "s"].map(p => `<template data-s="${id}" data-p="${p}">${screen(p, r)}</template>`).join("\n")).join("\n");
opts.filled = false;
const total = groups.reduce((n, g) => n + g[3].length, 0) + desktop.length;
writeFileSync(new URL("index.html", out), page("Zweisam mockup", `<section class="pband live"><div class="pin"><div>
<h1>Zweisam: say it in Turkish, it arrives in German</h1>
<p class="lead">Both phones work. Send Burak's message and watch it reach Susi. Tap the microphone, switch between Gemma and DeepL, or open the settings.</p>
<p class="lead">All ${total} screens are below, grouped by build step.</p>
${pick}<button type="button" class="pbtn" data-theme>Light or dark</button>
<p class="lead" style="font-size:15px">Messages, scores and both translations are made-up samples. Nothing is recorded or sent.</p></div>
<div class="duo"><figure class="f-b"><figcaption>Burak's Galaxy S7 Edge</figcaption><div class="phone" id="live-b"></div></figure><figure class="f-s"><figcaption>Susi's iPhone</figcaption><div class="phone" id="live-s"></div></figure></div></div></section>
${groups.map(([g, name, , list]) => `<section class="pband" id="${g}"><div class="pin"><h2>${name}</h2>
<div class="grid">
${list.map(s => shot(g, s, true)).join("\n")}
</div>${wide(g, desktop)}</div></section>`).join("\n")}
${m2}`, js, `
<meta name="claude:search" content="Clickable mockup of Zweisam, a two-person chat app that turns Turkish and German speech into text, translates it and sends it. Two working phones at the top, then every screen by build step, in Turkish and German, light and dark, for phone and desktop.">`));
console.log("written", total, "screens");
