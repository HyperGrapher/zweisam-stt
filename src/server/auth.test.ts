import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createLocalJWKSet, decodeJwt, jwtVerify } from "jose";
import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { verifyPassword } from "./password";
import type { ServerEnv } from "./people";
import { createSession, readSession } from "./session";
import { checkSignIn, type Limiter } from "./sign-in";
import {
	AUDIENCE,
	createPersonToken,
	createServerToken,
	ISSUER,
} from "./token";

// Made up on every run. The first one has a letter that can be written two ways.
const PASSWORDS = { burak: `ç${randomUUID()}`, susi: randomUUID() };
let env: ServerEnv;
let jwks: ReturnType<typeof createLocalJWKSet>;

/** Runs the real set-up script, so the tests also prove that its values work. */
beforeAll(async () => {
	const answers = [
		"Burak@Example.com",
		PASSWORDS.burak,
		"susi@example.com",
		PASSWORDS.susi,
	];
	const script = spawn("node", ["scripts/auth-setup.mjs"]);
	let output = "";
	for await (const chunk of script.stdout) {
		output += chunk;
		if (/: $/.test(output)) script.stdin.write(`${answers.shift()}\n`);
	}
	const values = Object.fromEntries(
		[...output.matchAll(/^([A-Z_]+)=(.*)$/gm)].map((m) => [m[1], m[2]]),
	);
	env = values as unknown as ServerEnv;
	const [, base64 = ""] = values.AUTH_JWKS.split("base64,");
	jwks = createLocalJWKSet(
		JSON.parse(Buffer.from(base64, "base64").toString()),
	);
});
afterEach(() => {
	vi.useRealTimers();
});

const later = (seconds: number) => {
	vi.useFakeTimers({ toFake: ["Date"] });
	vi.setSystemTime(Date.now() + seconds * 1000);
};
const DAY = 24 * 60 * 60;

test("passwords", async () => {
	const hash = env.USER_BURAK_PASSWORD_HASH;
	expect(await verifyPassword(PASSWORDS.burak, hash)).toBe(true);
	// iPhones and Android can write the same letter in two ways
	expect(await verifyPassword(PASSWORDS.burak.normalize("NFD"), hash)).toBe(
		true,
	);
	expect(await verifyPassword(PASSWORDS.susi, hash)).toBe(false);
	expect(await verifyPassword("", hash)).toBe(false);
	expect(await verifyPassword(PASSWORDS.burak, undefined)).toBe(false);
});

const limiter = (allowed = true) => ({
	begin: vi.fn(async () => (allowed ? "attempt" : null)),
	succeeded: vi.fn(async () => {}),
});
const signIn = (
	limit: Limiter<string>,
	email: string,
	password: string,
	address = "1.2.3.4",
) => checkSignIn(env, limit, { email, password, address });

test("the right password signs in and doesn't count as a failure", async () => {
	const limit = limiter();
	expect(await signIn(limit, " BURAK@example.com ", PASSWORDS.burak)).toEqual({
		ok: true,
		person: "burak",
	});
	expect(limit.succeeded).toHaveBeenCalledWith("attempt");
});

test("wrong email and wrong password give the same answer", async () => {
	const limit = limiter();
	const wrong = { ok: false, reason: "wrong" };
	expect(await signIn(limit, "burak@example.com", "nope")).toEqual(wrong);
	expect(await signIn(limit, "who@example.com", "nope")).toEqual(wrong);
	expect(await signIn(limit, "susi@example.com", PASSWORDS.burak)).toEqual(
		wrong,
	);
	expect(limit.succeeded).not.toHaveBeenCalled();
});

test("while paused, even the right password doesn't work", async () => {
	expect(
		await signIn(limiter(false), "burak@example.com", PASSWORDS.burak),
	).toEqual({ ok: false, reason: "locked" });
});

test("the limiter never sees the email or the address", async () => {
	const limit = { begin: vi.fn(async () => null), succeeded: vi.fn() };
	await signIn(limit, "burak@example.com", "nope");
	await signIn(limit, "burak@example.com", "nope", "5.6.7.8");
	const [[first], [second]] = limit.begin.mock.calls as unknown as [
		[Record<string, string>],
		[Record<string, string>],
	];
	expect(JSON.stringify(first)).not.toMatch(/burak|1\.2\.3\.4/);
	expect(second.emailKey).toBe(first.emailKey);
	expect(second.deviceKey).not.toBe(first.deviceKey);
});

test("a session lasts 90 days and is renewed after 7", async () => {
	const cookie = await createSession(env, "susi");
	expect(await readSession(env, cookie)).toEqual({
		person: "susi",
		renew: false,
	});
	later(8 * DAY);
	expect(await readSession(env, cookie)).toEqual({
		person: "susi",
		renew: true,
	});
	later(83 * DAY);
	expect(await readSession(env, cookie)).toBeNull();
});

test("a new password signs that person out, not the other", async () => {
	const burak = await createSession(env, "burak");
	const susi = await createSession(env, "susi");
	const changed = {
		...env,
		USER_BURAK_PASSWORD_HASH: env.USER_SUSI_PASSWORD_HASH,
	};
	expect(await readSession(changed, burak)).toBeNull();
	expect(await readSession(changed, susi)).not.toBeNull();
});

test("made-up cookies are refused", async () => {
	const cookie = await createSession(env, "susi");
	const other = { ...env, SESSION_SECRET: randomUUID() };
	expect(await readSession(env, undefined)).toBeNull();
	expect(await readSession(env, "nonsense")).toBeNull();
	expect(await readSession(other, cookie)).toBeNull();
	expect(await readSession(env, await createPersonToken(env, "susi"))).toBe(
		null,
	);
});

const check = (token: string) =>
	jwtVerify(token, jwks, {
		issuer: ISSUER,
		audience: AUDIENCE,
		algorithms: ["ES256"],
	});

test("Convex tokens fit the public key and expire", async () => {
	const token = await createPersonToken(env, "burak");
	const { payload, protectedHeader } = await check(token);
	expect(payload.sub).toBe("burak");
	expect(protectedHeader).toEqual({
		alg: "ES256",
		kid: env.AUTH_KEY_ID,
		typ: "JWT",
	});
	const life = (jwt: string) => {
		const { iat = 0, exp = 0 } = decodeJwt(jwt);
		return exp - iat;
	};
	expect(life(token)).toBe(25 * 60 * 60);
	expect(life(await createServerToken(env))).toBe(60);
	later(25 * 60 * 60 + 1);
	await expect(check(token)).rejects.toThrow(/exp/);
});
