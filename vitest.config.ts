import { defineConfig } from "vitest/config";

// Separate from vite.config.ts, so tests start without the web server's plugins.
export default defineConfig({
	resolve: { tsconfigPaths: true },
	test: {
		projects: [
			{
				extends: true,
				test: {
					name: "convex",
					include: ["convex/**/*.test.ts"],
					environment: "edge-runtime",
					server: { deps: { inline: ["convex-test"] } },
				},
			},
			{
				extends: true,
				test: {
					name: "app",
					include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.{js,mjs,ts}"],
					environment: "node",
				},
			},
		],
	},
});
