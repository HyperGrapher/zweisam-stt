import {
	type RefObject,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { fader } from "./fade";

/**
 * The keys of the messages to ring: what came in and wasn't read. Being read
 * doesn't take the ring away, time on screen does.
 */
export function useFresh(
	ref: RefObject<HTMLElement | null>,
	unread: readonly string[],
	active: boolean,
): ReadonlySet<string> {
	const [fresh, setFresh] = useState<ReadonlySet<string>>(() => new Set());
	/** The same, but always the newest. */
	const ringed = useRef(new Set<string>());
	/** Ringed once, so it doesn't light up again. */
	const lit = useRef(new Set<string>());
	const onScreen = useRef(new Set<string>());
	const [rounds] = useState(() =>
		fader(
			() =>
				[...(ref.current?.querySelectorAll<HTMLElement>("[data-key]") ?? [])]
					.map((item) => item.dataset.key ?? "")
					.filter(
						(key) => onScreen.current.has(key) && ringed.current.has(key),
					),
			(key) => {
				ringed.current.delete(key);
				setFresh(new Set(ringed.current));
			},
		),
	);

	useLayoutEffect(() => {
		const added = unread.filter((key) => !lit.current.has(key));
		if (added.length === 0) return;
		for (const key of added) {
			lit.current.add(key);
			ringed.current.add(key);
		}
		setFresh(new Set(ringed.current));
	}, [unread]);

	useEffect(() => {
		const list = ref.current;
		if (!list || !active || fresh.size === 0) return;
		const start = () => {
			if (document.visibilityState === "visible") rounds.start();
			else rounds.stop();
		};
		const observer = new IntersectionObserver(
			(entries) => {
				for (const { target, isIntersecting } of entries) {
					const key = (target as HTMLElement).dataset.key ?? "";
					if (isIntersecting) onScreen.current.add(key);
					else onScreen.current.delete(key);
				}
				start();
			},
			{ root: list, rootMargin: "-24px 0px" },
		);
		for (const item of list.querySelectorAll("[data-fresh]")) {
			observer.observe(item);
		}
		document.addEventListener("visibilitychange", start);
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", start);
		};
	}, [ref, fresh, active, rounds]);

	useEffect(() => {
		if (!active) rounds.stop();
		return rounds.stop;
	}, [active, rounds]);

	return fresh;
}
