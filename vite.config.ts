import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";

// Threads for the speech recognition need both, on every page and file.
const crossOriginIsolation = {
	"Cross-Origin-Opener-Policy": "same-origin",
	"Cross-Origin-Embedder-Policy": "require-corp",
};

export default defineConfig({
	resolve: { tsconfigPaths: true },
	// In development Vite serves the files itself, without Nitro's rules.
	server: { headers: crossOriginIsolation },
	worker: { format: "es" },
	plugins: [
		devtools(),
		nitro({
			routeRules: {
				"/**": { headers: crossOriginIsolation },
				// A new version of it has to arrive at once.
				"/sw.js": {
					headers: { ...crossOriginIsolation, "Cache-Control": "no-cache" },
				},
				// The folder's name has the version in it, so files never change.
				"/asr/**": {
					headers: {
						...crossOriginIsolation,
						"Cache-Control": "public, max-age=31536000, immutable",
					},
				},
			},
		}),
		tailwindcss(),
		tanstackStart({
			// The build fails if anything from here would reach the browser.
			importProtection: {
				client: { files: ["**/*.server.*", "**/src/server/**"] },
			},
		}),
		viteReact(),
	],
});
