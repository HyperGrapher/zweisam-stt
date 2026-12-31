import { createFileRoute, redirect } from "@tanstack/react-router";
import { SignInForm } from "#/features/auth/sign-in-form";

export const Route = createFileRoute("/sign-in")({
	beforeLoad: ({ context }) => {
		if (context.viewer.person) throw redirect({ to: "/", replace: true });
	},
	component: SignIn,
});

function SignIn() {
	return (
		<main className="glow grid min-h-screen supports-[min-height:100dvh]:min-h-dvh place-items-center pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
			<span aria-hidden="true" className="doodles" />
			<SignInForm />
		</main>
	);
}
