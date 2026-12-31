import { useNavigate, useRouter } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useState } from "react";
import { leavePush } from "#/features/phone/push";
import { api } from "../../../convex/_generated/api";
import { signOut } from "./functions";
import { forgetViewer, useCopy, useViewer } from "./viewer";

/** Read by the sign-in page, which comes next. */
export const UNSENT_NOTE = "zweisam:unsent-note";

export function useSignOut() {
	const router = useRouter();
	const navigate = useNavigate();
	const unsubscribe = useMutation(api.push.unsubscribe);
	const t = useCopy();
	const { person } = useViewer();
	const [busy, setBusy] = useState(false);

	async function leave() {
		if (busy) return;
		setBusy(true);
		try {
			await leavePush(unsubscribe);
			// Read before the sign-out, which forgets who this is.
			const left = localStorage.getItem(`zweisam:outbox:${person}`) !== null;
			await signOut();
			forgetViewer();
			if (left) sessionStorage.setItem(UNSENT_NOTE, t.unsentStay);
			await navigate({ to: "/sign-in", replace: true, viewTransition: true });
			await router.invalidate();
		} finally {
			setBusy(false);
		}
	}
	return { busy, signOut: leave };
}
