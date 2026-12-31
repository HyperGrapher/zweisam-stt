import {
	createFileRoute,
	Outlet,
	redirect,
	useLocation,
} from "@tanstack/react-router";
import { useRef } from "react";
import { Logo } from "#/components/logo";
import { Toaster } from "#/components/toaster";
import { ConvexWithAuth } from "#/features/auth/convex";
import { useKeepViewer } from "#/features/auth/viewer";
import { Chat } from "#/features/chat/chat";
import { SideMenu } from "#/features/chat/side-menu";
import { useVisibleArea } from "#/features/dock/viewport";
import { PushKeeper } from "#/features/phone/push-keeper";
import { AvatarProvider } from "#/features/profile/avatar";
import { SpeechEngineProvider } from "#/features/speech/speech-engine";

// Private and live, so only the browser draws it. The server still checks who
// it is and sends strangers to the sign-in page at once.
export const Route = createFileRoute("/_app")({
	ssr: "data-only",
	beforeLoad: ({ context }) => {
		if (!context.viewer.person) {
			throw redirect({ to: "/sign-in", replace: true });
		}
	},
	pendingComponent: Opening,
	component: App,
});

function App() {
	useKeepViewer();
	const page = useRef<HTMLDivElement>(null);
	useVisibleArea(page);
	const inChat = useLocation({ select: ({ pathname }) => pathname === "/" });
	return (
		<ConvexWithAuth>
			<AvatarProvider>
				<SpeechEngineProvider>
					<div ref={page} className="fixed inset-0 flex h-dvh">
						<SideMenu />
						<div className="relative min-w-0 flex-1">
							<Chat active={inChat} />
							<Outlet />
						</div>
					</div>
					<PushKeeper />
					<Toaster />
				</SpeechEngineProvider>
			</AvatarProvider>
		</ConvexWithAuth>
	);
}

function Opening() {
	return (
		// `inset-0`, because an older browser knows no `dvh` and the logo sat at the top.
		<main className="fixed inset-0 grid place-items-center">
			<Logo size={56} motion="talk" />
		</main>
	);
}
