import { createPrivateKey } from "node:crypto";
import { SignJWT } from "jose";
import type { Person } from "../../convex/lib/person";
import type { ServerEnv } from "./people";

// The same values are in convex/auth.config.ts.
export const ISSUER = "https://zweisam-stt";
export const AUDIENCE = "zweisam-convex";

const sign = (env: ServerEnv, subject: Person | "server", lifetime: string) =>
	new SignJWT()
		.setProtectedHeader({ alg: "ES256", kid: env.AUTH_KEY_ID, typ: "JWT" })
		.setSubject(subject)
		.setIssuer(ISSUER)
		.setAudience(AUDIENCE)
		.setIssuedAt()
		.setExpirationTime(lifetime)
		.sign(
			createPrivateKey({
				key: Buffer.from(env.AUTH_PRIVATE_KEY, "base64"),
				format: "der",
				type: "pkcs8",
			}),
		);

/** What a phone uses to talk to Convex. */
export const createPersonToken = (env: ServerEnv, person: Person) =>
	sign(env, person, "10m");

/** What our own server uses. Never send this one to a browser. */
export const createServerToken = (env: ServerEnv) => sign(env, "server", "1m");
