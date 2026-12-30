import { createFileRoute } from "@tanstack/react-router";
import { env } from "#/env.server";
import { appToken } from "#/server/app-api";

export const Route = createFileRoute("/api/app/token")({
	server: {
		handlers: { POST: ({ request }) => appToken(env, request) },
	},
});
