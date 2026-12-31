import { useNavigate, useRouter } from "@tanstack/react-router";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { Brand } from "#/components/brand";
import { PasswordInput } from "#/components/password-input";
import { Spinner } from "#/components/spinner";
import { Alert } from "#/components/ui/alert";
import { Button } from "#/components/ui/button";
import { Input } from "#/components/ui/input";
import type { Copy } from "#/lib/copy";
import { signIn } from "./functions";
import { UNSENT_NOTE } from "./sign-out";
import { forgetViewer, useCopy } from "./viewer";

type Problem = "wrong" | "locked" | "failed";
const PAUSE = 15 * 60_000;

const problemText = (t: Copy, problem: Problem) =>
	({ wrong: t.signInWrong, locked: t.signInLocked, failed: t.failed })[problem];

export function SignInForm() {
	const t = useCopy();
	const router = useRouter();
	const navigate = useNavigate();
	const [busy, setBusy] = useState(false);
	const [tried, setTried] = useState(false); // the logo makes its entrance once
	const [problem, setProblem] = useState<Problem | null>(null);
	// Stays while the note folds away, so the text doesn't vanish first.
	const [lastProblem, setLastProblem] = useState<Problem | null>(null);
	const form = useRef<HTMLFormElement>(null);
	const password = useRef<HTMLInputElement>(null);
	const locked = problem === "locked";
	/** Set by a sign-out with messages that were still waiting. */
	const [unsent, setUnsent] = useState<string | null>(null);

	useEffect(() => {
		setUnsent(sessionStorage.getItem(UNSENT_NOTE));
	}, []);

	useEffect(() => {
		if (!locked) return;
		const timer = setTimeout(() => setProblem(null), PAUSE);
		return () => clearTimeout(timer);
	}, [locked]);

	function show(reason: Problem) {
		setBusy(false);
		setProblem(reason);
		setLastProblem(reason);
		if (reason === "wrong") {
			password.current?.select();
			if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
				form.current?.animate(
					{ translate: ["0", "-7px", "6px", "-4px", "2px", "0"] },
					{ duration: 380, easing: "ease-out" },
				);
			}
		}
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		if (busy || locked) return;
		const data = new FormData(event.currentTarget);
		setBusy(true);
		setTried(true);
		setProblem(null);
		try {
			const result = await signIn({
				data: {
					email: String(data.get("email")),
					password: String(data.get("password")),
				},
			});
			if (!result.ok) return show(result.reason);
			sessionStorage.removeItem(UNSENT_NOTE);
			forgetViewer();
			await router.invalidate();
			await navigate({ to: "/", replace: true, viewTransition: true });
		} catch {
			show("failed");
		}
	}

	return (
		<form
			ref={form}
			method="post"
			onSubmit={submit}
			className="rise-children my-4 grid w-[calc(100%-32px)] max-w-90 gap-4 rounded-[28px] bg-card/90 px-5.5 py-7 shadow-(--shadow-float)"
		>
			<Brand motion={busy ? "talk" : tried ? undefined : "meet"} />
			{unsent && <Alert variant="warning">{unsent}</Alert>}
			<div>
				<h1 className="text-[28px] leading-[1.1] font-bold">{t.signInTitle}</h1>
				<div role="alert" data-open={problem !== null} className="fold">
					<div>
						{lastProblem && (
							<Alert variant="destructive" className="mt-4">
								{problemText(t, lastProblem)}
							</Alert>
						)}
					</div>
				</div>
			</div>
			<label htmlFor="email" className="grid gap-1.5 text-[15px] font-semibold">
				{t.email}
				<Input
					id="email"
					name="email"
					type="email"
					autoComplete="username"
					autoCapitalize="none"
					spellCheck={false}
					maxLength={320}
					required
					// The pause belongs to one email, so another one may try.
					onChange={() => locked && setProblem(null)}
				/>
			</label>
			<div className="grid gap-1.5">
				<label htmlFor="password" className="text-[15px] font-semibold">
					{t.password}
				</label>
				<PasswordInput
					ref={password}
					id="password"
					name="password"
					autoComplete="current-password"
					maxLength={512}
					required
					showLabel={t.showPassword}
					hideLabel={t.hidePassword}
				/>
			</div>
			<Button
				type="submit"
				aria-disabled={busy || locked}
				className="mt-7 w-full"
			>
				{busy && <Spinner />}
				{busy ? t.signingIn : t.signIn}
			</Button>
		</form>
	);
}
