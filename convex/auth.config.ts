import type { AuthConfig } from "convex/server";

const jwks = process.env.AUTH_JWKS;
if (!jwks) throw new Error("AUTH_JWKS is not set in this Convex deployment");

// Only tokens signed by our own server count. See docs/plan/sign-in.md.
export default {
	providers: [
		{
			type: "customJwt",
			applicationID: "zweisam-convex", // must equal "aud"
			issuer: "https://zweisam-stt", // must equal "iss"
			jwks, // public key as a data: URI
			algorithm: "ES256",
		},
	],
} satisfies AuthConfig;
