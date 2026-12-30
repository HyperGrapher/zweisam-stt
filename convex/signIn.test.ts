/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { api } from "./_generated/api";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");
const setup = () =>
	convexTest(schema, modules).withIdentity({ subject: "server" });
const phone = { deviceKey: "mail+phone", emailKey: "mail" };

beforeEach(() => {
	vi.useFakeTimers({ toFake: ["Date"] });
	vi.setSystemTime(new Date("2026-12-30T12:00:00Z"));
});
afterEach(() => {
	vi.useRealTimers();
});

test("the sixth try is paused, and works again after 15 minutes", async () => {
	const t = setup();
	for (let i = 0; i < 5; i++) {
		expect(await t.mutation(api.signIn.begin, phone)).toHaveLength(2);
	}
	expect(await t.mutation(api.signIn.begin, phone)).toBeNull();

	vi.advanceTimersByTime(15 * 60_000 + 1);
	expect(await t.mutation(api.signIn.begin, phone)).toHaveLength(2);
});

test("another network address isn't paused with it", async () => {
	const t = setup();
	for (let i = 0; i < 6; i++) await t.mutation(api.signIn.begin, phone);
	expect(
		await t.mutation(api.signIn.begin, { ...phone, deviceKey: "mail+laptop" }),
	).toHaveLength(2);
});

test("30 failures an hour for one email, from anywhere", async () => {
	const t = setup();
	const from = (i: number) =>
		t.mutation(api.signIn.begin, { ...phone, deviceKey: `address ${i}` });
	for (let i = 0; i < 30; i++) expect(await from(i)).toHaveLength(2);
	expect(await from(30)).toBeNull();
});

test("a right password doesn't count", async () => {
	const t = setup();
	for (let i = 0; i < 10; i++) {
		const attempt = await t.mutation(api.signIn.begin, phone);
		expect(attempt).not.toBeNull();
		await t.mutation(api.signIn.succeeded, { attempt: attempt ?? [] });
	}
});

test("old rows are cleaned up", async () => {
	const t = setup();
	await t.mutation(api.signIn.begin, phone);
	vi.advanceTimersByTime(61 * 60_000);
	await t.mutation(api.signIn.begin, { deviceKey: "x", emailKey: "y" });
	const rows = await t.run((ctx) => ctx.db.query("signInFailures").collect());
	expect(rows.map((row) => row.key).sort()).toEqual(["x", "y"]);
});
