import { useMutation } from "convex/react";
import { type RefObject, useEffect, useRef } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

/** Marks messages as read once they are on screen and the page is visible. */
export function useRead(
	ref: RefObject<HTMLElement | null>,
	unread: readonly string[],
) {
	const markRead = useMutation(api.messages.markRead);
	const told = useRef(new Set<string>());

	useEffect(() => {
		const list = ref.current;
		if (!list || unread.length === 0) return;
		const onScreen = new Set<string>();
		const tell = () => {
			if (document.visibilityState !== "visible") return;
			const ids = [...onScreen].filter((id) => !told.current.has(id));
			if (ids.length === 0) return;
			for (const id of ids) told.current.add(id);
			markRead({ ids: ids.slice(0, 100) as Id<"messages">[] }).catch(() => {
				for (const id of ids) told.current.delete(id);
			});
		};
		const observer = new IntersectionObserver(
			(entries) => {
				for (const { target, isIntersecting } of entries) {
					const id = (target as HTMLElement).dataset.unread;
					if (!id) continue;
					if (isIntersecting) onScreen.add(id);
					else onScreen.delete(id);
				}
				tell();
			},
			{ root: list, rootMargin: "-24px 0px" },
		);
		for (const item of list.querySelectorAll("[data-unread]")) {
			observer.observe(item);
		}
		document.addEventListener("visibilitychange", tell);
		return () => {
			observer.disconnect();
			document.removeEventListener("visibilitychange", tell);
		};
	}, [ref, unread, markRead]);
}
