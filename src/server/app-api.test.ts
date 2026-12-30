import { generateKeyPairSync, randomBytes, scryptSync } from "node:crypto";
import { decodeJwt } from "jose";
import { afterEach, expect, test, vi } from "vitest";
import { appSignIn, appToken } from "./app-api";
import type { ServerEnv } from "./people";
import { createSession, readSession } from "./session";
import { checkSignIn } from "./sign-in";

// Made up on every run.
const PASSWORD = randomBytes(12).toString("hex");
const EMAIL = "burak@example.com";
const hashOf = (password: string) => {
	const salt = randomBytes(16);
	const key = scryptSync(password, salt, 32, { N: 1024, r: 8, p: 1 });
	return `scrypt:1024:8:1:${salt.toString("base64url")}:${key.toString("base64url")}`;
};
const env: ServerEnv = {
	USER_BURAK_EMAIL: EMAIL,
	USER_BURAK_PASSWORD_HASH: hashOf(PASSWORD),
	USER_SUSI_EMAIL: "susi@example.com",
	USER_SUSI_PASSWORD_HASH: hashOf("another one"),
	SESSION_SECRET: randomBytes(32).toString("base64url"),
	AUTH_PRIVATE_KEY: generateKeyPairSync("ec", { namedCurve: "P-256" })
		.privateKey.export({ format: "der", type: "pkcs8" })
		.toString("base64"),
	AUTH_KEY_ID: "test",
};

afterEach(() => {
	vi.useRealTimers();
	vi.restoreAllMocks();
});

/** The real check, with a limiter that allows a try or doesn't. */
const send = (body: string, allowed = true) =>
	appSignIn(
		env,
		new Request("https://example.com/api/app/sign-in", {
			method: "POST",
			body,
		}),
		(input) =>
			checkSignIn(
				env,
				{
					begin: async () => (allowed ? "attempt" : null),
					succeeded: async () => {},
				},
				{ ...input, address: "1.2.3.4" },
			),
	);
const typed = (password: unknown) => JSON.stringify({ email: EMAIL, password });

const askToken = (session?: string) =>
	appToken(
		env,
		new Request("https://example.com/api/app/token", {
			method: "POST",
			headers: session ? { Authorization: `Bearer ${session}` } : {},
		}),
	);

async function expectRefusal(
	response: Response,
	status: number,
	reason: string,
) {
	expect(response.status).toBe(status);
	expect(await response.json()).toEqual({ reason });
	expect(response.headers.get("cache-control")).toBe("private, no-store");
	expect(response.headers.get("set-cookie")).toBeNull();
}

test("the right password gives a session and a token that work", async () => {
	const response = await send(typed(PASSWORD));
	expect(response.status).toBe(200);
	expect(response.headers.get("cache-control")).toBe("private, no-store");
	expect(response.headers.get("set-cookie")).toBeNull();
	expect(response.headers.get("access-control-allow-origin")).toBeNull();
	const { person, session, token } = await response.json();
	expect(person).toBe("burak");
	expect(await readSession(env, session)).toEqual({ person, renew: false });
	expect(decodeJwt(token).sub).toBe("burak");
});

test("a wrong password and a pause", async () => {
	await expectRefusal(await send(typed("nope")), 401, "wrong");
	await expectRefusal(await send(typed(PASSWORD), false), 429, "locked");
});

test("a body that is no sign-in never reaches the check", async () => {
	const long = JSON.stringify({
		email: EMAIL,
		password: PASSWORD,
		more: "x".repeat(4000),
	});
	for (const body of ["{", "null", "", typed(12345), long]) {
		await expectRefusal(await send(body), 400, "failed");
	}
});

test("when the check breaks, the log has neither email nor password", async () => {
	const log = vi.spyOn(console, "error").mockImplementation(() => {});
	const response = await appSignIn(
		env,
		new Request("https://example.com", {
			method: "POST",
			body: typed(PASSWORD),
		}),
		async ({ email, password }) => {
			throw new Error(`${email} ${password}`);
		},
	);
	await expectRefusal(response, 503, "failed");
	expect(log).toHaveBeenCalledOnce();
	const logged = log.mock.calls.flat().map(String).join(" ");
	expect(logged).not.toContain(EMAIL);
	expect(logged).not.toContain(PASSWORD);
});

test("without a valid session there is no token", async () => {
	const session = await createSession(env, "burak");
	const [head, , signature] = session.split(".");
	const forged = Buffer.from(
		JSON.stringify({ ...decodeJwt(session), sub: "susi" }),
	).toString("base64url");
	const oldPassword = await createSession(
		{ ...env, USER_BURAK_PASSWORD_HASH: hashOf("the old one") },
		"burak",
	);
	for (const bad of [
		undefined,
		`${head}.${forged}.${signature}`,
		oldPassword,
	]) {
		await expectRefusal(await askToken(bad), 401, "signed_out");
	}
});

test("a session older than 7 days is renewed, a fresh one isn't", async () => {
	const session = await createSession(env, "burak");
	const fresh = await (await askToken(session)).json();
	expect(Object.keys(fresh).sort()).toEqual(["person", "token"]);
	expect(decodeJwt(fresh.token).sub).toBe("burak");

	vi.useFakeTimers({ toFake: ["Date"] });
	vi.setSystemTime(Date.now() + 8 * 24 * 60 * 60 * 1000);
	const renewed = await (await askToken(session)).json();
	expect(renewed.session).not.toBe(session);
	expect(await readSession(env, renewed.session)).toEqual({
		person: "burak",
		renew: false,
	});
});
