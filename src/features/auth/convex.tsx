import { useNavigate } from "@tanstack/react-router";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { type ReactNode, useCallback, useMemo } from "react";
import { env } from "#/env";
import { leavePush } from "#/features/phone/push";
import { getConvexToken } from "./functions";
import { forgetViewer } from "./viewer";

const client = new ConvexReactClient(env.VITE_CONVEX_URL, {
	// Unsent messages are kept on the phone, so closing the page loses nothing.
	unsavedChangesWarning: false,
});

/** Tries until there is an answer: having no signal isn't being signed out. */
async function fetchToken(): Promise<string | null> {
	for (let wait = 1000; ; wait = Math.min(wait * 2, 30_000)) {
		try {
			return await getConvexToken();
		} catch {
			await new Promise((resolve) => setTimeout(resolve, wait));
		}
	}
}

function useAuth() {
	const navigate = useNavigate();
	const fetchAccessToken = useCallback(async () => {
		const token = await fetchToken();
		if (token === null) {
			forgetViewer();
			void leavePush(); // the next person here must not get my notifications
			await navigate({ to: "/sign-in" });
		}
		return token;
	}, [navigate]);
	return useMemo(
		() => ({ isLoading: false, isAuthenticated: true, fetchAccessToken }),
		[fetchAccessToken],
	);
}

/** Only for signed-in pages, so the sign-in page opens no connection. */
export function ConvexWithAuth({ children }: { children: ReactNode }) {
	return (
		<ConvexProviderWithAuth client={client} useAuth={useAuth}>
			{children}
		</ConvexProviderWithAuth>
	);
}
