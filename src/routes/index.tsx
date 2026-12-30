import { createFileRoute } from "@tanstack/react-router";
import { Brand } from "#/components/brand";

export const Route = createFileRoute("/")({ component: Home });

function Home() {
	return (
		<main className="grid min-h-dvh place-items-center">
			<h1>
				<Brand />
			</h1>
		</main>
	);
}
