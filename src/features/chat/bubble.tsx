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
	/** The last one in a row by the same person, with the picture. */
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
				"relative max-w-[86%] rounded-xl px-3.5 pt-2.5 pb-2 [overflow-wrap:anywhere] transition-[background-color,color,outline-color] duration-200 [-webkit-touch-callout:none] lg:max-w-[70%] pointer-coarse:select-none",
				mine
					? "mr-10 self-end rounded-br-[5px]"
					: "ringable ml-10 self-start rounded-bl-[5px] bg-partner-tint",
				mine &&
					(waiting
						? "border border-dashed border-primary bg-card"
						: "bg-primary text-primary-foreground"),
				picked && "outline-3 outline-offset-2 outline-primary",
			)}
		>
			<p
				lang={lang}
				className="text-[16.5px] leading-[1.38] whitespace-pre-line"
			>
				{own}
			</p>
			<Other id={key} text={other} lang={otherLang} onToggle={onToggle} />
			<p className="mt-1 flex items-center justify-end gap-1.5 text-[13px] tabular-nums opacity-85">
				{message.input === "voice" && <MicIcon size={14} />}
				{waiting ? t.waiting : timeLabel(timeOf(message), lang)}
				{/* One check mark once the server has it, two once it was seen. */}
				{mine && !("at" in message) && (
					<span
						role="img"
						aria-label={message.readAt ? t.seen : t.sent}
						className={cn(!message.readAt && "opacity-70")}
					>
						{message.readAt ? (
							<ChecksIcon size={17} />
						) : (
							<CheckIcon size={15} />
						)}
					</span>
				)}
			</p>
			{last && (
				<Avatar
					person={author}
					size={32}
					className={cn(
						"absolute bottom-0",
						mine ? "left-[calc(100%+8px)]" : "right-[calc(100%+8px)]",
					)}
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
	onToggle,
}: {
	id: string;
	text: string;
	lang: string;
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
			<div className="mt-1.5 border-t border-current/22 pt-1.5">
				<p
					ref={ref}
					lang={lang}
					data-other=""
					className={cn(
						"text-[14px] leading-[1.38] whitespace-pre-line",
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
					className="block min-h-11 cursor-pointer text-[15px] font-[650] underline underline-offset-3"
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
