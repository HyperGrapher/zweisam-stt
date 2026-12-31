import type { ErrorComponentProps } from "@tanstack/react-router";
import { copy } from "#/lib/copy";
import { Brand } from "./brand";
import { Button } from "./ui/button";

// Shown in both languages, because here we may not know who is reading.

export function NotFound() {
	return (
		<main className="grid min-h-screen supports-[min-height:100dvh]:min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center">
			<Brand />
			<p lang="tr">{copy.tr.notFound}</p>
			<p lang="de">{copy.de.notFound}</p>
		</main>
	);
}

export function Failed({ reset }: ErrorComponentProps) {
	return (
		<main className="grid min-h-screen supports-[min-height:100dvh]:min-h-dvh place-content-center justify-items-center gap-4 p-6 text-center">
			<Brand />
			<p lang="tr">{copy.tr.failed}</p>
			<p lang="de">{copy.de.failed}</p>
			<Button onClick={reset}>
				<span lang="tr">{copy.tr.tryAgain}</span>
				{" · "}
				<span lang="de">{copy.de.tryAgain}</span>
			</Button>
		</main>
	);
}
