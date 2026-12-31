import { useConvexAuth, usePaginatedQuery, useQuery } from "convex/react";
import {
	Fragment,
	type KeyboardEvent,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { Logo } from "#/components/logo";
import { Spinner } from "#/components/spinner";
import { Button } from "#/components/ui/button";
import { Skeleton } from "#/components/ui/skeleton";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { showUnread } from "#/features/phone/push";
import { api } from "../../../convex/_generated/api";
import type { Person } from "../../../convex/lib/person";
import { authorOf, Bubble, type Message, type Pick, timeOf } from "./bubble";
import { useClick } from "./click";
import { dayLabel, dayOf } from "./days";
import { MessageMenu } from "./message-menu";
import type { Unsent } from "./outbox";
import { useFresh } from "./use-fresh";
import { useLate } from "./use-outbox";
import { usePlace } from "./use-place";
import { useRead } from "./use-read";

const PAGE = 30;
const NOTHING: readonly string[] = [];
/** Older messages load before the top is reached. */
const EARLY = 1200;
const LIST =
	"min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [overflow-anchor:none] outline-none";

export function MessageList({
	active,
	me,
	unsent,
	waiting,
}: {
	/** Whether the conversation is on screen. */
	active: boolean;
	me: Person;
	unsent: readonly Unsent[];
	waiting: boolean;
}) {
	const { isAuthenticated } = useConvexAuth();
	const { results, status, loadMore } = usePaginatedQuery(
		api.messages.list,
		isAuthenticated ? {} : "skip",
		{ initialNumItems: PAGE },
	);
	const messages = useMemo<Message[]>(() => {
		const arrived = new Set(results.map(({ clientId }) => clientId));
		return [
			...[...results].reverse(),
			...unsent.filter(({ clientId }) => !arrived.has(clientId)),
		];
	}, [results, unsent]);

	useUnreadTitle(isAuthenticated);
	useClick(results, status === "LoadingFirstPage", me);

	if (messages.length > 0) {
		return (
			<Messages
				active={active}
				me={me}
				messages={messages}
				unsent={unsent}
				waiting={waiting}
				more={status !== "Exhausted"}
				loadOlder={status === "CanLoadMore" ? () => loadMore(PAGE) : undefined}
			/>
		);
	}
	return status === "LoadingFirstPage" ? <Loading /> : <Empty />;
}

function Messages({
	active,
	me,
	messages,
	unsent,
	waiting,
	more,
	loadOlder,
}: {
	active: boolean;
	me: Person;
	messages: readonly Message[];
	unsent: readonly Unsent[];
	waiting: boolean;
	more: boolean;
	loadOlder: (() => void) | undefined;
}) {
	const t = useCopy();
	const { lang } = useViewer();
	const today = useToday();
	const ref = useRef<HTMLElement>(null);
	const late = useLate(unsent);
	const [picked, setPicked] = useState<{ key: string; y?: number }>();
	const pick = useCallback<Pick>((key, y) => setPicked({ key, y }), []);

	const keys = useMemo(
		() => messages.map(({ clientId }) => clientId),
		[messages],
	);
	const unread = useMemo(
		() =>
			messages.flatMap((message) =>
				"at" in message || message.author === me || message.readAt
					? []
					: [message.clientId],
			),
		[messages, me],
	);
	const {
		onScroll: keepPlace,
		show,
		toggle,
		below,
	} = usePlace(ref, keys, unread[0]);
	useRead(ref, active ? unread : NOTHING);
	const fresh = useFresh(ref, unread, active);

	const older = useRef(loadOlder);
	older.current = loadOlder;
	const onScroll = useCallback(() => {
		keepPlace();
		if (ref.current && ref.current.scrollTop < EARLY) older.current?.();
	}, [keepPlace]);
	// Also when a page is too short to scroll.
	// biome-ignore lint/correctness/useExhaustiveDependencies: again after every page
	useEffect(() => {
		if (ref.current && ref.current.scrollTop < EARLY) loadOlder?.();
	}, [keys, loadOlder === undefined]);

	function onKeyDown(event: KeyboardEvent) {
		const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
		const items = [
			...(ref.current?.querySelectorAll<HTMLElement>("[data-key]") ?? []),
		];
		const at = items.indexOf(event.target as HTMLElement);
		if (!step || at === -1) return;
		event.preventDefault();
		items[at + step]?.focus();
	}

	let day = "";
	return (
		<div className="relative flex min-h-0 flex-1">
			<main
				ref={ref}
				onScroll={onScroll}
				onKeyDown={onKeyDown}
				className={LIST}
			>
				<div className="flex min-h-full flex-col justify-end gap-[3px] px-2.5 pt-3.5 pb-4 lg:px-[max(24px,calc(50%-360px))]">
					{more && (
						<span className="self-center text-primary">
							<Spinner />
						</span>
					)}
					{messages.map((message, index) => {
						const itsDay = dayOf(timeOf(message));
						const newDay = itsDay !== day;
						day = itsDay;
						const previous = messages[index - 1];
						const next = messages[index + 1];
						const first =
							newDay ||
							!previous ||
							authorOf(previous, me) !== authorOf(message, me);
						// One picture for messages in a row, beside the last one.
						const last =
							!next ||
							authorOf(next, me) !== authorOf(message, me) ||
							dayOf(timeOf(next)) !== itsDay;
						const isPicked = picked?.key === message.clientId;
						return (
							<Fragment key={message.clientId}>
								{newDay && (
									<p className="mt-2 self-center rounded-full bg-card/85 px-3 py-1 text-[13px] font-semibold text-muted-foreground shadow-(--shadow-soft)">
										{dayLabel(itsDay, today, lang)}
									</p>
								)}
								<Bubble
									message={message}
									me={me}
									first={first}
									last={last}
									waiting={"at" in message && (waiting || late(message.at))}
									picked={isPicked}
									fresh={fresh.has(message.clientId)}
									focusable={index === messages.length - 1}
									onPick={pick}
									onToggle={toggle}
								>
									{isPicked && (
										<MessageMenu
											message={message}
											me={me}
											y={picked.y}
											onClose={() => setPicked(undefined)}
										/>
									)}
								</Bubble>
							</Fragment>
						);
					})}
				</div>
			</main>
			{below && (
				<Button
					size="sm"
					onClick={() => show(below, "smooth")}
					className="reveal absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full px-4 shadow-lg"
				>
					{t.newMessage}
				</Button>
			)}
			<Announce messages={messages} me={me} />
		</div>
	);
}

/** Says "sent" or reads out a new message, for a screen reader only. */
function Announce({
	messages,
	me,
}: {
	messages: readonly Message[];
	me: Person;
}) {
	const t = useCopy();
	const last = messages.at(-1);
	const before = useRef(last?.clientId);
	const [text, setText] = useState("");
	useEffect(() => {
		if (!last || "at" in last || before.current === last.clientId) return;
		before.current = last.clientId;
		setText(
			last.author === me ? t.sent : `${t.newMessage}: ${last.translated}`,
		);
	}, [last, me, t]);
	return <output className="sr-only">{text}</output>;
}

function Loading() {
	const t = useCopy();
	return (
		<main
			aria-busy="true"
			aria-label={t.loading}
			className={`${LIST} flex flex-col justify-end gap-2.5 px-3.5 pt-3.5 pb-4 lg:px-[max(24px,calc(50%-360px))]`}
		>
			<Skeleton className="h-15.5 w-[68%] rounded-[20px]" />
			<Skeleton className="h-15.5 w-[58%] self-end rounded-[20px]" />
			<Skeleton className="h-21 w-[68%] rounded-[20px]" />
			<Skeleton className="h-15.5 w-[58%] self-end rounded-[20px]" />
		</main>
	);
}

function Empty() {
	const t = useCopy();
	return (
		<main className="flex min-h-0 flex-1 overflow-auto p-4">
			<div className="rise-children m-auto grid max-w-75 justify-items-center gap-2 rounded-[28px] bg-card/90 px-6 py-7 text-center shadow-(--shadow-float)">
				<Logo size={56} motion="meet" />
				<b className="text-[20px] leading-[1.2]">{t.emptyTitle}</b>
				<p className="text-muted-foreground">{t.emptyText}</p>
			</div>
		</main>
	);
}

/** "Today" turns into "yesterday" at midnight, also in an app that stays open. */
function useToday() {
	const [today, setToday] = useState(() => dayOf(Date.now()));
	useEffect(() => {
		const timer = setInterval(() => setToday(dayOf(Date.now())), 30_000);
		return () => clearInterval(timer);
	}, []);
	return today;
}

function useUnreadTitle(ready: boolean) {
	const count = useQuery(api.messages.unread, ready ? {} : "skip");
	useEffect(() => {
		if (count === undefined) return;
		showUnread(count);
		document.title = count > 0 ? `(${count}) Zweisam` : "Zweisam";
		return () => {
			document.title = "Zweisam";
		};
	}, [count]);
}
