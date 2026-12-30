/** How fast this phone writes, measured once with a short clip. */

const KEY = "zweisam:speech-speed";
export const THREADS_TO_TRY = [1, 2, 4] as const;

export interface Speed {
	threads: number;
	/** How long 10 seconds of speech take. */
	ms: number;
}

const cores = () => navigator.hardwareConcurrency || 1;

/** Half the cores, because on phones the other half is slow. */
export const guessThreads = (count = cores()) =>
	Math.max(1, Math.min(4, Math.floor(count / 2)));

export function readSpeed(): Speed | null {
	try {
		const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
		return Number.isInteger(saved?.threads) && saved.threads > 0 ? saved : null;
	} catch {
		return null;
	}
}
export const saveSpeed = (speed: Speed) =>
	localStorage.setItem(KEY, JSON.stringify(speed));

export const threadsToTry = () =>
	window.crossOriginIsolated
		? THREADS_TO_TRY.filter((count) => count <= cores())
		: [1];

export const fastest = (tried: readonly Speed[]) =>
	tried.reduce((best, next) => (next.ms < best.ms ? next : best));
