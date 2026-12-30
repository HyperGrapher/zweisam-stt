import { useNavigate, useRouter } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useState } from "react";
import { leavePush } from "#/features/phone/push";
import { api } from "../../../convex/_generated/api";
import { signOut } from "./functions";
import { forgetViewer } from "./viewer";

export function useSignOut() {
	const router = useRouter();
	const navigate = useNavigate();
	const unsubscribe = useMutation(api.push.unsubscribe);
	const [busy, setBusy] = useState(false);

	async function leave() {
		if (busy) return;
		setBusy(true);
		try {
			await leavePush(unsubscribe);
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
