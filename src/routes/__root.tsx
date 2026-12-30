import {
	ClientOnly,
	createRootRoute,
	HeadContent,
	Scripts,
} from "@tanstack/react-router";
import { lazy, type ReactNode } from "react";
import { AppConvexProvider } from "#/components/convex-provider";
import { copy } from "#/lib/copy";
import appCss from "../styles.css?url";

const Devtools = import.meta.env.DEV
	? lazy(() => import("#/components/devtools"))
	: null;

export const Route = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1, viewport-fit=cover",
			},
			{ title: copy.de.appName },
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{ rel: "icon", type: "image/svg+xml", href: "/icon.svg" },
			{ rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
		],
	}),
	shellComponent: RootDocument,
});

// M1 sets `lang` and `data-person` from the browser and the signed-in person.
function RootDocument({ children }: { children: ReactNode }) {
	return (
		<html lang="de">
			<head>
				<HeadContent />
			</head>
			<body>
				<AppConvexProvider>{children}</AppConvexProvider>
				{Devtools && (
					<ClientOnly>
						<Devtools />
					</ClientOnly>
				)}
				<Scripts />
			</body>
		</html>
	);
}
