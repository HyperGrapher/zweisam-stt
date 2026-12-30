import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

/** What the browser may know. Server variables are in `env.server.ts`. */
export const env = createEnv({
	clientPrefix: "VITE_",
	client: {
		VITE_CONVEX_URL: z.url(),
	},
	runtimeEnv: import.meta.env,
	emptyStringAsUndefined: true,
});
