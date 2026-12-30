import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { Logo } from "#/components/logo";
import { Toaster } from "#/components/toaster";
import { ConvexWithAuth } from "#/features/auth/convex";
import { useKeepViewer } from "#/features/auth/viewer";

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
	return (
		<ConvexWithAuth>
			<Outlet />
			<Toaster />
		</ConvexWithAuth>
	);
}

function Opening() {
	return (
		<main className="grid min-h-dvh place-items-center">
			<Logo size={56} motion="talk" />
		</main>
	);
}
