import { useQuery } from "convex/react";
import { useRef } from "react";
import { CopyIcon, PenIcon, SendIcon } from "#/components/icons";
import { Logo } from "#/components/logo";
import { say, sayDone } from "#/components/toaster";
import { Alert } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { copyText } from "#/lib/copy-text";
import { cn } from "#/lib/utils";
import { api } from "../../../convex/_generated/api";
import { ENGINE_NAME, EngineSwitch } from "./engine-switch";
import { isLong, otherEngine } from "./reducer";
import type { Dock } from "./use-dock";

const LABEL = "text-[14px] font-[650] text-muted-foreground";
const useOtherLang = () => (useViewer().lang === "tr" ? "de" : "tr");

export function Translating({ dock }: { dock: Dock }) {
	const t = useCopy();
	const { lang } = useViewer();
	const { text, engine, waiting } = dock.state;
	const jobId = waiting[engine];
	const parts = useQuery(
		api.translate.progress,
		jobId && isLong(text) ? { jobId } : "skip",
	);
	return (
		<>
			<output className="flex items-center gap-2.5 font-bold">
				<Logo size={24} motion="talk" />
				{t.translating}
			</output>
			{parts ? (
				<div className="grid gap-3">
					<div
						role="progressbar"
						aria-label={t.translating}
						aria-valuenow={parts.done}
						aria-valuemin={0}
						aria-valuemax={parts.total}
						className="h-2.5 overflow-hidden rounded-[5px] bg-muted"
					>
						<div
							className="h-full origin-left rounded-[5px] bg-primary transition-transform duration-500 ease-(--ease-soft)"
							style={{
								transform: `scaleX(${Math.max(parts.done, 0.15) / parts.total})`,
							}}
						/>
					</div>
					<p className="text-muted-foreground">
						{t.parts(parts.done, parts.total)}
					</p>
				</div>
			) : (
				<p
					lang={lang}
					className="reading line-clamp-4 whitespace-pre-line text-muted-foreground"
				>
					{text}
				</p>
			)}
			<Button
				variant="ghost"
				className="justify-self-start"
				onClick={() => dock.dispatch({ type: "write" })}
			>
				{t.cancel}
			</Button>
		</>
	);
}

export function Preview({ dock }: { dock: Dock }) {
	const t = useCopy();
	const { lang } = useViewer();
	const otherLang = useOtherLang();
	const shown = useRef<HTMLParagraphElement>(null);
	const { state, dispatch } = dock;
	const { engine, text, usedUp } = state;
	const translated = state.results[engine] ?? "";
	const check = state.checks[engine];
	const long = isLong(translated) || isLong(text);

	async function copy() {
		const result = await copyText(translated, shown.current);
		if (result === "copied") sayDone(t.copied);
		else say(t.copyByHand);
	}

	return (
		<>
			{usedUp && <Alert variant="warning">{t.usedUp[usedUp]}</Alert>}
			{state.keptOld && (
				<Alert variant="destructive" role="alert">
					{t.translateFailed}
				</Alert>
			)}
			<div className="flex items-center justify-between gap-2.5">
				<span className={LABEL}>{t.willRead}</span>
				<EngineSwitch engine={engine} usedUp={usedUp} onChoose={dock.choose} />
			</div>
			<div
				className={cn(
					"grid gap-3",
					(long || check) && "-mr-1.5 min-h-0 overflow-auto pr-1.5",
				)}
				tabIndex={long ? 0 : undefined}
			>
				<p
					key={`${engine} ${translated}`}
					ref={shown}
					lang={otherLang}
					className={cn(
						"reveal whitespace-pre-line font-medium",
						long ? "text-[17px] leading-[1.5]" : "text-[19px] leading-[1.38]",
					)}
				>
					{translated}
				</p>
				{check && (
					<output className="reveal block rounded-md bg-muted px-3.5 py-[11px] text-[15.5px]">
						<span className={cn(LABEL, "mb-0.5 block")}>
							{t.checkBackTitle}
						</span>
						{check.state === "loading" && <Dots />}
						{check.state === "failed" && t.translateFailed}
						{check.state === "done" && (
							<span lang={lang} className="whitespace-pre-line">
								{check.text}
							</span>
						)}
					</output>
				)}
			</div>
			<div className="flex items-center justify-between gap-2 text-[15px] text-muted-foreground">
				<span
					lang={lang}
					className={cn("min-w-0", long ? "flex-1 truncate" : "line-clamp-3")}
				>
					{text}
				</span>
				<Button
					variant="ghost"
					size="sm"
					onClick={() => dispatch({ type: "write" })}
				>
					<PenIcon size={18} />
					{t.edit}
				</Button>
			</div>
			<div className="-mx-2 -my-1 flex flex-wrap gap-x-1">
				{(!check || check.state === "failed") && (
					<Button variant="ghost" size="sm" onClick={dock.checkBack}>
						{t.checkBack}
					</Button>
				)}
				{usedUp !== "gemma" && (
					<Button variant="ghost" size="sm" onClick={dock.differently}>
						{t.differently}
					</Button>
				)}
				{!usedUp && (
					<Button variant="ghost" size="sm" onClick={dock.compare}>
						{t.compare}
					</Button>
				)}
			</div>
			<div className="flex items-center gap-2.5">
				<Button variant="outline" onClick={copy}>
					<CopyIcon size={20} />
					{t.copy}
				</Button>
				<Button className="flex-1" onClick={dock.sendMessage}>
					<SendIcon size={20} />
					{t.send}
				</Button>
			</div>
		</>
	);
}

export function Compare({ dock }: { dock: Dock }) {
	const t = useCopy();
	const otherLang = useOtherLang();
	const { results, waiting } = dock.state;
	return (
		<>
			<span className={LABEL}>{t.compareTitle}</span>
			<div className="-m-1 grid min-h-0 gap-3 overflow-auto p-1">
				{(["gemma", "deepl"] as const).map((engine) => {
					const text = results[engine];
					// One that failed is left out, the other one is still a choice.
					if (text === undefined && !waiting[engine]) return null;
					return (
						<div
							key={engine}
							className="grid gap-2 rounded-lg border px-3.5 py-3"
						>
							{text === undefined ? (
								<output aria-label={t.translating}>
									<Dots />
								</output>
							) : (
								<p
									lang={otherLang}
									className="reveal text-[17px] leading-[1.38] font-medium whitespace-pre-line"
								>
									{text}
								</p>
							)}
							<div className="flex items-center justify-between gap-2.5">
								<span className={LABEL}>{ENGINE_NAME[engine]}</span>
								<Button
									variant="outline"
									aria-disabled={text === undefined}
									onClick={() => text !== undefined && dock.choose(engine)}
								>
									{t.take}
								</Button>
							</div>
						</div>
					);
				})}
			</div>
		</>
	);
}

export function Failed({ dock }: { dock: Dock }) {
	const t = useCopy();
	const other = otherEngine(dock.state.engine);
	return (
		<>
			<Alert variant="destructive" role="alert" className="font-bold">
				{t.translateFailed}
			</Alert>
			<div className="flex items-center gap-2.5">
				<Button variant="outline" onClick={dock.again}>
					{t.tryAgain}
				</Button>
				<Button className="flex-1" onClick={() => dock.choose(other)}>
					{t.tryWith[other]}
				</Button>
			</div>
		</>
	);
}

/** Three dots that take turns, where a text is about to appear. */
function Dots() {
	return (
		<span
			aria-hidden="true"
			className="dots inline-flex h-6 items-center gap-1.5"
		>
			<i />
			<i />
			<i />
		</span>
	);
}
