import {
	type MouseEvent,
	memo,
	type PointerEvent,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from "react";
import { CheckIcon, ChecksIcon, MicIcon } from "#/components/icons";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { Avatar } from "#/features/profile/avatar";
import { cn } from "#/lib/utils";
import type { Doc } from "../../../convex/_generated/dataModel";
import type { Person } from "../../../convex/lib/person";
import { timeLabel } from "./days";
import type { Unsent } from "./outbox";

export type Message = Doc<"messages"> | Unsent;
export const timeOf = (message: Message) =>
	"at" in message ? message.at : message._creationTime;

/** Sent without a translation, or one that reads the same. Shown once. */
export const sentAsIs = (message: Message) =>
	message.original === message.translated;

export const authorOf = (message: Message, me: Person): Person =>
	"at" in message ? me : message.author;

/** Which messages are open. Only while the app is open. */
const opened = new Set<string>();
const LONG_PRESS = 500;
const TALL = 280;

export type Toggle = (
	button: HTMLElement,
	opening: boolean,
	change: () => void,
) => void;

/** `y` is where in the bubble the finger was. */
export type Pick = (key: string, y: number | undefined) => void;

export const Bubble = memo(function Bubble({
	message,
	me,
	first,
	last,
	waiting,
	picked,
	fresh,
	focusable,
	onPick,
	onToggle,
	children,
}: {
	message: Message;
	me: Person;
	/** The first one in a row by the same person. */
	first: boolean;
	/** The last one in a row, with the tail and the other one's picture. */
	last: boolean;
	waiting: boolean;
	picked: boolean;
	/** It came in and was unread. */
	fresh: boolean;
	focusable: boolean;
	onPick: Pick;
	onToggle: Toggle;
	children?: React.ReactNode;
}) {
	const t = useCopy();
	const { lang } = useViewer();
	const author = authorOf(message, me);
	const mine = author === me;
	const own = mine ? message.original : message.translated;
	const other = mine ? message.translated : message.original;
	const otherLang = lang === "tr" ? "de" : "tr";
	const asIs = sentAsIs(message);
	const key = message.clientId;
	const press = usePress((y) => onPick(key, y));

	return (
		// biome-ignore lint/a11y/noStaticElementInteractions: a message with its own menu, also by keyboard
		<div
			data-key={key}
			data-mine={mine || undefined}
			data-unread={
				"at" in message || mine || message.readAt ? undefined : message._id
			}
			data-fresh={fresh || undefined}
			tabIndex={focusable ? 0 : -1}
			aria-haspopup="menu"
			onKeyDown={(event) => {
				if (event.key !== "Enter" || event.target !== event.currentTarget)
					return;
				event.preventDefault();
				onPick(key, undefined);
			}}
			{...press}
			className={cn(
				"relative max-w-[84%] rounded-[20px] px-3 pt-2 pb-1.5 [overflow-wrap:anywhere] transition-[background-color,color,outline-color] duration-200 [-webkit-touch-callout:none] lg:max-w-[70%] pointer-coarse:select-none",
				first && "mt-2.5",
				mine
					? "mr-1.5 self-end"
					: "ringable ml-9.5 self-start bg-(--theirs) shadow-(--shadow-soft)",
				// Bubbles in a row lean on each other on the speaker's side.
				!first && (mine ? "rounded-tr-[7px]" : "rounded-tl-[7px]"),
				mine ? "rounded-br-[7px]" : "rounded-bl-[7px]",
				last && !(mine && waiting) && (mine ? "tail" : "tail tail-left"),
				mine &&
					(waiting
						? "border border-dashed border-primary bg-card"
						: "text-(--mine-ink) [background:var(--mine)] shadow-[0_10px_20px_-13px_var(--mine-to)]"),
				"at" in message && "pop",
				picked && "outline-3 outline-offset-2 outline-primary",
			)}
		>
			<p
				lang={asIs && !mine ? otherLang : lang}
				className="px-0.5 text-[16.5px] leading-[1.38] whitespace-pre-line"
			>
				{own}
			</p>
			{!asIs && (
				<Other
					id={key}
					text={other}
					lang={otherLang}
					tint={
						!mine ? "bg-(--theirs-field)" : waiting ? "bg-muted" : "bg-black/16"
					}
					onToggle={onToggle}
				/>
			)}
			<p
				className={cn(
					"mt-1 flex items-center justify-end gap-1.5 px-0.5 text-[13px] leading-[1.2] tabular-nums",
					mine && !waiting ? "opacity-90" : "text-muted-foreground",
				)}
			>
				{message.input === "voice" && <MicIcon size={14} />}
				{waiting ? t.waiting : timeLabel(timeOf(message), lang)}
				{/* One check mark once the server has it, two once it was seen. */}
				{mine && !("at" in message) && (
					<span
						role="img"
						aria-label={message.readAt ? t.seen : t.sent}
						className={cn(!message.readAt && "opacity-85")}
					>
						{message.readAt ? (
							<ChecksIcon size={17} />
						) : (
							<CheckIcon size={15} />
						)}
					</span>
				)}
			</p>
			{last && !mine && (
				<Avatar
					person={author}
					size={28}
					className="absolute right-[calc(100%+8px)] bottom-0"
				/>
			)}
			{children}
		</div>
	);
});

/** The other language: 2 lines, and a button only if that cuts something off. */
function Other({
	id,
	text,
	lang,
	tint,
	onToggle,
}: {
	id: string;
	text: string;
	lang: string;
	/** The colour of the field the other language sits in. */
	tint: string;
	onToggle: Toggle;
}) {
	const t = useCopy();
	const ref = useRef<HTMLParagraphElement>(null);
	const [open, setOpen] = useState(() => opened.has(id));
	const [cut, setCut] = useState(open);

	useLayoutEffect(() => {
		const element = ref.current;
		if (!element || open) return;
		const measure = () =>
			setCut(element.scrollHeight > element.clientHeight + 1);
		measure();
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		return () => observer.disconnect();
	}, [open]);

	function toggle(event: MouseEvent<HTMLButtonElement>) {
		event.stopPropagation();
		onToggle(event.currentTarget, !open, () => setOpen(!open));
		if (open) opened.delete(id);
		else opened.add(id);
	}

	return (
		<>
			<div className={cn("mt-1.5 rounded-[12px] px-2.5 py-1.5", tint)}>
				<p
					ref={ref}
					lang={lang}
					data-other=""
					className={cn(
						"text-[14px] leading-[1.4] whitespace-pre-line",
						!open && "line-clamp-2",
					)}
				>
					{text}
				</p>
			</div>
			{cut && (
				<button
					type="button"
					aria-expanded={open}
					onClick={toggle}
					className="block min-h-11 cursor-pointer px-0.5 text-[15px] font-[650] underline underline-offset-3"
				>
					{open ? t.otherShort : t.otherWhole}
				</button>
			)}
		</>
	);
}

/**
 * A tap or a long press on phones, a right-click with a mouse. Android turns a
 * long press into "contextmenu" by itself, iPhones need the timer.
 */
function usePress(pick: (y: number | undefined) => void) {
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	const from = useRef({ x: 0, y: 0 });
	const touch = useRef(false);
	const done = useRef(false);
	const stop = () => clearTimeout(timer.current);
	useEffect(() => () => clearTimeout(timer.current), []);

	/** Only for tall ones. The menu of a short message opens beside it. */
	const inside = (event: MouseEvent<HTMLElement>) => {
		const { top, height } = event.currentTarget.getBoundingClientRect();
		return height > TALL ? event.clientY - top : undefined;
	};

	return {
		onPointerDown(event: PointerEvent<HTMLElement>) {
			stop();
			done.current = false;
			touch.current = event.pointerType === "touch";
			if (!touch.current) return;
			if ((event.target as HTMLElement).closest("button")) return;
			from.current = { x: event.clientX, y: event.clientY };
			const y = inside(event);
			timer.current = setTimeout(() => {
				done.current = true;
				pick(y);
			}, LONG_PRESS);
		},
		onPointerMove(event: PointerEvent<HTMLElement>) {
			const { x, y } = from.current;
			if (Math.hypot(event.clientX - x, event.clientY - y) > 10) stop();
		},
		onPointerUp: stop,
		onPointerCancel: stop,
		onContextMenu(event: MouseEvent<HTMLElement>) {
			event.preventDefault();
			stop();
			if (done.current) return;
			done.current = touch.current;
			// The keyboard's menu key has no position.
			pick(event.clientY > 0 ? inside(event) : undefined);
		},
		onClick(event: MouseEvent<HTMLElement>) {
			stop();
			const { pointerType } = event.nativeEvent as globalThis.PointerEvent;
			if (pointerType !== "touch" || done.current) return;
			pick(inside(event));
		},
	};
}
