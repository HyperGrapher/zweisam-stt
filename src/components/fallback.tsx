import type { ErrorComponentProps } from "@tanstack/react-router";
import { copy } from "#/lib/copy";
import { Brand } from "./brand";

// Shown in both languages, because here we may not know who is reading.

export function NotFound() {
	return (
		<main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center">
			<Brand />
			<p lang="tr">{copy.tr.notFound}</p>
			<p lang="de">{copy.de.notFound}</p>
		</main>
	);
}

export function Failed({ reset }: ErrorComponentProps) {
	return (
		<main className="grid min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center">
			<Brand />
			<p lang="tr">{copy.tr.failed}</p>
			<p lang="de">{copy.de.failed}</p>
			<button
				type="button"
				onClick={reset}
				className="min-h-12 rounded-md bg-primary px-4.5 font-[650] text-primary-foreground"
			>
				<span lang="tr">{copy.tr.tryAgain}</span>
				{" · "}
				<span lang="de">{copy.de.tryAgain}</span>
			</button>
		</main>
	);
}
