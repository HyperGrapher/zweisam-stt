import { createHash } from "node:crypto";
import { jwtVerify, SignJWT } from "jose";
import type { Person } from "../../convex/lib/person";
import { accountOf, type ServerEnv } from "./people";

const DAY = 24 * 60 * 60;
export const SESSION_SECONDS = 90 * DAY;
const RENEW_AFTER = 7 * DAY;

const secret = (env: ServerEnv) => new TextEncoder().encode(env.SESSION_SECRET);

/** Changes with the password, which signs out every device. */
const passwordMark = (env: ServerEnv, person: Person) =>
	createHash("sha256")
		.update(accountOf(env, person).hash)
		.digest("hex")
		.slice(0, 12);

/** The value of the sign-in cookie. */
export const createSession = (env: ServerEnv, person: Person) =>
	new SignJWT({ pw: passwordMark(env, person) })
		.setProtectedHeader({ alg: "HS256" })
		.setSubject(person)
		.setIssuedAt()
		.setExpirationTime(`${SESSION_SECONDS}s`)
		.sign(secret(env));

export async function readSession(
	env: ServerEnv,
	cookie: string | undefined,
): Promise<{ person: Person; renew: boolean } | null> {
	if (!cookie) return null;
	try {
		const { payload } = await jwtVerify(cookie, secret(env), {
			algorithms: ["HS256"],
			requiredClaims: ["sub", "iat", "exp"],
		});
		const person = payload.sub;
		if (person !== "burak" && person !== "susi") return null;
		if (payload.pw !== passwordMark(env, person)) return null;
		const age = Date.now() / 1000 - (payload.iat ?? 0);
		return { person, renew: age > RENEW_AFTER };
	} catch {
		return null; // changed, expired or signed with an old secret
	}
}
