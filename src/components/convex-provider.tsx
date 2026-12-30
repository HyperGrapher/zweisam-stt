import { ConvexProvider, ConvexReactClient } from "convex/react";
import type { ReactNode } from "react";
import { env } from "#/env";

const client = env.VITE_CONVEX_URL
	? new ConvexReactClient(env.VITE_CONVEX_URL)
	: null;

/** Without a deployment the pages still work, only Convex hooks don't. */
export function AppConvexProvider({ children }: { children: ReactNode }) {
	if (!client) return children;
	return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
