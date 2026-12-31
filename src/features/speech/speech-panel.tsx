import { useEffect, useRef, useState } from "react";
import { CheckIcon, MicIcon } from "#/components/icons";
import { Logo } from "#/components/logo";
import { Alert } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { useCopy } from "#/features/auth/viewer";
import { startOrb } from "./orb";
import { MAX_RECORDING } from "./recorder";
import type { Speech } from "./use-speech";

const BARS = 20;
/** Shorter recordings are written before a bar would say anything. */
const LONG_MS = 30_000;
const COUNTDOWN = 30;

const clock = (seconds: number) =>
	`${Math.floor(seconds / 60)}:${String(Math.floor(seconds) % 60).padStart(2, "0")}`;

/** Everything between the tap on the microphone and the text. */
export function SpeechPanel({
	speech,
	onWrite,
}: {
	speech: Speech;
	onWrite: () => void;
}) {
	const { state } = speech;
	switch (state.phase) {
		case "off":
			return null;
		case "download":
			return <Download speech={speech} step={state.step} onWrite={onWrite} />;
		case "recording":
			return <Listening speech={speech} />;
		case "writing":
			return <Writing {...state} onDrop={speech.cancel} />;
		case "problem":
			return <Problem speech={speech} what={state.what} onWrite={onWrite} />;
	}
}

function Download({
	speech,
	step,
	onWrite,
}: {
	speech: Speech;
	step: "loading" | "ready" | "failed";
	onWrite: () => void;
}) {
	const t = useCopy();
	const { bytes, total, again } = speech.download;
	const mega = (value: number) => Math.round(value / 1_000_000);
	if (step === "failed") {
		return (
			<>
				<Alert variant="destructive" role="alert" className="font-bold">
					{t.modelFailed}
				</Alert>
				<div className="flex items-center gap-2.5">
					<Button variant="outline" onClick={again}>
						{t.tryAgain}
					</Button>
					<Button className="flex-1" onClick={onWrite}>
						{t.keepWriting}
					</Button>
				</div>
			</>
		);
	}
	const ready = step === "ready";
	return (
		<>
			<output className="font-bold">
				{ready ? t.modelReady : t.modelLoading}
			</output>
			<Bar
				label={t.modelLoading}
				done={ready ? total : bytes}
				total={total}
				text={`${mega(ready ? total : bytes)} / ${mega(total)} MB`}
			/>
			{!ready && (
				<div className="flex items-center justify-between gap-2 text-[15px] text-muted-foreground">
					<span>{t.modelNote(mega(total))}</span>
					<span className="whitespace-nowrap tabular-nums">
						{mega(bytes)} / {mega(total)} MB
					</span>
				</div>
			)}
			<div className="flex items-center gap-2.5">
				<Button variant="ghost" onClick={onWrite}>
					{t.keepWriting}
				</Button>
				{ready && (
					<Button
						className="reveal flex-1"
						aria-busy={speech.opening}
						onClick={speech.talk}
					>
						<MicIcon size={20} />
						{t.speak}
					</Button>
				)}
			</div>
		</>
	);
}

function Listening({ speech }: { speech: Speech }) {
	const t = useCopy();
	const { seconds } = speech;
	const left = MAX_RECORDING - seconds;
	return (
		<>
			<output className="block text-center text-[14px] font-[650] text-muted-foreground">
				{t.listening}
			</output>
			<Voice speech={speech} />
			<p className="text-center text-[32px] leading-none font-bold tabular-nums">
				{clock(seconds)}
			</p>
			{left <= COUNTDOWN && (
				<p className="reveal text-center font-semibold tabular-nums">
					{t.secondsLeft(Math.max(0, left))}
				</p>
			)}
			<div className="flex items-center gap-2.5">
				<Button variant="outline" onClick={speech.cancel}>
					{t.cancel}
				</Button>
				<Button className="flex-1" onClick={speech.finish}>
					<CheckIcon size={20} />
					{t.done}
				</Button>
			</div>
		</>
	);
}

/**
 * The voice as light and liquid. Without WebGL, or when motion is to be
 * reduced, the plain bars.
 */
function Voice({ speech }: { speech: Speech }) {
	const canvas = useRef<HTMLCanvasElement>(null);
	const [plain, setPlain] = useState(
		() => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
	);
	const { onLevel } = speech;
	useEffect(() => {
		if (plain || !canvas.current) return;
		const orb = startOrb(canvas.current);
		if (!orb) return setPlain(true);
		onLevel.current = orb.hear;
		return () => {
			onLevel.current = undefined;
			orb.stop();
		};
	}, [plain, onLevel]);
	if (plain) return <Wave speech={speech} />;
	return (
		<div aria-hidden="true">
			<canvas ref={canvas} className="voice-orb" />
		</div>
	);
}

/** The newest sound is on the right, the older bars move to the left. */
function Wave({ speech: { onLevel } }: { speech: Speech }) {
	const row = useRef<HTMLDivElement>(null);
	useEffect(() => {
		const levels = new Array<number>(BARS).fill(0);
		let loudest = 0;
		let pieces = 0;
		onLevel.current = (level) => {
			loudest = Math.max(loudest, level);
			if (++pieces % 2) return; // 12 times a second is enough
			levels.push(loudest);
			levels.shift();
			loudest = 0;
			for (const [i, bar] of [...(row.current?.children ?? [])].entries()) {
				(bar as HTMLElement).style.transform =
					`scaleY(${0.08 + 0.92 * levels[i]})`;
			}
		};
		return () => {
			onLevel.current = undefined;
		};
	}, [onLevel]);
	return (
		<div ref={row} className="wave" aria-hidden="true">
			{Array.from({ length: BARS }, (_, i) => (
				// biome-ignore lint/suspicious/noArrayIndexKey: they never change places
				<i key={i} />
			))}
		</div>
	);
}

function Writing({
	writtenMs,
	audioMs,
	onDrop,
}: {
	writtenMs: number;
	audioMs: number;
	onDrop: () => void;
}) {
	const t = useCopy();
	/** The recording is gone for good, so it asks first. */
	const [asking, setAsking] = useState(false);
	const long = audioMs >= LONG_MS;
	const text = t.written(clock(writtenMs / 1000), clock(audioMs / 1000));
	return (
		<>
			<output className="flex items-center gap-2.5 font-bold">
				<Logo size={24} motion="talk" />
				{t.writingDown}
			</output>
			{long && (
				<Bar
					label={t.writingDown}
					done={writtenMs}
					total={audioMs}
					text={text}
				/>
			)}
			<p className="tabular-nums">{long ? text : t.voiceStays}</p>
			{asking ? (
				<div className="reveal grid gap-2.5">
					<p role="alert" className="font-bold">
						{t.dropRecording}
					</p>
					<div className="flex items-center gap-2.5">
						<Button variant="outline" onClick={onDrop}>
							{t.drop}
						</Button>
						<Button className="flex-1" onClick={() => setAsking(false)}>
							{t.keep}
						</Button>
					</div>
				</div>
			) : (
				<Button
					variant="ghost"
					className="justify-self-start"
					onClick={() => setAsking(true)}
				>
					{t.cancel}
				</Button>
			)}
		</>
	);
}

function Problem({
	speech,
	what,
	onWrite,
}: {
	speech: Speech;
	what: "nothing" | "blocked" | "broken" | "failed";
	onWrite: () => void;
}) {
	const t = useCopy();
	const [title, note] = {
		nothing: [t.nothingHeard, t.speakCloser],
		blocked: [t.micBlocked, t.micAllow],
		broken: [t.micBroken],
		failed: [t.writingFailed],
	}[what];
	// The first button is the outlined one, the second one is suggested.
	const microphone = what === "blocked" || what === "broken";
	const write = (
		<Button
			key="write"
			variant={microphone ? "default" : "outline"}
			className={microphone ? "flex-1" : undefined}
			onClick={onWrite}
		>
			{t.keepWriting}
		</Button>
	);
	const again = (
		<Button
			key="again"
			variant={microphone ? "outline" : "default"}
			className={microphone ? undefined : "flex-1"}
			aria-busy={speech.opening}
			onClick={speech.talk}
		>
			{microphone ? t.tryAgain : t.speakAgain}
		</Button>
	);
	return (
		<>
			<Alert variant="destructive" role="alert">
				<b>{title}</b>
				{note && (
					<>
						<br />
						{note}
					</>
				)}
			</Alert>
			<div className="flex items-center gap-2.5">
				{microphone ? [again, write] : [write, again]}
			</div>
		</>
	);
}

function Bar({
	label,
	text,
	done,
	total,
}: {
	label: string;
	text: string;
	done: number;
	total: number;
}) {
	const share = Math.min(1, done / total);
	return (
		<div
			role="progressbar"
			aria-label={label}
			aria-valuenow={Math.round(share * 100)}
			aria-valuetext={text}
			aria-valuemin={0}
			aria-valuemax={100}
			className="h-2.5 overflow-hidden rounded-[5px] bg-muted"
		>
			<div
				className="h-full origin-left rounded-[5px] bg-primary transition-transform duration-300 ease-(--ease-soft)"
				style={{ transform: `scaleX(${share})` }}
			/>
		</div>
	);
}
