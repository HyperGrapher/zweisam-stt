/// <reference types="vite/client" />

import { getFunctionName } from "convex/server";
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import { api } from "./_generated/api";
import { langOf, partnerOf, requirePerson } from "./lib/person";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");
const files = import.meta.glob<Record<string, unknown>>(
	["./**/*.ts", "!./**/*.test.ts", "!./_generated/**", "!./auth.config.ts"],
	{ eager: true },
);

const keys = { deviceKey: "a", emailKey: "b" };

/**
 * Every function a browser can reach, with valid arguments and who may call it.
 * The first test fails when a new one is missing here.
 */
const publicFunctions = [
	{ fn: api.signIn.begin, args: keys, allowed: ["server"] },
	{ fn: api.signIn.succeeded, args: { attempt: [] }, allowed: ["server"] },
];

test("every public function is in the list above", () => {
	const found = Object.entries(files).flatMap(([path, exports]) =>
		Object.entries(exports)
			.filter(([, value]) => Object(value).isPublic === true)
			.map(([name]) => `${path.slice(2, -3)}:${name}`),
	);
	expect(publicFunctions.map(({ fn }) => getFunctionName(fn)).sort()).toEqual(
		found.sort(),
	);
});

test.each(publicFunctions)("only $allowed may call function %#", async ({
	fn,
	args,
	allowed,
}) => {
	const t = convexTest(schema, modules);
	await expect(t.mutation(fn, args as never)).rejects.toThrow(/^Not /);
	for (const subject of ["burak", "susi", "server", "stranger", ""]) {
		const call = t.withIdentity({ subject }).mutation(fn, args as never);
		if (allowed.includes(subject)) await call;
		else await expect(call).rejects.toThrow(/^Not /);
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
