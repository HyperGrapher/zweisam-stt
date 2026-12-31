import { useMutation } from "convex/react";
import { useCallback, useRef } from "react";
import { CheckIcon, CopyIcon, GoodIcon, OddIcon } from "#/components/icons";
import { say, sayDone } from "#/components/toaster";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuItemIndicator,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { useCopy } from "#/features/auth/viewer";
import { copyText } from "#/lib/copy-text";
import { api } from "../../../convex/_generated/api";
import type { Person } from "../../../convex/lib/person";
import { type Message, sentAsIs } from "./bubble";

/** Sits inside the bubble it belongs to. The two ratings only on received ones. */
export function MessageMenu({
	message,
	me,
	y,
	onClose,
}: {
	message: Message;
	me: Person;
	y: number | undefined;
	onClose: () => void;
}) {
	const t = useCopy();
	// Still needed when the menu itself is already gone.
	const bubble = useRef<HTMLElement>(null);
	const findBubble = useCallback((anchor: HTMLSpanElement | null) => {
		if (anchor) bubble.current = anchor.parentElement;
	}, []);
	const rate = useMutation(api.messages.rate);
	const received = !("at" in message) && message.author !== me;
	const asIs = sentAsIs(message);

	async function copy(text: string, part = "") {
		const result = await copyText(
			text,
			(part && bubble.current?.querySelector<HTMLElement>(part)) ||
				bubble.current,
		);
		if (result === "copied") sayDone(t.copied);
		else say(t.copyByHand);
	}

	return (
		<DropdownMenu open onOpenChange={(open) => !open && onClose()}>
			<DropdownMenuTrigger asChild>
				{/* At the finger, because a long message is taller than the screen. */}
				<span
					ref={findBubble}
					aria-hidden="true"
					className="pointer-events-none absolute inset-x-0"
					style={y === undefined ? { inset: 0 } : { top: y, height: 1 }}
				/>
			</DropdownMenuTrigger>
			<DropdownMenuContent
				align={received ? "start" : "end"}
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					bubble.current?.focus({ preventScroll: true });
				}}
			>
				{asIs ? (
					<DropdownMenuItem onSelect={() => copy(message.original, "p")}>
						<CopyIcon size={20} />
						{t.copy}
					</DropdownMenuItem>
				) : (
					<>
						<DropdownMenuItem
							onSelect={() =>
								copy(message.translated, received ? "p" : "[data-other]")
							}
						>
							<CopyIcon size={20} />
							{t.copyTranslation}
						</DropdownMenuItem>
						<DropdownMenuItem
							onSelect={() =>
								copy(`${message.original}\n\n${message.translated}`)
							}
						>
							<CopyIcon size={20} />
							{t.copyBoth}
						</DropdownMenuItem>
					</>
				)}
				{/* There is nothing to judge without a translation. */}
				{received && !asIs && (
					<>
						<DropdownMenuSeparator />
						{(["good", "odd"] as const).map((rating) => (
							<DropdownMenuCheckboxItem
								key={rating}
								checked={message.rating === rating}
								onSelect={() => {
									rate({ id: message._id, rating }).catch(() => {});
								}}
							>
								{rating === "good" ? (
									<GoodIcon size={20} />
								) : (
									<OddIcon size={20} />
								)}
								{t[rating]}
								<DropdownMenuItemIndicator className="ml-auto text-primary">
									<CheckIcon size={18} />
								</DropdownMenuItemIndicator>
							</DropdownMenuCheckboxItem>
						))}
					</>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
