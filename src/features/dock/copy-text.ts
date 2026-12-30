/** Copies text. When the browser refuses, the text is at least selected. */
export async function copyText(
	text: string,
	element: HTMLElement | null,
): Promise<"copied" | "selected"> {
	try {
		await navigator.clipboard.writeText(text);
		return "copied";
	} catch {
		if (element) getSelection()?.selectAllChildren(element);
		return "selected";
	}
}
