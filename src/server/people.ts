import type { env } from "#/env.server";
import type { Person } from "../../convex/lib/person";

export type ServerEnv = typeof env;

export const accountOf = (env: ServerEnv, person: Person) =>
	person === "burak"
		? { email: env.USER_BURAK_EMAIL, hash: env.USER_BURAK_PASSWORD_HASH }
		: { email: env.USER_SUSI_EMAIL, hash: env.USER_SUSI_PASSWORD_HASH };

export const cleanEmail = (email: string) => email.trim().toLowerCase();

export const personByEmail = (
	env: ServerEnv,
	email: string,
): Person | undefined =>
	(["burak", "susi"] as const).find(
		(person) => cleanEmail(accountOf(env, person).email) === cleanEmail(email),
	);
