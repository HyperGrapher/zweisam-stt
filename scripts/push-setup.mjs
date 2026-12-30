// Run on your own computer: pnpm push:setup
// Makes the keys for notifications and prints the three values to paste into Convex.
// Nothing is saved or sent. Run it twice: once for production, once for development.
import { createInterface } from "node:readline/promises";
import { generateVAPIDKeys } from "web-push";

const rl = createInterface({ input: process.stdin, output: process.stdout });
console.log(
	"Google and Apple get a contact address with every notification, in case something is wrong.",
);
const email = (await rl.question("Your email: ")).trim();
rl.close();
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
	console.error("That is not an email address. Start again.");
	process.exit(1);
}
const { publicKey, privateKey } = generateVAPIDKeys();
console.log(
	`\n--- Convex ---\nVAPID_PUBLIC_KEY=${publicKey}\nVAPID_PRIVATE_KEY=${privateKey}\nVAPID_SUBJECT=mailto:${email}\n`,
);
