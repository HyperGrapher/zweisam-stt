import { type RefObject, useEffect } from "react";

/**
 * Keeps an element exactly over what is visible above the phone's keyboard.
 * iPhones don't make the page smaller for it, so we follow `visualViewport`.
 */
export function useVisibleArea(ref: RefObject<HTMLElement | null>) {
	useEffect(() => {
		const viewport = window.visualViewport;
		if (!viewport) return;
		const place = () => {
			const element = ref.current;
			if (!element || viewport.scale > 1.01) return; // zoomed in by hand
			element.style.top = `${viewport.offsetTop}px`;
			element.style.height = `${viewport.height}px`;
			const field = document.activeElement;
			if (field instanceof HTMLTextAreaElement) showCursor(field);
		};
		place();
		viewport.addEventListener("resize", place);
		viewport.addEventListener("scroll", place);
		// Installed iPhone apps can miss the resize when the keyboard closes.
		const later = () => setTimeout(place, 300);
		window.addEventListener("focusout", later);
		return () => {
			viewport.removeEventListener("resize", place);
			viewport.removeEventListener("scroll", place);
			window.removeEventListener("focusout", later);
		};
	}, [ref]);
}

const COPIED = [
	"font",
	"letterSpacing",
	"paddingTop",
	"paddingLeft",
	"paddingRight",
	"borderLeftWidth",
	"borderRightWidth",
	"boxSizing",
] as const;

/** Scrolls the line with the cursor into view, without moving the cursor. */
export function showCursor(field: HTMLTextAreaElement) {
	if (field.scrollHeight <= field.clientHeight) return;
	const style = getComputedStyle(field);
	const twin = document.createElement("div");
	for (const name of COPIED) twin.style[name] = style[name];
	Object.assign(twin.style, {
		position: "absolute",
		visibility: "hidden",
		top: "0",
		width: `${field.offsetWidth}px`,
		whiteSpace: "pre-wrap",
		overflowWrap: "break-word",
	});
	twin.textContent = field.value.slice(0, field.selectionEnd);
	const cursor = document.createElement("span");
	cursor.textContent = "|";
	twin.append(cursor);
	document.body.append(twin);
	const top = cursor.offsetTop;
	const bottom = top + cursor.offsetHeight;
	twin.remove();
	const margin = 8;
	if (top - margin < field.scrollTop) field.scrollTop = top - margin;
	else if (bottom + margin > field.scrollTop + field.clientHeight) {
		field.scrollTop = bottom + margin - field.clientHeight;
	}
}
