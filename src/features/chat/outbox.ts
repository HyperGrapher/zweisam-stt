import type { Draft } from "../dock/use-dock";

/** A message that the server hasn't confirmed yet. */
export interface Unsent extends Draft {
	clientId: string;
	at: number;
}

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function parse(raw: string | null): readonly Unsent[] {
	try {
		const list = JSON.parse(raw ?? "[]");
		return Array.isArray(list) ? list : [];
	} catch {
		return [];
	}
}

/**
 * Unsent messages, oldest first. They stay in `localStorage` until the server
 * has them, so they survive a closed app. Every change reads the store first,
 * because a second tab may have changed it.
 */
export function createOutbox(key: string, store: Store) {
	const listeners = new Set<() => void>();
	let raw = store.getItem(key);
	let list = parse(raw);

	const tell = () => {
		for (const listener of listeners) listener();
	};
	const refresh = () => {
		const now = store.getItem(key);
		if (now === raw) return;
		raw = now;
		list = parse(raw);
		tell();
	};
	const save = (next: readonly Unsent[]) => {
		list = next;
		try {
			if (next.length > 0) store.setItem(key, JSON.stringify(next));
			else store.removeItem(key);
		} catch {
			// The storage is full. The message still goes out while the app is open.
		}
		raw = store.getItem(key);
		tell();
	};

	return {
		/** The same array until something changes, as React wants it. */
		get: () => list,
		add(message: Unsent) {
			refresh();
			save([...list, message]);
		},
		remove(clientId: string) {
			refresh();
			save(list.filter((message) => message.clientId !== clientId));
		},
		refresh,
		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		},
	};
}
