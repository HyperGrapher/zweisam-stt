// Translates docs/plan/sentences.json with both engines and prints the answers.
//   pnpm translate:try          the twelve sentences
//   pnpm translate:try --names  one sentence without and with a pet name in the list
//   pnpm translate:try --long   one text of about 5,000 characters
// Uses the keys of your Convex development deployment, and some of the allowance.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const file = new URL("../docs/plan/sentences.json", import.meta.url);
/** @type {{ tr: string[], de: string[] }} */
const sentences = JSON.parse(readFileSync(file, "utf8"));
const long = process.argv.includes("--long");
// Every sentence has its own number, so a missing or doubled one shows.
const NUMBERS = Array.from({ length: 59 }, (_, i) => 101 + i);
const LONG_TEXT = NUMBERS.map(
	(n) =>
		`Defterime ${n} numaralı notu yazdım, sonra nehrin kenarında yürüdüm ve seni düşündüm.`,
).join(" ");

/** @param {string} answer */
function checkNumbers(answer) {
	/** @type {string[]} */
	const found = answer.match(/\b1\d\d\b/g) ?? [];
	const missing = NUMBERS.filter((n) => !found.includes(String(n)));
	const doubled = found.filter((n, i) => found.indexOf(n) !== i);
	return `missing: ${missing.join(" ") || "none"}, doubled: ${doubled.join(" ") || "none"}`;
}

/**
 * @param {string} text @param {string} source @param {string} engine
 * @param {{ tr: string, de: string }[]} [phrases]
 */
function translate(text, source, engine, phrases) {
	const output = execFileSync(
		"pnpm",
		[
			"exec",
			"convex",
			"run",
			"translate:tryOut",
			JSON.stringify({ text, source, engine, phrases }),
		],
		{ encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
	);
	return JSON.parse(output.slice(output.indexOf("{")));
}

if (process.argv.includes("--names")) {
	const text = "Günaydın Pıtırcık, iyi uyudun mu?";
	console.log(`\ntr             ${text}`);
	for (const engine of ["gemma", "deepl"]) {
		for (const phrases of [[], [{ tr: "Pıtırcık", de: "Mäuschen" }]]) {
			const { answer } = translate(text, "tr", engine, phrases);
			console.log(
				`${engine} ${phrases.length ? "with   " : "without"}  ${answer}`,
			);
		}
	}
	process.exit();
}

const texts = long
	? [{ source: "tr", text: LONG_TEXT }]
	: ["tr", "de"].flatMap((source) =>
			sentences[/** @type {"tr" | "de"} */ (source)].map((text) => ({
				source,
				text,
			})),
		);
/** @type {Record<string, number[]>} */
const times = { gemma: [], deepl: [] };
for (const { source, text } of texts) {
	console.log(`\n${source}     ${long ? `${text.length} characters` : text}`);
	for (const engine of ["gemma", "deepl"]) {
		const { ok, answer, ms } = translate(text, source, engine);
		if (ok) times[engine].push(ms);
		const shown =
			long && ok
				? `${answer.length} characters, ${checkNumbers(answer)}`
				: answer;
		console.log(`${engine}  ${ok ? "" : "FAILED: "}${shown}  (${ms} ms)`);
	}
}
console.log();
for (const [engine, all] of Object.entries(times)) {
	const middle = [...all].sort((a, b) => a - b)[Math.floor(all.length / 2)];
	console.log(
		`${engine}: ${all.length} of ${texts.length}, median ${middle} ms`,
	);
}
