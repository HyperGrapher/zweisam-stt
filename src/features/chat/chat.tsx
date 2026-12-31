import { useState } from "react";
import { Alert } from "#/components/ui/alert";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { Dock } from "#/features/dock/dock";
import { PhoneHints } from "#/features/phone/hints";
import { cn } from "#/lib/utils";
import { ChatHeader } from "./header";
import { MessageList } from "./message-list";
import { useOffline, useOutbox } from "./use-outbox";

/**
 * Stays in place while another page covers it. So a translation that is on its
 * way, the place in the list and the speech engine are all still there.
 */
export function Chat({ active }: { active: boolean }) {
	const t = useCopy();
	const me = useViewer().person ?? "burak";
	const { unsent, send, stuck } = useOutbox(me);
	const offline = useOffline();
	const [idle, setIdle] = useState(false);
	return (
		<div
			inert={!active}
			className={cn(
				"wallpaper absolute inset-0 flex flex-col",
				!active && "invisible",
			)}
		>
			<ChatHeader />
			{offline && (
				<div className="reveal mx-3 mt-2.5 lg:mx-auto lg:w-[calc(100%-48px)] lg:max-w-180">
					<Alert variant="warning" role="status">
						{t.offline}
					</Alert>
				</div>
			)}
			<MessageList
				active={active}
				me={me}
				unsent={unsent}
				waiting={offline || stuck}
			/>
			<Dock active={active} onIdle={setIdle} onSend={send} />
			<PhoneHints calm={active && idle} />
		</div>
	);
}
