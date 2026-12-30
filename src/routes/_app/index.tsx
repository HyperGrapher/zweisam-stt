import { createFileRoute } from "@tanstack/react-router";
import { Logo } from "#/components/logo";
import { ChatHeader } from "#/features/chat/header";

export const Route = createFileRoute("/_app/")({ component: Chat });

function Chat() {
	return (
		<div className="flex h-dvh flex-col">
			<ChatHeader />
			<main className="grid flex-1 place-items-center">
				<Logo size={56} motion="meet" />
			</main>
		</div>
	);
}
