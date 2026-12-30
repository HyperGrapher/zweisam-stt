import type { env as serverEnv } from "#/env.server";
import { createSession, readSession } from "./session";
import type { SignInResult } from "./sign-in";
import { createPersonToken } from "./token";

/** For the Android app. It has no cookie, so it sends its session by itself. */

type Env = typeof serverEnv;
type CheckSignIn = (input: {
	email: string;
	password: string;
}) => Promise<SignInResult>;

const answer = (status: number, body: object) =>
	Response.json(body, {
		status,
		headers: { "Cache-Control": "private, no-store" },
	});

const MAX_BODY = 4000;

export async function appSignIn(
	env: Env,
	request: Request,
	check: CheckSignIn,
): Promise<Response> {
	const text = await request.text();
	let input: { email?: unknown; password?: unknown } | null = null;
	if (text.length <= MAX_BODY) {
		try {
			input = JSON.parse(text);
		} catch {
			// The answer below says it.
		}
	}
	const { email, password } = input ?? {};
	if (
		typeof email !== "string" ||
		typeof password !== "string" ||
		email.length > 320 ||
		password.length > 512
	) {
		return answer(400, { reason: "failed" });
	}
	try {
		const result = await check({ email, password });
		if (!result.ok) {
			return answer(result.reason === "locked" ? 429 : 401, {
				reason: result.reason,
			});
		}
		const { person } = result;
		return answer(200, {
			person,
			session: await createSession(env, person),
			token: await createPersonToken(env, person),
		});
	} catch (error) {
		// The name only: a message could repeat what was typed.
		console.error("App sign-in failed:", error instanceof Error && error.name);
		return answer(503, { reason: "failed" });
	}
}

/** A token for Convex. `session` is there only when the phone has to keep a new one. */
export async function appToken(env: Env, request: Request): Promise<Response> {
	const sent = request.headers
		.get("authorization")
		?.match(/^Bearer (\S+)$/)?.[1];
	const known = await readSession(env, sent);
	if (!known) return answer(401, { reason: "signed_out" });
	const { person, renew } = known;
	return answer(200, {
		person,
		token: await createPersonToken(env, person),
		...(renew && { session: await createSession(env, person) }),
	});
}
