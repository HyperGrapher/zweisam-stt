import { createHmac } from "node:crypto";
import type { Person } from "../../convex/lib/person";
import { verifyPassword } from "./password";
import { accountOf, cleanEmail, personByEmail, type ServerEnv } from "./people";

/** Counts wrong tries. In the app this is `convex/signIn.ts`. */
export interface Limiter<Attempt> {
	begin(keys: { deviceKey: string; emailKey: string }): Promise<Attempt | null>;
	succeeded(attempt: Attempt): Promise<unknown>;
}

export type SignInResult =
	| { ok: true; person: Person }
	| { ok: false; reason: "wrong" | "locked" };

export async function checkSignIn<Attempt>(
	env: ServerEnv,
	limiter: Limiter<Attempt>,
	input: { email: string; password: string; address: string },
): Promise<SignInResult> {
	const email = cleanEmail(input.email);
	// Hashed with our secret, so nobody can find out an email by guessing it.
	const key = (...parts: string[]) =>
		createHmac("sha256", env.SESSION_SECRET)
			.update(JSON.stringify(parts))
			.digest("hex");

	const attempt = await limiter.begin({
		deviceKey: key("device", email, input.address),
		emailKey: key("email", email),
	});
	if (attempt === null) return { ok: false, reason: "locked" };

	const person = personByEmail(env, email);
	const hash = person && accountOf(env, person).hash;
	const right = await verifyPassword(input.password, hash);
	if (!person || !right) return { ok: false, reason: "wrong" };

	await limiter.succeeded(attempt);
	return { ok: true, person };
}
