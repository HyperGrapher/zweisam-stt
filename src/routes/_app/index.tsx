import { createFileRoute } from "@tanstack/react-router";
import { useRef } from "react";
import { Alert } from "#/components/ui/alert";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { ChatHeader } from "#/features/chat/header";
import { MessageList } from "#/features/chat/message-list";
import { SideMenu } from "#/features/chat/side-menu";
import { useOffline, useOutbox } from "#/features/chat/use-outbox";
import { Dock } from "#/features/dock/dock";
import { useVisibleArea } from "#/features/dock/viewport";

export const Route = createFileRoute("/_app/")({ component: Chat });

function Chat() {
	const t = useCopy();
	const me = useViewer().person ?? "burak";
	const page = useRef<HTMLDivElement>(null);
	useVisibleArea(page);
	const { unsent, send, stuck } = useOutbox(me);
	const offline = useOffline();

	return (
		<div ref={page} className="fixed inset-x-0 top-0 flex h-dvh">
			<SideMenu />
			<div className="relative flex min-w-0 flex-1 flex-col">
				<ChatHeader />
				{offline && (
					<div className="reveal mx-3 mt-2.5 lg:mx-auto lg:w-[calc(100%-48px)] lg:max-w-180">
						<Alert variant="warning" role="status">
							{t.offline}
						</Alert>
					</div>
				)}
				<MessageList me={me} unsent={unsent} waiting={offline || stuck} />
				<Dock onSend={send} />
			</div>
		</div>
	);
}
