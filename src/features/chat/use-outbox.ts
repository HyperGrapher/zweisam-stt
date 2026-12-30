import {
	useConvexAuth,
	useConvexConnectionState,
	useMutation,
} from "convex/react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { api } from "../../../convex/_generated/api";
import type { Person } from "../../../convex/lib/person";
import type { Draft } from "../dock/use-dock";
import { createOutbox } from "./outbox";

const outboxes = new Map<Person, ReturnType<typeof createOutbox>>();

function outboxOf(person: Person) {
	let outbox = outboxes.get(person);
	if (!outbox) {
		outbox = createOutbox(`zweisam:outbox:${person}`, localStorage);
		outboxes.set(person, outbox);
	}
	return outbox;
}

/** Holds messages until the server has them, and sends them in order. */
export function useOutbox(person: Person) {
	const outbox = outboxOf(person);
	const unsent = useSyncExternalStore(outbox.subscribe, outbox.get);
	const { isAuthenticated } = useConvexAuth();
	const deliver = useMutation(api.messages.send);
	const [failures, setFailures] = useState(0);

	useEffect(() => {
		window.addEventListener("storage", outbox.refresh);
		return () => window.removeEventListener("storage", outbox.refresh);
	}, [outbox]);

	const next = unsent[0];
	useEffect(() => {
		if (!isAuthenticated || !next) return;
		let stopped = false;
		// Convex itself waits for the connection. After a refusal we ask again
		// later. `clientId` makes sure that nothing arrives twice.
		const pause = failures && Math.min(2000 * 2 ** failures, 60_000);
		const timer = setTimeout(async () => {
			const { at: _, ...message } = next;
			try {
				await deliver(message);
				outbox.remove(next.clientId);
				if (!stopped) setFailures(0);
			} catch {
				if (!stopped) setFailures((count) => count + 1);
			}
		}, pause);
		return () => {
			stopped = true;
			clearTimeout(timer);
		};
	}, [isAuthenticated, next, failures, deliver, outbox]);

	const send = useCallback(
		(draft: Draft) =>
			outbox.add({ ...draft, clientId: crypto.randomUUID(), at: Date.now() }),
		[outbox],
	);
	return { unsent, send, stuck: failures > 0 };
}

const NOTICE_AFTER = 3000;

/** Short gaps, such as while the app starts, are not worth a notice. */
export function useOffline() {
	const { isWebSocketConnected } = useConvexConnectionState();
	const online = useSyncExternalStore(subscribeOnline, () => navigator.onLine);
	const [long, setLong] = useState(false);
	useEffect(() => {
		if (isWebSocketConnected) return setLong(false);
		const timer = setTimeout(setLong, NOTICE_AFTER, true);
		return () => clearTimeout(timer);
	}, [isWebSocketConnected]);
	return !online || (long && !isWebSocketConnected);
}

function subscribeOnline(listener: () => void) {
	window.addEventListener("online", listener);
	window.addEventListener("offline", listener);
	return () => {
		window.removeEventListener("online", listener);
		window.removeEventListener("offline", listener);
	};
}
