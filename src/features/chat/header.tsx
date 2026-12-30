import { useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { SignOutIcon } from "#/components/icons";
import { Logo } from "#/components/logo";
import { Button } from "#/components/ui/button";
import { signOut } from "#/features/auth/functions";
import { forgetViewer, useCopy } from "#/features/auth/viewer";

export function ChatHeader() {
	const t = useCopy();
	return (
		<header className="fade-down flex min-h-16 items-center gap-2.5 border-b bg-card pt-[calc(10px+env(safe-area-inset-top))] pr-2 pb-2.5 pl-4">
			<Logo size={32} className="[view-transition-name:logo]" />
			<h1 className="flex-1 text-[18px] leading-[1.2] font-bold">
				{t.partner}
				<small className="block text-[13.5px] font-medium text-muted-foreground">
					{t.reading}
				</small>
			</h1>
			<SignOutButton />
		</header>
	);
}

/** Only until M5, when the settings take this place. */
function SignOutButton() {
	const t = useCopy();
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

	return (
		<Button
			variant="ghost"
			size="icon"
			className="text-foreground"
			aria-label={t.signOut}
			title={t.signOut}
			aria-disabled={busy}
			onClick={leave}
		>
			<SignOutIcon />
		</Button>
	);
}
