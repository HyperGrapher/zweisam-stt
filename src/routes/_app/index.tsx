import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { Logo } from "#/components/logo";
import { useCopy } from "#/features/auth/viewer";
import { ChatHeader } from "#/features/chat/header";
import { SideMenu } from "#/features/chat/side-menu";
import { Dock } from "#/features/dock/dock";
import { useVisibleArea } from "#/features/dock/viewport";

export const Route = createFileRoute("/_app/")({ component: Chat });

function Chat() {
	const t = useCopy();
	const page = useRef<HTMLDivElement>(null);
	useVisibleArea(page);
	return (
		<div ref={page} className="fixed inset-x-0 top-0 flex h-dvh">
			<SideMenu />
			<div className="relative flex min-w-0 flex-1 flex-col">
				<ChatHeader />
				<main className="flex min-h-0 flex-1 overflow-auto p-4">
					<div className="rise-children m-auto grid max-w-67.5 justify-items-center gap-2 text-center">
						<Logo size={56} motion="meet" />
						<b className="text-[20px] leading-[1.2]">{t.emptyTitle}</b>
						<p className="text-muted-foreground">{t.emptyText}</p>
					</div>
				</main>
				<Dock />
			</div>
		</div>
	);
}
