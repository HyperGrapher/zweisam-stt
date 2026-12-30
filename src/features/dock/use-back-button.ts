import { useEffect, useRef } from "react";

/**
 * While `open`, the phone's back button closes the editor instead of leaving
 * the app. Goes around the router, because it is still the same page.
 */
export function useBackButton(open: boolean, close: () => void) {
	const latest = useRef(close);
	latest.current = close;
	useEffect(() => {
		if (!open) return;
		let left = false;
		History.prototype.pushState.call(history, history.state, "");
		const back = () => {
			left = true;
			latest.current();
		};
		window.addEventListener("popstate", back);
		return () => {
			window.removeEventListener("popstate", back);
			if (!left) history.back();
		};
	}, [open]);
}
