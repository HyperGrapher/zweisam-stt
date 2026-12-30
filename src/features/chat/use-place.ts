import {
	type RefObject,
	useCallback,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { flushSync } from "react-dom";

const GAP = 14;
const itemsOf = (list: HTMLElement) =>
	list.querySelectorAll<HTMLElement>("[data-key]");

/**
 * Keeps the list where the person is reading: at the end, or at the message
 * that is at the top edge. Browsers have something like it built in, but
 * iPhones don't, so it is switched off and done here for all of them.
 */
export function usePlace(
	ref: RefObject<HTMLElement | null>,
	keys: readonly string[],
	firstUnread: string | undefined,
) {
	const place = useRef({
		atEnd: true,
		item: null as Element | null,
		top: 0,
		scroll: 0,
		height: 0,
	});
	const known = useRef<ReadonlySet<string> | null>(null);
	/** The first new message below what is on screen. */
	const [below, setBelow] = useState<string>();

	const save = useCallback(
		(slack = 40) => {
			const list = ref.current;
			if (!list) return;
			const edge = list.getBoundingClientRect().top;
			const items = itemsOf(list);
			// The first one that isn't completely above the edge.
			let from = 0;
			let to = items.length - 1;
			while (from < to) {
				const middle = (from + to) >> 1;
				if (items[middle].getBoundingClientRect().bottom > edge) to = middle;
				else from = middle + 1;
			}
			const item = items[from] ?? null;
			const atEnd =
				list.scrollHeight - list.scrollTop - list.clientHeight <= slack;
			place.current = {
				atEnd,
				item,
				top: item ? item.getBoundingClientRect().top - edge : 0,
				scroll: list.scrollTop,
				height: list.scrollHeight - list.clientHeight,
			};
			if (atEnd) setBelow(undefined);
		},
		[ref],
	);

	/** After something changed its height: back to where the person was. */
	const restore = useCallback(() => {
		const list = ref.current;
		if (!list) return;
		const { atEnd, item, top, scroll, height } = place.current;
		const heightNow = list.scrollHeight - list.clientHeight;
		// What the person scrolled since then, and we haven't heard of yet.
		const moved = list.scrollTop - scroll;
		const leftEnd = moved < -1 && heightNow >= height;
		if (atEnd && !leftEnd) list.scrollTop = list.scrollHeight;
		else if (item?.isConnected) {
			const edge = list.getBoundingClientRect().top;
			const now = item.getBoundingClientRect().top - edge;
			list.scrollTop += now - (top - moved);
		}
		save();
	}, [ref, save]);

	const onScroll = useCallback(() => {
		const list = ref.current;
		if (!list) return;
		// Something may have grown before this event came. Without restoring,
		// that would look as if the person had scrolled.
		if (list.scrollHeight - list.clientHeight !== place.current.height) {
			restore();
		} else save();
	}, [ref, restore, save]);

	/** To the end, or to the start of this message if that is further up. */
	const show = useCallback(
		(key: string | undefined, behavior: ScrollBehavior = "instant") => {
			const list = ref.current;
			if (!list) return;
			const item = [...itemsOf(list)].find((item) => item.dataset.key === key);
			const top = item
				? list.scrollTop +
					item.getBoundingClientRect().top -
					list.getBoundingClientRect().top -
					GAP
				: list.scrollHeight;
			list.scrollTo({ top, behavior });
			if (behavior === "instant") save();
		},
		[ref, save],
	);

	useLayoutEffect(() => {
		const list = ref.current;
		if (!list || keys.length === 0) return;
		const before = known.current;
		known.current = new Set(keys);
		if (!before) return show(firstUnread);

		const oldest = keys.findIndex((key) => before.has(key));
		const fresh = keys.filter((key, i) => i > oldest && !before.has(key));
		const items = [...itemsOf(list)].filter((item) =>
			fresh.includes(item.dataset.key ?? ""),
		);
		const sent = items.find((item) => item.dataset.mine);
		if (sent) show(sent.dataset.key);
		else if (fresh.length > 0 && place.current.atEnd) show(fresh[0]);
		else {
			restore();
			if (fresh.length > 0) setBelow((key) => key ?? fresh[0]);
		}
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		for (const item of items) {
			item.animate(
				[{ opacity: 0, transform: "translateY(14px) scale(.94)" }, {}],
				{ duration: 280, easing: "cubic-bezier(.2,1.2,.4,1)" },
			);
		}
	}, [ref, keys, firstUnread, show, restore]);

	// The keyboard, the dock and late fonts change heights too.
	useEffect(() => {
		const list = ref.current;
		if (!list) return;
		const observer = new ResizeObserver(restore);
		observer.observe(list);
		if (list.firstElementChild) observer.observe(list.firstElementChild);
		return () => observer.disconnect();
	}, [ref, restore]);

	/** Opens a text downwards. When shortening, the button stays under the finger. */
	const toggle = useCallback(
		(button: HTMLElement, opening: boolean, change: () => void) => {
			const before = button.getBoundingClientRect().top;
			flushSync(change);
			if (!opening && ref.current) {
				ref.current.scrollTop += button.getBoundingClientRect().top - before;
			}
			save(1);
		},
		[ref, save],
	);

	return { onScroll, show, toggle, below };
}
