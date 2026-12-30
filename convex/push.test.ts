/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { sendNotification } from "web-push";
import { api } from "./_generated/api";
import { isPushAddress } from "./lib/push";
import schema from "./schema";

vi.mock("web-push", () => ({ sendNotification: vi.fn() }));
const push = vi.mocked(sendNotification);
const answer = (statusCode: number) =>
	Object.assign(new Error("refused"), { statusCode });

const modules = import.meta.glob("./**/*.ts");
const phone = (name: string) => ({
	endpoint: `https://fcm.googleapis.com/fcm/send/${name}`,
	p256dh: "p".repeat(87),
	auth: "a".repeat(22),
});

function start() {
	const t = convexTest(schema, modules);
	const burak = t.withIdentity({ subject: "burak" });
	const susi = t.withIdentity({ subject: "susi" });
	return {
		t,
		burak,
		susi,
		send: (clientId: string) =>
			burak.mutation(api.messages.send, {
				clientId,
				original: "gizli",
				translated: "geheim",
				engine: "gemma",
				input: "typed",
			}),
		settle: () => t.finishAllScheduledFunctions(vi.runAllTimers),
		phones: () => t.run((ctx) => ctx.db.query("pushSubscriptions").collect()),
	};
}

beforeEach(() => {
	vi.useFakeTimers();
	vi.stubEnv("VAPID_PUBLIC_KEY", "public");
	vi.stubEnv("VAPID_PRIVATE_KEY", "private");
	vi.stubEnv("VAPID_SUBJECT", "mailto:a@example.com");
	push.mockReset();
});
afterEach(() => {
	vi.useRealTimers();
	vi.unstubAllEnvs();
	vi.restoreAllMocks();
});

test("the other one gets a notification without anything private in it", async () => {
	const { burak, susi, send, settle } = start();
	await burak.mutation(api.push.subscribe, phone("burak"));
	await susi.mutation(api.push.subscribe, phone("susi"));
	await send("1");
	await send("1"); // sent again by a phone that wasn't sure
	await settle();
	expect(push).toHaveBeenCalledTimes(1);
	const [to, payload] = push.mock.calls[0];
	expect(to.endpoint).toBe(phone("susi").endpoint);
	expect(JSON.parse(String(payload))).toEqual({
		title: "Neue Nachricht",
		lang: "de",
		unread: 1,
	});
});

test("who has read it already isn't told", async () => {
	const { susi, send, settle } = start();
	await susi.mutation(api.push.subscribe, phone("susi"));
	const id = await send("1");
	await susi.mutation(api.messages.markRead, { ids: [id] });
	await settle();
	expect(push).not.toHaveBeenCalled();
});

test("switched off means off, and only for one's own phone", async () => {
	const { burak, susi, send, settle } = start();
	await susi.mutation(api.push.subscribe, phone("susi"));
	const { endpoint } = phone("susi");
	await burak.mutation(api.push.unsubscribe, { endpoint });
	await send("1");
	await settle();
	expect(push).toHaveBeenCalledTimes(1);
	await susi.mutation(api.push.unsubscribe, { endpoint });
	await send("2");
	await settle();
	expect(push).toHaveBeenCalledTimes(1);
});

test.each([
	404, 410,
])("a phone that is gone (%i) is forgotten", async (status) => {
	const { susi, send, settle, phones } = start();
	await susi.mutation(api.push.subscribe, phone("old"));
	await susi.mutation(api.push.subscribe, phone("new"));
	push.mockRejectedValueOnce(answer(status));
	await send("1");
	await settle();
	expect((await phones()).map(({ endpoint }) => endpoint)).toEqual([
		phone("new").endpoint,
	]);
});

test("only the phone that failed is tried again, at most twice", async () => {
	const log = vi.spyOn(console, "error").mockImplementation(() => {});
	const { susi, send, settle, phones } = start();
	await susi.mutation(api.push.subscribe, phone("good"));
	await susi.mutation(api.push.subscribe, phone("bad"));
	push.mockImplementation(async ({ endpoint }) => {
		if (endpoint.endsWith("bad")) throw answer(503);
		return { statusCode: 201, body: "", headers: {} };
	});
	await send("1");
	await settle();
	const asked = push.mock.calls.map(([to]) => to.endpoint.split("/").at(-1));
	expect(asked.sort()).toEqual(["bad", "bad", "bad", "good"]);
	expect(await phones()).toHaveLength(2);
	expect(JSON.stringify(log.mock.calls)).not.toContain("fcm.googleapis");
});

test("a phone belongs to who signed in last, and old ones make room", async () => {
	const { burak, susi, phones } = start();
	await burak.mutation(api.push.subscribe, phone("shared"));
	await susi.mutation(api.push.subscribe, phone("shared"));
	expect(await phones()).toMatchObject([{ person: "susi" }]);
	for (let i = 0; i < 11; i++) {
		await susi.mutation(api.push.subscribe, phone(`${i}`));
	}
	const left = (await phones()).map(({ endpoint }) => endpoint);
	expect(left).toHaveLength(10);
	expect(left).not.toContain(phone("shared").endpoint);
});

test("without keys the app offers no notifications", async () => {
	const { burak, send } = start();
	expect(await burak.query(api.push.config, {})).toEqual({
		key: "public",
		started: false,
	});
	await send("1");
	vi.stubEnv("VAPID_PRIVATE_KEY", "");
	expect(await burak.query(api.push.config, {})).toEqual({
		key: null,
		started: true,
	});
});

test("only real push services are written to", async () => {
	const { susi } = start();
	for (const good of [
		"https://fcm.googleapis.com/fcm/send/a:b",
		"https://web.push.apple.com/abc",
		"https://updates.push.services.mozilla.com/wpush/v2/x",
	]) {
		expect(isPushAddress(good)).toBe(true);
	}
	for (const bad of [
		"http://fcm.googleapis.com/x",
		"https://fcm.googleapis.com.example.com/x",
		"https://example.com/?fcm.googleapis.com",
		"https://evilpush.apple.com/x",
		"https://localhost/x",
		"https://fcm.googleapis.com:8443/x",
		"nonsense",
	]) {
		expect(isPushAddress(bad)).toBe(false);
		await expect(
			susi.mutation(api.push.subscribe, { ...phone("x"), endpoint: bad }),
		).rejects.toThrow("Not a push subscription");
	}
});
