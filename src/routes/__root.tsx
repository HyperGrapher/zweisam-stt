import {
	ClientOnly,
	createRootRoute,
	HeadContent,
	Scripts,
} from "@tanstack/react-router";
import { lazy, type ReactNode } from "react";
import { loadViewer, useViewer } from "#/features/auth/viewer";
import "#/features/phone/device"; // listens for the install offer early
import { copy } from "#/lib/copy";
import appCss from "../styles.css?url";

const Devtools = import.meta.env.DEV
	? lazy(() => import("#/components/devtools"))
	: null;

export const Route = createRootRoute({
	beforeLoad: async () => ({ viewer: await loadViewer() }),
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content:
					"width=device-width, initial-scale=1, viewport-fit=cover, interactive-widget=resizes-content",
			},
			{
				name: "theme-color",
				content: "#ffffff",
				media: "(prefers-color-scheme: light)",
			},
			{
				name: "theme-color",
				content: "#182029",
				media: "(prefers-color-scheme: dark)",
			},
			{ title: copy.de.appName },
		],
		links: [
			{ rel: "stylesheet", href: appCss },
			{ rel: "manifest", href: "/manifest.webmanifest" },
			{ rel: "icon", type: "image/svg+xml", href: "/icon.svg" },
			{ rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
		],
	}),
	shellComponent: RootDocument,
});

function RootDocument({ children }: { children: ReactNode }) {
	const { lang, look } = useViewer();
	return (
		<html lang={lang} data-person={look}>
			<head>
				<HeadContent />
			</head>
			<body>
				{children}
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
