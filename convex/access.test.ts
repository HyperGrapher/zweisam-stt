/// <reference types="vite/client" />

import { getFunctionName } from "convex/server";
import { convexTest } from "convex-test";
import { expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import { langOf, partnerOf, requirePerson } from "./lib/person";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");
const files = import.meta.glob<Record<string, unknown>>(
	["./**/*.ts", "!./**/*.test.ts", "!./_generated/**", "!./auth.config.ts"],
	{ eager: true },
);

const people = ["burak", "susi"];

/**
 * Every function a browser can reach, with valid arguments and who may call it.
 * The first test fails when a new one is missing here.
 */
const publicFunctions = [
	{
		kind: "mutation",
		fn: api.signIn.begin,
		args: { deviceKey: "a", emailKey: "b" },
		allowed: ["server"],
	},
	{
		kind: "mutation",
		fn: api.signIn.succeeded,
		args: { attempt: [] },
		allowed: ["server"],
	},
	{
		kind: "query",
		fn: api.messages.list,
		args: { paginationOpts: { numItems: 30, cursor: null } },
		allowed: people,
	},
	{ kind: "query", fn: api.messages.unread, args: {}, allowed: people },
	{
		kind: "mutation",
		fn: api.messages.send,
		args: {
			clientId: "a",
			original: "a",
			translated: "b",
			engine: "gemma",
			input: "typed",
		},
		allowed: people,
	},
	{
		kind: "mutation",
		fn: api.messages.markRead,
		args: { ids: [] },
		allowed: people,
	},
	{ kind: "mutation", fn: api.messages.clear, args: {}, allowed: ["burak"] },
	// `messages.rate` needs a real message, see messages.test.ts
	{ kind: "query", fn: api.phrases.list, args: {}, allowed: people },
	{
		kind: "mutation",
		fn: api.phrases.save,
		args: { tr: "a", de: "b" },
		allowed: people,
	},
	// `phrases.remove` needs a real row, see settings.test.ts
	{ kind: "query", fn: api.avatars.get, args: {}, allowed: people },
	{
		kind: "action",
		fn: api.avatars.upload,
		args: { image: new Uint8Array([0xff, 0xd8, 0xff]).buffer },
		allowed: people,
	},
	{ kind: "mutation", fn: api.avatars.remove, args: {}, allowed: people },
	{ kind: "query", fn: api.usage.summary, args: {}, allowed: people },
	{ kind: "mutation", fn: api.usage.refresh, args: {}, allowed: people },
	{ kind: "query", fn: api.push.config, args: {}, allowed: people },
	{
		kind: "mutation",
		fn: api.push.subscribe,
		args: {
			endpoint: "https://fcm.googleapis.com/fcm/send/a",
			p256dh: "a".repeat(87),
			auth: "a".repeat(22),
		},
		allowed: people,
	},
	{
		kind: "mutation",
		fn: api.push.unsubscribe,
		args: { endpoint: "https://fcm.googleapis.com/fcm/send/a" },
		allowed: people,
	},
	{ kind: "query", fn: api.settings.get, args: {}, allowed: people },
	{
		kind: "mutation",
		fn: api.settings.setEngine,
		args: { engine: "deepl" },
		allowed: people,
	},
	{
		kind: "query",
		fn: api.translate.progress,
		args: { jobId: "job" },
		allowed: people,
	},
	{
		kind: "action",
		fn: api.translate.run,
		args: { text: "a", engine: "gemma", jobId: "job", direction: "send" },
		allowed: people,
	},
] as const;

test("every public function is in the list above", () => {
	const found = Object.entries(files).flatMap(([path, exports]) =>
		Object.entries(exports)
			.filter(([, value]) => Object(value).isPublic === true)
			.map(([name]) => `${path.slice(2, -3)}:${name}`),
	);
	const listed = publicFunctions.map(({ fn }) => getFunctionName(fn));
	const elsewhere = [api.messages.rate, api.phrases.remove].map((fn) =>
		getFunctionName(fn),
	);
	expect([...listed, ...elsewhere].sort()).toEqual(found.sort());
});

test.each(publicFunctions)("only $allowed may call function %#", async ({
	kind,
	fn,
	args,
	allowed,
}) => {
	vi.spyOn(console, "error").mockImplementation(() => {}); // no keys in tests
	const t = convexTest(schema, modules);
	const call = (who: Pick<typeof t, "query" | "mutation" | "action">) =>
		(who[kind] as (fn: unknown, args: unknown) => Promise<unknown>)(fn, args);
	await expect(call(t)).rejects.toThrow(/^Not /);
	for (const subject of [...people, "server", "stranger", ""]) {
		const answer = call(t.withIdentity({ subject }));
		if ((allowed as readonly string[]).includes(subject)) await answer;
		else await expect(answer).rejects.toThrow(/^Not /);
	}
});

const as = (subject: string | null) => ({
	auth: {
		getUserIdentity: async () =>
			subject === null
				? null
				: { subject, issuer: "test", tokenIdentifier: `test|${subject}` },
	},
});

test("requirePerson accepts only the two of us", async () => {
	expect(await requirePerson(as("burak"))).toBe("burak");
	expect(await requirePerson(as("susi"))).toBe("susi");
	for (const subject of [null, "server", "stranger", "Burak", ""]) {
		await expect(requirePerson(as(subject))).rejects.toThrow("Not signed in");
	}
});

test("partner and language", () => {
	expect(partnerOf("burak")).toBe("susi");
	expect(partnerOf("susi")).toBe("burak");
	expect(langOf("burak")).toBe("tr");
	expect(langOf("susi")).toBe("de");
});
