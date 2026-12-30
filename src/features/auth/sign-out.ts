import { useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { signOut } from "./functions";
import { forgetViewer } from "./viewer";

export function useSignOut() {
	const router = useRouter();
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);

	async function leave() {
		if (busy) return;
		setBusy(true);
		try {
			await signOut();
			forgetViewer();
			await navigate({ to: "/sign-in", replace: true, viewTransition: true });
			await router.invalidate();
		} finally {
			setBusy(false);
		}
	}
	return { busy, signOut: leave };
}
