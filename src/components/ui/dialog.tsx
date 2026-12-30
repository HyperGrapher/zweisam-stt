import { Dialog as Primitive } from "radix-ui";
import { type ReactNode, useRef } from "react";
import { useVisibleArea } from "#/features/dock/viewport";

/** A sheet from below on phones, a card in the middle on wide screens. */
export function Sheet({
	title,
	action,
	onClose,
	children,
}: {
	title: string;
	/** Beside the title. */
	action?: ReactNode;
	onClose: () => void;
	children: ReactNode;
}) {
	return (
		<Primitive.Root open onOpenChange={(open) => open || onClose()}>
			<Primitive.Portal>
				<Veil>
					<Primitive.Content
						aria-describedby={undefined}
						// A field gets the focus. Without one it is the sheet, because a
						// ring around a button would look like advice.
						onOpenAutoFocus={(event) => {
							const sheet = event.currentTarget as HTMLElement;
							if (sheet.querySelector("input:not([type=range])")) return;
							event.preventDefault();
							sheet.focus();
						}}
						className="dock-up grid !max-h-full w-full gap-3.5 overflow-y-auto bg-card px-4 pt-5 pb-[calc(18px+env(safe-area-inset-bottom))] outline-none lg:max-w-105 lg:!rounded-2xl"
					>
						<div className="flex min-h-6 items-center justify-between gap-2.5">
							<Primitive.Title className="text-[20px] leading-[1.2] font-bold">
								{title}
							</Primitive.Title>
							{action}
						</div>
						{children}
					</Primitive.Content>
				</Veil>
			</Primitive.Portal>
		</Primitive.Root>
	);
}

/** Ends above the phone's keyboard, so the sheet does too. */
function Veil({ children }: { children: ReactNode }) {
	const ref = useRef<HTMLDivElement>(null);
	useVisibleArea(ref);
	return (
		<Primitive.Overlay
			ref={ref}
			className="veil fixed inset-x-0 top-0 z-50 flex h-dvh items-end justify-center bg-[rgb(10_20_30/.45)] lg:items-center"
		>
			{children}
		</Primitive.Overlay>
	);
}
