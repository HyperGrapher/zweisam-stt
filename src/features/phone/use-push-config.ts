import { useConvexAuth, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";

export function usePushConfig() {
	const { isAuthenticated } = useConvexAuth();
	return useQuery(api.push.config, isAuthenticated ? {} : "skip");
}
