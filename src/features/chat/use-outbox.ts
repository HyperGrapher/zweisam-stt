import {
	useConvexAuth,
	useConvexConnectionState,
	useMutation,
} from "convex/react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { api } from "../../../convex/_generated/api";
import type { Person } from "../../../convex/lib/person";
import type { Draft } from "../dock/use-dock";
import { createOutbox, type Unsent } from "./outbox";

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

/** A message that is on its way for longer doesn't look sent. */
const LATE_AFTER = 2000;

/** Draws again when the next unsent message gets old, and says which ones are. */
export function useLate(unsent: readonly Unsent[]) {
	const [now, setNow] = useState(Date.now);
	useEffect(() => {
		const next = unsent.find(({ at }) => at + LATE_AFTER > now);
		if (!next) return;
		const wait = Math.max(0, next.at + LATE_AFTER - Date.now());
		const timer = setTimeout(() => setNow(Date.now()), wait);
		return () => clearTimeout(timer);
	}, [unsent, now]);
	return (at: number) => at + LATE_AFTER <= now;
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
