// Downloads the speech engine and its models from GitHub into public/asr/ and
// checks every file. The files are committed, so this only runs for an update.
//   node scripts/fetch-asr.mjs
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const COMMIT = "c2e03f26442ab2e4b9e14c3919a85eede2f86d84";
const FOLDER = new URL(`../public/asr/${COMMIT.slice(0, 7)}/`, import.meta.url);

/** @type {[path: string, bytes: number, sha256: string][]} */
const FILES = [
	[
		"models/tr-az.tzf.gz",
		31313514,
		"84120b4649fa4d0d44888ef149d03cac9e4cdfd895d3dd17739f07cc63c85f67",
	],
	[
		"models/fr-de.tzf.gz",
		32274593,
		"bad824503ae2250abab9004e36e863746e540209e01200a2294314e185a6b226",
	],
	[
		"models/silero_vad.onnx.gz",
		1936861,
		"4f4fd094f7d05a852d037c5c190c91fd2c0b87047f4f788da63ad7322e7fbc13",
	],
	[
		"models/tinypar.tpar.gz",
		714848,
		"e8b35212b43fd673de7fd86ced813fe44a2b126132a52b1c394d227e04917f4c",
	],
	[
		"web/tinyasr.wasm",
		885977,
		"feaf674f85b66ff80243397f3c10f103d5eef92ffae277490601ea45af2eb0e7",
	],
	[
		"web/tinyasr-relaxed.wasm",
		881201,
		"02f5b68c069a71596817992adfdfeb1657e979b39fdb9463c48ecbef7acf1e1d",
	],
	[
		"web/tinyasr-mt.wasm",
		940066,
		"80207fee72bef4b7302531f47707c33529e33c2d49f2e6cb9b9f227e8c91676e",
	],
	[
		"web/tinyasr-mt-relaxed.wasm",
		935138,
		"a129bb4e1eb5beabd3bdf544fc0491c7d3231d2f01aad5d1273eeb960dc4923f",
	],
];

/** @param {Uint8Array} data @param {number} bytes @param {string} sha256 */
const isRight = (data, bytes, sha256) =>
	data.length === bytes &&
	createHash("sha256").update(data).digest("hex") === sha256;

/** @param {string} path */
async function download(path) {
	const response = await fetch(
		`https://raw.githubusercontent.com/dkaraush/tinyasr/${COMMIT}/${path}`,
	);
	if (!response.ok) throw new Error(`${path}: status ${response.status}`);
	return new Uint8Array(await response.arrayBuffer());
}

await mkdir(FOLDER, { recursive: true });
for (const [path, bytes, sha256] of FILES) {
	const file = new URL(path.slice(path.indexOf("/") + 1), FOLDER);
	const there = await readFile(file).catch(() => new Uint8Array());
	if (!isRight(there, bytes, sha256)) {
		const data = await download(path);
		if (!isRight(data, bytes, sha256)) {
			throw new Error(`${path}: wrong size or checksum, nothing written`);
		}
		await writeFile(file, data);
	}
	console.log(`ok  ${path}`);
}
await writeFile(new URL("LICENSE", FOLDER), await download("LICENSE"));
