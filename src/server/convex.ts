import { ConvexHttpClient } from "convex/browser";
import { env as publicEnv } from "#/env";
import { env } from "#/env.server";
import { api } from "../../convex/_generated/api";
import type { Limiter } from "./sign-in";
import { createServerToken } from "./token";

/** Counts wrong tries in Convex, as our own server. */
export async function convexLimiter() {
	const convex = new ConvexHttpClient(publicEnv.VITE_CONVEX_URL, {
		auth: await createServerToken(env),
	});
	return {
		begin: (keys) => convex.mutation(api.signIn.begin, keys),
		succeeded: (attempt) => convex.mutation(api.signIn.succeeded, { attempt }),
	} satisfies Limiter<typeof api.signIn.succeeded._args.attempt>;
}
