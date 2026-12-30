import { useRouterState } from "@tanstack/react-router";
import { copy } from "#/lib/copy";
import { type Viewer, viewerFor } from "#/lib/viewer";
import { getViewer } from "./functions";

// Kept in the browser only, so moving between pages needs no request.
let known: Viewer | undefined;

export async function loadViewer(): Promise<Viewer> {
	if (import.meta.env.SSR) return getViewer();
	known ??= await getViewer();
	return known;
}

/** Call after signing in or out. */
export const forgetViewer = () => {
	known = undefined;
};

export const useViewer = (): Viewer =>
	useRouterState({
		select: (state) =>
			(state.matches[0]?.context as { viewer?: Viewer } | undefined)?.viewer ??
			fallback,
	});
const fallback = viewerFor(null);

export const useCopy = () => copy[useViewer().lang];
