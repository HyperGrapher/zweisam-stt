import { remember } from "./device";

/** Set while the person wants notifications here. */
const WANTED = "notify";
/** Set once the hint was there. */
export const ASKED = "notify-asked";

export interface Subscription {
	endpoint: string;
	p256dh: string;
	auth: string;
}
type Save = (subscription: Subscription) => Promise<unknown>;
type Remove = (args: { endpoint: string }) => Promise<unknown>;

/** On an iPhone this is true only inside the installed app. */
export const canPush = () =>
	"serviceWorker" in navigator &&
	"PushManager" in window &&
	"Notification" in window;

export type PushState = "on" | "off" | "blocked" | "missing";
export function pushState(): PushState {
	if (!canPush()) return "missing";
	if (Notification.permission === "denied") return "blocked";
	return Notification.permission === "granted" && remember.has(WANTED)
		? "on"
		: "off";
}

const bytes = (text: string) =>
	Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) =>
		c.charCodeAt(0),
	);

const sameKey = (a: ArrayBuffer | null | undefined, b: Uint8Array) => {
	const there = new Uint8Array(a ?? new ArrayBuffer(0));
	return there.length === b.length && there.every((byte, i) => byte === b[i]);
};

/** Signs this phone up, or does it again if it got lost or the key is new. */
async function connect(key: string, save: Save) {
	await navigator.serviceWorker.register("/sw.js");
	const { pushManager } = await navigator.serviceWorker.ready;
	const applicationServerKey = bytes(key);
	let mine = await pushManager.getSubscription();
	if (
		mine &&
		!sameKey(mine.options.applicationServerKey, applicationServerKey)
	) {
		await mine.unsubscribe();
		mine = null;
	}
	mine ??= await pushManager.subscribe({
		userVisibleOnly: true,
		applicationServerKey,
	});
	const { p256dh, auth } = mine.toJSON().keys ?? {};
	await save({ endpoint: mine.endpoint, p256dh, auth });
}

/** Call it right from a tap, or the phone doesn't ask. */
export async function turnOn(key: string, save: Save): Promise<PushState> {
	const answer = await Notification.requestPermission();
	remember.set(ASKED, true);
	if (answer !== "granted") return pushState();
	await connect(key, save);
	remember.set(WANTED, true);
	return pushState();
}

/** When the app opens: what the phone and Convex know may have drifted apart. */
export async function keepPush(key: string, save: Save) {
	if (pushState() === "on") await connect(key, save);
}

async function disconnect(remove?: Remove) {
	const registration = await navigator.serviceWorker.getRegistration();
	const mine = await registration?.pushManager.getSubscription();
	if (!mine) return;
	// The phone first: from here on nothing arrives, even without a connection.
	await mine.unsubscribe();
	await remove?.({ endpoint: mine.endpoint });
}

export async function turnOff(remove: Remove): Promise<PushState> {
	remember.set(WANTED, false);
	await disconnect(remove);
	return pushState();
}

/** At sign-out. Never fails and never takes long. */
export async function leavePush(remove?: Remove) {
	remember.set(WANTED, false);
	remember.set(ASKED, false);
	if (!canPush()) return;
	showUnread(0);
	await Promise.race([
		disconnect(remove).catch(() => {}),
		new Promise((resolve) => setTimeout(resolve, 2000)),
	]);
}

/** The number on the icon. When all is read, the notification goes too. */
export function showUnread(count: number) {
	const badge = navigator as Partial<Navigator>;
	badge.setAppBadge?.(count).catch(() => {}); // 0 takes it away
	if (count > 0 || !canPush()) return;
	navigator.serviceWorker
		.getRegistration()
		.then((registration) => registration?.getNotifications())
		.then((all) => {
			for (const notification of all ?? []) notification.close();
		})
		.catch(() => {});
}
