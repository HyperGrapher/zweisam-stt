// Run on your own computer: node scripts/auth-setup.mjs
// Asks for both emails and passwords and prints the values to paste into Vercel and Convex.
// Nothing is saved or sent. Close the terminal when you are done.
import { generateKeyPairSync, randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline/promises";

const rl = createInterface({ input: process.stdin, output: process.stdout });
/** @param {string} password */
const hash = (password) => {
	const salt = randomBytes(16);
	const key = scryptSync(password.normalize("NFKC"), salt, 32, {
		N: 32768,
		r: 8,
		p: 1,
		maxmem: 64 * 1024 * 1024,
	});
	return [
		"scrypt",
		32768,
		8,
		1,
		salt.toString("base64url"),
		key.toString("base64url"),
	].join(":");
};
const lines = [];
for (const who of ["BURAK", "SUSI"]) {
	const email = (await rl.question(`Email for ${who}: `)).trim().toLowerCase();
	const password = await rl.question(
		`Password for ${who} (12 characters or more): `,
	);
	if (!email.includes("@") || password.length < 12) {
		console.error("Email or password is not usable. Start again.");
		process.exit(1);
	}
	lines.push(
		`USER_${who}_EMAIL=${email}`,
		`USER_${who}_PASSWORD_HASH=${hash(password)}`,
	);
}
rl.close();
const { publicKey, privateKey } = generateKeyPairSync("ec", {
	namedCurve: "P-256",
});
const jwk = {
	...publicKey.export({ format: "jwk" }),
	kid: randomBytes(6).toString("hex"),
	alg: "ES256",
	use: "sig",
};
const jwks = Buffer.from(JSON.stringify({ keys: [jwk] })).toString("base64");
lines.push(`SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
lines.push(
	`AUTH_PRIVATE_KEY=${privateKey.export({ format: "der", type: "pkcs8" }).toString("base64")}`,
);
lines.push(`AUTH_KEY_ID=${jwk.kid}`);
console.log(
	`\n--- Vercel ---\n${lines.join("\n")}\n\n--- Convex ---\nAUTH_JWKS=data:text/plain;charset=utf-8;base64,${jwks}\n`,
);
