import { type ScryptOptions, scrypt, timingSafeEqual } from "node:crypto";

const derive = (password: string, salt: Buffer, options: ScryptOptions) =>
	new Promise<Buffer>((resolve, reject) => {
		scrypt(password.normalize("NFKC"), salt, 32, options, (error, key) =>
			error ? reject(error) : resolve(key),
		);
	});

/**
 * Checked when nobody has the email, so that takes as long as a wrong password.
 * It belongs to no password: the key is all zeros.
 */
const NOBODY = [
	"scrypt",
	32768,
	8,
	1,
	Buffer.alloc(16).toString("base64url"),
	Buffer.alloc(32).toString("base64url"),
].join(":");

/** Compares a password with a hash from `scripts/auth-setup.mjs`. */
export async function verifyPassword(
	password: string,
	hash: string | undefined,
): Promise<boolean> {
	const [kind, n, r, p, salt, key] = (hash ?? NOBODY).split(":");
	if (kind !== "scrypt" || !salt || !key) {
		throw new Error("A password hash has the wrong format");
	}
	const expected = Buffer.from(key, "base64url");
	const actual = await derive(password, Buffer.from(salt, "base64url"), {
		N: Number(n),
		r: Number(r),
		p: Number(p),
		maxmem: 64 * 1024 * 1024,
	});
	return (
		expected.length === actual.length &&
		timingSafeEqual(expected, actual) &&
		hash !== undefined
	);
}
