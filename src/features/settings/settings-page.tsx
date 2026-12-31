import { Link } from "@tanstack/react-router";
import { useConvexAuth, useMutation, useQuery } from "convex/react";
import { useEffect } from "react";
import { NextIcon, SignOutIcon } from "#/components/icons";
import { ROW_BUTTON, Rows, SubPage } from "#/components/sub-page";
import { say } from "#/components/toaster";
import { Alert } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { useSignOut } from "#/features/auth/sign-out";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { ENGINE_NAME, EngineSwitch } from "#/features/dock/engine-switch";
import { NotifyRow, useNotify } from "#/features/phone/notify-row";
import { PhotoRow } from "#/features/profile/photo-row";
import { useSpeedTest } from "#/features/speech/speech-engine";
import { api } from "../../../convex/_generated/api";
import type { EngineId } from "../../../convex/translators/types";
import { ThemeSwitch } from "./theme-switch";

const HEADING = "px-1 text-[16px] leading-[1.45] font-bold";

export function SettingsPage() {
	const t = useCopy();
	const { busy, signOut } = useSignOut();
	const { isAuthenticated } = useConvexAuth();
	const args = isAuthenticated ? {} : "skip";
	const engine = useQuery(api.settings.get, args)?.engine ?? "gemma";
	const setEngine = useMutation(api.settings.setEngine).withOptimisticUpdate(
		(store, next) => store.setQuery(api.settings.get, {}, next),
	);
	const notify = useNotify();
	const summary = useQuery(api.usage.summary, args);
	const refresh = useMutation(api.usage.refresh);
	useEffect(() => {
		if (isAuthenticated) refresh({}).catch(() => {}); // the old number stays
	}, [isAuthenticated, refresh]);

	return (
		<SubPage title={t.settings} parent="/" className="lg:hidden">
			<PhotoRow />
			<section className="grid flex-none gap-2">
				<h2 className={HEADING}>{t.theme}</h2>
				<ThemeSwitch />
			</section>
			<section className="grid flex-none justify-items-start gap-2">
				<h2 className={HEADING}>{t.whoTranslates}</h2>
				<EngineSwitch
					engine={engine}
					onChoose={(engine) =>
						setEngine({ engine }).catch(() => say(t.notSaved))
					}
				/>
			</section>
			<section className="grid flex-none gap-2">
				<h2 className={HEADING}>{t.whoIsBetter}</h2>
				<Rows>
					<Score engine="gemma" score={summary?.gemma} />
					<Score engine="deepl" score={summary?.deepl} />
				</Rows>
				{summary?.characters && (
					<p className="px-1 text-[14px] text-muted-foreground">
						{t.quota(summary.characters.used, summary.characters.limit)}
					</p>
				)}
			</section>
			<Rows>
				<Link to="/names" className={ROW_BUTTON}>
					<b className="flex-1 font-semibold">{t.names}</b>
					<NextIcon size={20} />
				</Link>
				<NotifyRow notify={notify} />
				<SpeedTest />
			</Rows>
			{notify.state === "blocked" && (
				<Alert variant="warning" role="status" className="flex-none">
					{t.notifyBlocked}
				</Alert>
			)}
			<Button
				variant="outline"
				className="w-full flex-none shadow-(--shadow-soft)"
				aria-disabled={busy}
				onClick={signOut}
			>
				<SignOutIcon size={20} />
				{t.signOut}
			</Button>
		</SubPage>
	);
}

function Score({
	engine,
	score,
}: {
	engine: EngineId;
	score: { good: number; odd: number } | undefined;
}) {
	const t = useCopy();
	const all = score ? score.good + score.odd : 0;
	return (
		<div className="grid gap-1.5 px-3.5 py-3">
			<div className="flex justify-between gap-2.5 text-[15px]">
				<b className="font-semibold">{ENGINE_NAME[engine]}</b>
				<span className="tabular-nums">
					{score && t.score(score.good, score.odd)}
				</span>
			</div>
			<div
				aria-hidden="true"
				className="h-2.5 overflow-hidden rounded-[5px] bg-muted"
			>
				<div
					className="h-full origin-left rounded-[5px] transition-transform duration-500 ease-(--ease-soft) [background:var(--mine)]"
					style={{ transform: `scaleX(${all ? (score?.good ?? 0) / all : 0})` }}
				/>
			</div>
		</div>
	);
}

function SpeedTest() {
	const t = useCopy();
	const { lang } = useViewer();
	const { ms, state, test } = useSpeedTest();
	const seconds =
		ms &&
		(ms / 1000).toLocaleString(lang, {
			minimumFractionDigits: 1,
			maximumFractionDigits: 1,
		});
	const text = {
		testing: t.testing,
		missing: t.speechMissing,
		idle: seconds ? t.speed(seconds) : "",
	}[state];
	return (
		<button
			type="button"
			aria-busy={state === "testing"}
			onClick={test}
			className={ROW_BUTTON}
		>
			<span className="min-w-0 flex-1">
				<b className="font-semibold">{t.speech}</b>
				<output className="block text-[14px] text-muted-foreground">
					{text}
				</output>
			</span>
			<span className="text-[16px] font-[650] text-primary">{t.speedTest}</span>
		</button>
	);
}
