import { useSyncExternalStore } from "react";

export const THEMES = ["auto", "light", "dark"] as const;
export type Theme = (typeof THEMES)[number];

/** Also in theme-script.js, which is what shows the choice. */
const KEY = "zweisam:theme";

function read(): Theme {
	const choice = localStorage.getItem(KEY);
	return choice === "light" || choice === "dark" ? choice : "auto";
}

function subscribe(listener: () => void) {
	window.addEventListener(KEY, listener);
	window.addEventListener("storage", listener);
	return () => {
		window.removeEventListener(KEY, listener);
		window.removeEventListener("storage", listener);
	};
}

/** Kept on this device only, each phone has its own. */
export function chooseTheme(theme: Theme) {
	if (theme === "auto") localStorage.removeItem(KEY);
	else localStorage.setItem(KEY, theme);
	window.dispatchEvent(new Event(KEY));
}

export const useTheme = () =>
	useSyncExternalStore<Theme>(subscribe, read, () => "auto");
