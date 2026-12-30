import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

/** What the browser may know. Server variables are in `env.server.ts`. */
export const env = createEnv({
	clientPrefix: "VITE_",
	client: {
		// Optional until M1, so the app and CI run without a Convex deployment.
		VITE_CONVEX_URL: z.url().optional(),
	},
	runtimeEnv: import.meta.env,
	emptyStringAsUndefined: true,
});
