/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");
const text = {
	original: "Ararım canım",
	translated: "Ich ruf dich an, Schatz",
	engine: "deepl",
	input: "typed",
} as const;

const setup = () => {
	const t = convexTest(schema, modules);
	return {
		t,
		burak: t.withIdentity({ subject: "burak" }),
		susi: t.withIdentity({ subject: "susi" }),
	};
};
const first = { paginationOpts: { numItems: 30, cursor: null } };

test("both see a message, and the author comes from the token", async () => {
	const { burak, susi } = setup();
	await burak.mutation(api.messages.send, { clientId: "1", ...text });
	const { page } = await susi.query(api.messages.list, first);
	expect(page).toMatchObject([{ author: "burak", sourceLang: "tr", ...text }]);
	expect(await burak.query(api.messages.list, first)).toMatchObject({ page });
	await expect(
		burak.mutation(api.messages.send, {
			clientId: "2",
			...text,
			author: "susi",
		} as never),
	).rejects.toThrow();
});

test("sending twice with one clientId gives one message", async () => {
	const { burak } = setup();
	const send = () =>
		burak.mutation(api.messages.send, { clientId: "1", ...text });
	expect(await send()).toBe(await send());
	expect((await burak.query(api.messages.list, first)).page).toHaveLength(1);
});

test("empty and too long messages are refused", async () => {
	const { burak } = setup();
	const send = (changes: Partial<Record<keyof typeof text, string>>) =>
		burak.mutation(api.messages.send, {
			clientId: "1",
			...text,
			...changes,
		} as never);
	await expect(send({ original: "  " })).rejects.toThrow("empty or too long");
	await expect(send({ translated: "" })).rejects.toThrow("empty or too long");
	await expect(send({ original: "a".repeat(8001) })).rejects.toThrow(
		"empty or too long",
	);
	// German is longer than Turkish, so 8,000 characters may grow
	await send({ original: "a".repeat(8000), translated: "b".repeat(11_000) });
});

test("newest first, 30 at a time", async () => {
	const { burak } = setup();
	for (let i = 1; i <= 40; i++) {
		await burak.mutation(api.messages.send, {
			clientId: `${i}`,
			...text,
			original: `${i}`,
		});
	}
	const one = await burak.query(api.messages.list, first);
	expect(one.page).toHaveLength(30);
	expect(one.page[0].original).toBe("40");
	const two = await burak.query(api.messages.list, {
		paginationOpts: { numItems: 30, cursor: one.continueCursor },
	});
	expect(two.page.map(({ original }) => original)).toEqual(
		Array.from({ length: 10 }, (_, i) => `${10 - i}`),
	);
});

test("only the receiver marks messages as read", async () => {
	const { t, burak, susi } = setup();
	const id = await burak.mutation(api.messages.send, {
		clientId: "1",
		...text,
	});
	expect(await susi.query(api.messages.unread)).toBe(1);
	expect(await burak.query(api.messages.unread)).toBe(0);
	await burak.mutation(api.messages.markRead, { ids: [id] });
	expect(await susi.query(api.messages.unread)).toBe(1);
	await susi.mutation(api.messages.markRead, { ids: [id] });
	expect(await susi.query(api.messages.unread)).toBe(0);
	const readAt = await t.run(async (ctx) => (await ctx.db.get(id))?.readAt);
	await susi.mutation(api.messages.markRead, { ids: [id] });
	expect(await t.run(async (ctx) => (await ctx.db.get(id))?.readAt)).toBe(
		readAt,
	);
});

test("the receiver can rate, the author can't", async () => {
	const { t, burak, susi } = setup();
	const id = await burak.mutation(api.messages.send, {
		clientId: "1",
		...text,
	});
	const rating = () =>
		t.run(async (ctx) => (await ctx.db.get(id))?.rating ?? "none");
	const rate = (who: typeof susi, value: "good" | "odd") =>
		who.mutation(api.messages.rate, { id, rating: value });
	await rate(susi, "good");
	expect(await rating()).toBe("good");
	await rate(susi, "odd");
	expect(await rating()).toBe("odd");
	await rate(susi, "odd");
	expect(await rating()).toBe("none");
	await expect(rate(burak, "good")).rejects.toThrow("you received");
	for (const who of [
		t,
		t.withIdentity({ subject: "server" }),
		t.withIdentity({ subject: "stranger" }),
	]) {
		await expect(rate(who as typeof susi, "good")).rejects.toThrow(/^Not /);
	}
	expect(await rating()).toBe("none");
});

test("only Burak clears the conversation, and it is gone for both", async () => {
	const { t, burak, susi } = setup();
	await burak.mutation(api.messages.send, { clientId: "1", ...text });
	await expect(susi.mutation(api.messages.clear)).rejects.toThrow(
		"Not allowed",
	);
	await expect(t.mutation(api.messages.clear)).rejects.toThrow("Not signed in");
	expect(await burak.mutation(api.messages.clear)).toBe(false);
	expect((await susi.query(api.messages.list, first)).page).toHaveLength(0);
});
