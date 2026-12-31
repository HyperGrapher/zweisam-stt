import { type RefObject, useLayoutEffect, useRef } from "react";
import { GrowIcon, MicIcon, ShrinkIcon } from "#/components/icons";
import { sayWithUndo } from "#/components/toaster";
import { Alert } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { cn } from "#/lib/utils";
import { MAX_TEXT } from "../../../convex/lib/limits";
import { hasWords, type Selection } from "./reducer";
import { useBackButton } from "./use-back-button";
import type { Dock } from "./use-dock";
import { showCursor } from "./viewport";

const countWords = (text: string) => text.match(/\S+/g)?.length ?? 0;

/**
 * The text box, small in the dock or over the full height. It is one and the
 * same `<textarea>` in both, so text, cursor and undo can't get lost.
 */
export function Writer({
	dock,
	field,
	onTalk,
}: {
	dock: Dock;
	/** Speech goes to the selection, or without one it replaces the text. */
	onTalk: (at?: Selection) => void;
	field: RefObject<HTMLTextAreaElement | null>;
}) {
	const t = useCopy();
	const { lang } = useViewer();
	const { state, dispatch } = dock;
	const { text, full, voice } = state;
	const tooLong = text.trim().length > MAX_TEXT;
	const ready = text.trim() !== "" && !tooLong;
	/** Without words there is nothing to translate, and it is just sent. */
	const words = hasWords(text) || !text.trim();
	const submit = () => (words ? dock.translate() : dock.sendAsIs());

	useBackButton(full, () => dispatch({ type: "full", full: false }));

	const wasFull = useRef(full);
	useLayoutEffect(() => {
		if (wasFull.current === full || !field.current) return;
		wasFull.current = full;
		field.current.focus({ preventScroll: true });
		showCursor(field.current);
	}, [full, field]);

	function resize() {
		dispatch({ type: "full", full: !full });
	}

	function discard() {
		dispatch({ type: "discard" });
		if (text.trim()) {
			sayWithUndo(t.discarded, t.undo, () =>
				dispatch({ type: "restore", text, voice }),
			);
		}
	}

	return (
		<section
			className={
				full
					? "editor-in absolute inset-0 z-10 flex flex-col bg-background"
					: "dock dock-up"
			}
		>
			{full && (
				<header className="flex min-h-16 items-center gap-2.5 rounded-b-[22px] bg-card shadow-(--shadow-soft) pt-[calc(10px+env(safe-area-inset-top))] pr-2 pb-2.5 pl-1.5 lg:px-[max(14px,calc(50%-374px))]">
					<Button
						variant="ghost"
						size="icon"
						className="text-foreground"
						aria-label={t.shrink}
						title={t.shrink}
						onClick={resize}
					>
						<ShrinkIcon />
					</Button>
					<h2 className="flex-1 text-[18px] leading-[1.2] font-bold">
						{t.editText}
						<small className="block text-[13.5px] font-medium text-muted-foreground tabular-nums">
							{t.words(countWords(text))}
						</small>
					</h2>
				</header>
			)}
			{voice && !full && (
				<div className="flex items-center justify-between gap-2.5">
					<span className="text-[14px] font-[650] text-muted-foreground">
						{t.checkText}
					</span>
					<Button variant="ghost" size="sm" onClick={() => onTalk()}>
						<MicIcon size={18} />
						{t.speakAgain}
					</Button>
				</div>
			)}
			<div key="field" className={full ? "min-h-0 flex-1" : "relative"}>
				<textarea
					ref={field}
					lang={lang}
					aria-label={full ? t.editText : t.write}
					value={text}
					onChange={(event) =>
						dispatch({ type: "edit", text: event.target.value })
					}
					onKeyDown={(event) => {
						if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
							event.preventDefault();
							if (ready) submit();
						}
					}}
					className={cn(
						"block w-full resize-none bg-background",
						full
							? "h-full px-4.5 py-4 text-[17px] leading-[1.55] !outline-none lg:px-[max(24px,calc(50%-360px))] lg:py-6"
							: "field-sizing-content max-h-[calc(6lh+26px)] min-h-[calc(3lh+26px)] rounded-lg border border-input py-3 pr-13 pl-3.5 text-[16.5px] leading-[1.4] transition-[border-color,box-shadow] duration-200 outline-none focus:border-primary focus:shadow-[0_0_0_3px_var(--primary-tint)] focus-visible:outline-none",
					)}
				/>
				{!full && (
					<Button
						variant="ghost"
						size="icon"
						className="absolute top-1 right-1 text-foreground"
						aria-label={t.fullScreen}
						title={t.fullScreen}
						onClick={resize}
					>
						<GrowIcon size={20} />
					</Button>
				)}
			</div>
			<div
				key="bar"
				className={cn(
					"grid gap-3",
					full &&
						"border-t bg-card px-3 pt-3 pb-[calc(14px+env(safe-area-inset-bottom))] lg:mx-auto lg:mb-5 lg:w-[calc(100%-48px)] lg:max-w-180 lg:rounded-2xl lg:border lg:pb-3",
				)}
			>
				{tooLong && (
					<Alert variant="warning" role="status">
						{t.tooLong}
					</Alert>
				)}
				<div className="flex flex-wrap items-center justify-end gap-x-1.5 gap-y-2.5">
					{full ? (
						<Button
							variant="ghost"
							className="mr-auto px-2"
							onClick={() => {
								const box = field.current;
								onTalk({
									start: box?.selectionStart ?? text.length,
									end: box?.selectionEnd ?? text.length,
								});
							}}
						>
							<MicIcon size={20} />
							{t.speakMore}
						</Button>
					) : (
						<Button
							variant="ghost"
							size="sm"
							className="mr-auto px-2"
							onClick={discard}
						>
							{t.cancel}
						</Button>
					)}
					{words && ready && (
						<Button
							variant="ghost"
							size="sm"
							className="px-2"
							onClick={dock.sendAsIs}
						>
							{t.sendAsIs}
						</Button>
					)}
					<Button
						// Over the full height there is no room for all three in a row.
						className={full && words && ready ? "w-full" : "px-4.5"}
						aria-disabled={!ready}
						onClick={() => ready && submit()}
					>
						{words ? t.translate : t.send}
					</Button>
				</div>
			</div>
		</section>
	);
}
