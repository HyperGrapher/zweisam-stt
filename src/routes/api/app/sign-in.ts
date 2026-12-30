import { createFileRoute } from "@tanstack/react-router";
import { env } from "#/env.server";
import { appSignIn } from "#/server/app-api";
import { convexLimiter } from "#/server/convex";
import { visitorAddress } from "#/server/cookie";
import { checkSignIn } from "#/server/sign-in";

export const Route = createFileRoute("/api/app/sign-in")({
	server: {
		handlers: {
			POST: ({ request }) => {
				const address = visitorAddress();
				return appSignIn(env, request, async (input) =>
					checkSignIn(env, await convexLimiter(), { ...input, address }),
				);
			},
		},
	},
});
