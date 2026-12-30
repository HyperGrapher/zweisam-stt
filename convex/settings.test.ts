/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";
import { phrasesIn } from "./translators/deepl";

const modules = import.meta.glob("./**/*.ts");
const start = () => {
	const t = convexTest(schema, modules);
	return {
		t,
		burak: t.withIdentity({ subject: "burak" }),
		susi: t.withIdentity({ subject: "susi" }),
	};
};
afterEach(() => {
	vi.unstubAllGlobals();
	vi.unstubAllEnvs();
	vi.useRealTimers();
});

test("both can add, change and delete a word", async () => {
	const { t, burak, susi } = start();
	await burak.mutation(api.phrases.save, { tr: " aşkım\n", de: "Schatz" });
	const [row] = await susi.query(api.phrases.list, {});
	expect(row).toMatchObject({ tr: "aşkım", de: "Schatz" });
	await susi.mutation(api.phrases.save, {
		id: row._id,
		tr: "aşkım",
		de: "mein Schatz",
		note: "Sadece Susi için",
	});
	const changed = await burak.query(api.phrases.list, {});
	expect(changed).toHaveLength(1);
	expect(changed[0]).toMatchObject({ de: "mein Schatz" });
	await expect(t.mutation(api.phrases.remove, { id: row._id })).rejects.toThrow(
		"Not signed in",
	);
	await burak.mutation(api.phrases.remove, { id: row._id });
	await susi.mutation(api.phrases.remove, { id: row._id }); // both at once
	expect(await burak.query(api.phrases.list, {})).toEqual([]);
});

test("empty and too long words are refused, and the list has an end", async () => {
	const { t, burak } = start();
	const save = (tr: string, de = "x") =>
		burak.mutation(api.phrases.save, { tr, de });
	await expect(save(" ")).rejects.toThrow("missing");
	await expect(save("a".repeat(81))).rejects.toThrow("too long");
	await t.run(async (ctx) => {
		for (let i = 0; i < 200; i++) {
			await ctx.db.insert("phrases", { tr: `${i}`, de: `${i}` });
		}
	});
	await expect(save("a")).rejects.toThrow("full");
});

test("only the ratings of the receiver count, and a change moves them", async () => {
	const { t, burak, susi } = start();
	const send = (clientId: string) =>
		burak.mutation(api.messages.send, {
			clientId,
			original: "a",
			translated: "b",
			engine: "gemma",
			input: "typed",
		});
	const [first, second] = [await send("1"), await send("2")];
	// Rated before there were scores.
	await t.run((ctx) => ctx.db.patch(first, { rating: "good" }));
	const gemma = async () => (await burak.query(api.usage.summary, {})).gemma;
	expect(await gemma()).toEqual({ good: 1, odd: 0 });
	const rate = (id: typeof first, rating: "good" | "odd") =>
		susi.mutation(api.messages.rate, { id, rating });
	await rate(second, "good");
	expect(await gemma()).toEqual({ good: 2, odd: 0 });
	await rate(first, "odd");
	expect(await gemma()).toEqual({ good: 1, odd: 1 });
	await rate(first, "odd");
	expect(await gemma()).toEqual({ good: 1, odd: 0 });
	await expect(
		burak.mutation(api.messages.rate, { id: first, rating: "good" }),
	).rejects.toThrow();
	expect(await gemma()).toEqual({ good: 1, odd: 0 });
});

test("DeepL is asked for its characters at most once an hour", async () => {
	vi.useFakeTimers();
	vi.stubEnv("DEEPL_API_KEY", "test:fx");
	const fetch = vi.fn(async () =>
		Response.json({ character_count: 12_480, character_limit: 1_000_000 }),
	);
	vi.stubGlobal("fetch", fetch);
	const { t, burak, susi } = start();
	const refresh = async (who: typeof burak) => {
		await who.mutation(api.usage.refresh, {});
		await t.finishAllScheduledFunctions(vi.runAllTimers);
	};
	await refresh(burak);
	await refresh(susi);
	expect(fetch).toHaveBeenCalledTimes(1);
	expect(fetch).toHaveBeenCalledWith(
		"https://api-free.deepl.com/v2/usage",
		expect.objectContaining({ method: "GET", body: undefined }),
	);
	expect((await susi.query(api.usage.summary, {})).characters).toEqual({
		used: 12_480,
		limit: 1_000_000,
	});
	vi.advanceTimersByTime(61 * 60_000);
	await refresh(susi);
	expect(fetch).toHaveBeenCalledTimes(2);
});

test("a picture replaces the old one, and only small JPEGs are kept", async () => {
	const { t, burak, susi } = start();
	const picture = (size: number, head = [0xff, 0xd8, 0xff]) => {
		const bytes = new Uint8Array(size);
		bytes.set(head);
		return bytes.buffer;
	};
	const files = () => t.run((ctx) => ctx.db.system.query("_storage").collect());
	await burak.action(api.avatars.upload, { image: picture(100) });
	const before = await susi.query(api.avatars.get, {});
	expect(before.burak).toBeTypeOf("string");
	expect(before.susi).toBeNull();
	await burak.action(api.avatars.upload, { image: picture(200) });
	expect((await susi.query(api.avatars.get, {})).burak).not.toBe(before.burak);
	expect(await files()).toHaveLength(1);

	for (const image of [picture(300_001), picture(100, [0x89, 0x50, 0x4e])]) {
		await expect(burak.action(api.avatars.upload, { image })).rejects.toThrow(
			"no small JPEG",
		);
	}
	await susi.mutation(api.avatars.remove, {}); // she has none, his stays
	expect(await files()).toHaveLength(1);
	await burak.mutation(api.avatars.remove, {});
	expect(await files()).toHaveLength(0);
});

test("DeepL gets only the words that are in the text", () => {
	const phrases = [
		{ tr: "aşkım", de: "mein Schatz" },
		{ tr: "Işıl", de: "Işıl" },
		{ tr: "can", de: "Seele" },
		{ tr: "Çukurova", de: "Çukurova" },
	];
	const find = (text: string, source: "tr" | "de") =>
		phrasesIn({
			text,
			source,
			target: source === "tr" ? "de" : "tr",
			earlier: [],
			phrases,
		}).map(({ tr }) => tr);
	expect(find("AŞKIMIN işi vardı, IŞIL geldi", "tr")).toEqual([
		"aşkım",
		"Işıl",
	]);
	expect(find("Patlıcan aldım", "tr")).toEqual([]);
	expect(find("Hallo Mein Schatz!", "de")).toEqual(["aşkım"]);
});
