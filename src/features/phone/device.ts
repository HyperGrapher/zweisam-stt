import { useSyncExternalStore } from "react";

/** Chrome's own event, which TypeScript doesn't know. */
interface InstallOffer extends Event {
	prompt(): Promise<unknown>;
}

export type Phone = "iphone" | "android";

export function phoneOf(agent: string, touchPoints: number): Phone | undefined {
	if (/iPhone|iPad|iPod/.test(agent)) return "iphone";
	// An iPad says it is a Mac, but a Mac has no touch screen.
	if (/Macintosh/.test(agent) && touchPoints > 1) return "iphone";
	return /Android/.test(agent) ? "android" : undefined;
}

export const phone = () =>
	phoneOf(navigator.userAgent, navigator.maxTouchPoints);

export const isInstalled = () =>
	matchMedia("(display-mode: standalone)").matches ||
	(navigator as { standalone?: boolean }).standalone === true;

// The offer can come before React is there, so it is kept here.
let offer: InstallOffer | undefined;
const listeners = new Set<() => void>();
const change = (next: InstallOffer | undefined) => {
	offer = next;
	for (const listener of listeners) listener();
};
if (typeof window !== "undefined") {
	window.addEventListener("beforeinstallprompt", (event) => {
		event.preventDefault(); // no banner of its own
		change(event as InstallOffer);
	});
	window.addEventListener("appinstalled", () => change(undefined));
}

/** Opens the browser's own question, or `undefined` if it has none. */
export function useInstall() {
	const now = useSyncExternalStore(
		(listener) => {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
		() => offer,
		() => undefined,
	);
	return (
		now &&
		(() => {
			change(undefined); // it works only once
			now.prompt().catch(() => {});
		})
	);
}

/** Remembered on this phone. In a private window it may not be possible. */
export const remember = {
	has(name: string) {
		try {
			return localStorage.getItem(`zweisam:${name}`) !== null;
		} catch {
			return true; // then rather never ask than every time
		}
	},
	set(name: string, on: boolean) {
		try {
			if (on) localStorage.setItem(`zweisam:${name}`, "1");
			else localStorage.removeItem(`zweisam:${name}`);
		} catch {}
	},
};
