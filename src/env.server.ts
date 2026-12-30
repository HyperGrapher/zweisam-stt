import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

/**
 * Secrets for our own server, used from M1 on. Read from `process.env`, because
 * Vite puts only `VITE_` variables into `import.meta.env`.
 * Never import this file from code that reaches the browser.
 */
export const env = createEnv({
	server: {
		USER_BURAK_EMAIL: z.email(),
		USER_BURAK_PASSWORD_HASH: z.string().min(1),
		USER_SUSI_EMAIL: z.email(),
		USER_SUSI_PASSWORD_HASH: z.string().min(1),
		SESSION_SECRET: z.string().min(1),
		AUTH_PRIVATE_KEY: z.string().min(1),
		AUTH_KEY_ID: z.string().min(1),
	},
	runtimeEnv: process.env,
	emptyStringAsUndefined: true,
});
