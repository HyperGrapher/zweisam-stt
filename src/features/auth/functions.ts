import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { env } from "#/env.server";
import { viewerFor } from "#/lib/viewer";
import { convexLimiter } from "#/server/convex";
import {
	browserLanguages,
	currentPerson,
	endSession,
	startSession,
	visitorAddress,
} from "#/server/cookie";
import { checkSignIn } from "#/server/sign-in";
import { createPersonToken } from "#/server/token";

export const getViewer = createServerFn({ method: "POST" }).handler(async () =>
	viewerFor(await currentPerson(), browserLanguages()),
);

export const signIn = createServerFn({ method: "POST" })
	.validator(
		z.object({ email: z.string().max(320), password: z.string().max(512) }),
	)
	.handler(async ({ data }) => {
		try {
			const result = await checkSignIn(env, await convexLimiter(), {
				...data,
				address: visitorAddress(),
			});
			if (result.ok) await startSession(result.person);
			return result;
		} catch (error) {
			// The name only: a message could repeat what was typed.
			console.error("Sign-in failed:", error instanceof Error && error.name);
			return { ok: false, reason: "failed" } as const;
		}
	});

export const signOut = createServerFn({ method: "POST" }).handler(async () => {
	endSession();
});

/** A token for Convex, or `null` when nobody is signed in. */
export const getConvexToken = createServerFn({ method: "POST" }).handler(
	async () => {
		const person = await currentPerson();
		return person && createPersonToken(env, person);
	},
);
