/** How long an unread message stays ringed, once it is on screen. */
export const HOLD = 5000;
/** The pause between two rings that fade. */
export const STAGGER = 600;

/**
 * Each ringed message fades a while after somebody could see it, and never two
 * at once: the oldest first. `seen` gives the ringed ones on screen, the oldest
 * first.
 */
export function fader(seen: () => string[], fade: (key: string) => void) {
	const timers = new Map<string, ReturnType<typeof setTimeout>>();
	/** When the last one planned fades. */
	let last = 0;

	function start() {
		for (const key of seen()) {
			if (timers.has(key)) continue;
			const now = Date.now();
			last = Math.max(now + HOLD, last + STAGGER);
			timers.set(
				key,
				setTimeout(() => {
					timers.delete(key);
					fade(key);
				}, last - now),
			);
		}
	}

	/** Away from the app, the time starts again. */
	function stop() {
		for (const timer of timers.values()) clearTimeout(timer);
		timers.clear();
		last = 0;
	}

	return { start, stop };
}
