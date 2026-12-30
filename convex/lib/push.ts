/** All three or none: with only some of them nothing could be sent. */
export function pushKeys() {
	const subject = process.env.VAPID_SUBJECT;
	const publicKey = process.env.VAPID_PUBLIC_KEY;
	const privateKey = process.env.VAPID_PRIVATE_KEY;
	return subject && publicKey && privateKey
		? { subject, publicKey, privateKey }
		: null;
}

const SERVICES = [
	"fcm.googleapis.com",
	".push.apple.com",
	".push.services.mozilla.com",
	".notify.windows.com",
];

/** Our server writes to this address, so it has to be a real push service. */
export function isPushAddress(address: string) {
	if (address.length > 2000) return false;
	let url: URL;
	try {
		url = new URL(address);
	} catch {
		return false;
	}
	return (
		url.protocol === "https:" &&
		url.port === "" &&
		SERVICES.some((name) =>
			name.startsWith(".")
				? url.hostname.endsWith(name)
				: url.hostname === name,
		)
	);
}
