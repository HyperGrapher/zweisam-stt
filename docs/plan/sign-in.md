# Sign-in

Two people, set up by hand, no registration and no password reset. To change a password, Burak runs the script again and replaces all values, in Vercel and in Convex. That signs everyone out once.

## Set-up script

Put this in `scripts/auth-setup.mjs`. It needs only Node. It was run once while writing this plan: the hash verifies, and a token signed with the private key passes against the public key.

```js
// Run on your own computer: node scripts/auth-setup.mjs
// Asks for both emails and passwords and prints the values to paste into Vercel and Convex.
// Nothing is saved or sent. Close the terminal when you are done.
import { generateKeyPairSync, randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const hash = (password) => {
  const salt = randomBytes(16);
  const key = scryptSync(password.normalize("NFKC"), salt, 32, { N: 32768, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });
  return ["scrypt", 32768, 8, 1, salt.toString("base64url"), key.toString("base64url")].join(":");
};
const lines = [];
for (const who of ["BURAK", "SUSI"]) {
  const email = (await rl.question(`Email for ${who}: `)).trim().toLowerCase();
  const password = await rl.question(`Password for ${who} (12 characters or more): `);
  if (!email.includes("@") || password.length < 12) { console.error("Email or password is not usable. Start again."); process.exit(1); }
  lines.push(`USER_${who}_EMAIL=${email}`, `USER_${who}_PASSWORD_HASH=${hash(password)}`);
}
rl.close();
const { publicKey, privateKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: randomBytes(6).toString("hex"), alg: "ES256", use: "sig" };
const jwks = Buffer.from(JSON.stringify({ keys: [jwk] })).toString("base64");
lines.push(`SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
lines.push(`AUTH_PRIVATE_KEY=${privateKey.export({ format: "der", type: "pkcs8" }).toString("base64")}`);
lines.push(`AUTH_KEY_ID=${jwk.kid}`);
console.log(`\n--- Vercel ---\n${lines.join("\n")}\n\n--- Convex ---\nAUTH_JWKS=data:text/plain;charset=utf-8;base64,${jwks}\n`);
```

## Signing in

`signIn` is a TanStack Start server function (`method: "POST"`).

1. Ask Convex whether this try is allowed: at most 5 failures in 15 minutes for the same email and network address, and 30 an hour for the same email. The key is a SHA-256 of the values, so no address is stored.
2. Check the password with `scrypt` and `timingSafeEqual`. For an unknown email, check against a dummy hash, so both cases take the same time.
3. On failure, record it and answer with one message for both cases.
4. On success, set the cookie.

**Cookie:** `__Host-zweisam` in production and `zweisam` on localhost. `httpOnly`, `secure` in production, `sameSite: "lax"`, `path: "/"`, 90 days. Its value is a token signed with `SESSION_SECRET` (HS256, library `jose`) that holds the person and the first 12 characters of a SHA-256 of their password hash. When the password changes, that part no longer matches and every device is signed out. Renew the cookie when it is older than 7 days.

TanStack Start checks that server function calls come from our own site as long as there is no `src/start.ts`. If you add that file, add `createCsrfMiddleware()` to it.

## Token for Convex

`getConvexToken` is a server function that reads the cookie and returns a token, or `null`:

- signed with `AUTH_PRIVATE_KEY`, `alg: "ES256"`, header with `kid` and `typ: "JWT"`
- `sub` is `burak` or `susi`, `iss` is `https://zweisam-stt`, `aud` is `zweisam-convex`, with `iat`, valid for 25 hours, so that it is renewed about once a day. After a new password a device that is connected stays in for up to that long

`iss` is only a fixed name. Nothing has to exist at that address.

```ts
// convex/auth.config.ts
import type { AuthConfig } from "convex/server";

export default {
  providers: [
    {
      type: "customJwt",
      applicationID: "zweisam-convex", // must equal "aud"
      issuer: "https://zweisam-stt", // must equal "iss"
      jwks: process.env.AUTH_JWKS!, // public key as a data: URI
      algorithm: "ES256",
    },
  ],
} satisfies AuthConfig;
```

`AUTH_JWKS` has to be set in a Convex deployment before the first push with this file, or the push fails.

```ts
// convex/lib/person.ts
import type { Auth } from "convex/server";

export async function requirePerson(ctx: { auth: Auth }): Promise<"burak" | "susi"> {
  const who = (await ctx.auth.getUserIdentity())?.subject;
  if (who !== "burak" && who !== "susi") throw new Error("Not signed in");
  return who;
}
```

On the client, wrap the app in `ConvexProviderWithAuth` from `convex/react`. Its `useAuth` hook calls `getConvexToken` in `fetchAccessToken`, wrapped in `useCallback`, with the returned object in `useMemo`. When the token comes back `null`, go to `/sign-in`.

**Our server talking to Convex.** The functions in `convex/signIn.ts` must not be open to browsers. The server calls them through `ConvexHttpClient` with a token whose `sub` is `server`, valid for one minute. They check for that with `requireServer(ctx)`. `getConvexToken` can never return such a token.

## Android app

The Android app (`HyperGrapher/zweisam-android`) has no cookie. It keeps its session itself and uses two addresses, in `src/routes/api/app/`. The code is in `src/server/app-api.ts`.

| Address | Send | Answer |
|---|---|---|
| `POST /api/app/sign-in` | JSON `{ email, password }` | 200 `{ person, session, token }`. 401 `{ reason: "wrong" }`. 429 `{ reason: "locked" }`. 400 or 503 `{ reason: "failed" }` |
| `POST /api/app/token` | header `Authorization: Bearer <session>` | 200 `{ person, token }`, and `session` when the old one is due for renewal. 401 `{ reason: "signed_out" }` |

`session` is the cookie's value and `token` the one for Convex. So the 90 days, the renewal after 7 days, the limits for wrong tries and signing out by a new password hold there too. No cookie is read or set, and there are no CORS headers, so other websites can't read the answers.

## Done when

- Every public Convex function refuses calls without a token, with an expired one, and with `sub: "server"` or anything else.
- The sixth wrong try shows the paused screen.
- Changing a password hash signs that person out on all devices.
- No secret and no password appears in the browser bundle, the logs or an error.
