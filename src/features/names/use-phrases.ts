import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import type { Doc, Id } from "../../../convex/_generated/dataModel";

export type Phrase = Doc<"phrases">;

/** Names and words of both of us, or `undefined` while they load. */
export function usePhrases(): Phrase[] | undefined {
	const { isAuthenticated } = useConvexAuth();
	return useQuery(api.phrases.list, isAuthenticated ? {} : "skip");
}

/** Both show at once, before the server has answered. */
export function useChangePhrases() {
	const save = useMutation(api.phrases.save).withOptimisticUpdate(
		(store, { id, ...words }) => {
			const rows = store.getQuery(api.phrases.list, {});
			if (!rows) return;
			const known = rows.some((row) => row._id === id);
			store.setQuery(
				api.phrases.list,
				{},
				known
					? rows.map((row) => (row._id === id ? { ...row, ...words } : row))
					: [
							...rows,
							{
								_id: crypto.randomUUID() as Id<"phrases">,
								_creationTime: Date.now(),
								...words,
							},
						],
			);
		},
	);
	const remove = useMutation(api.phrases.remove).withOptimisticUpdate(
		(store, { id }) => {
			const rows = store.getQuery(api.phrases.list, {});
			if (!rows) return;
			store.setQuery(
				api.phrases.list,
				{},
				rows.filter((row) => row._id !== id),
			);
		},
	);
	return { save, remove };
}
