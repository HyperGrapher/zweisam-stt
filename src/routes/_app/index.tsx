import { createFileRoute } from "@tanstack/react-router";

/** The conversation itself is always there, see `_app.tsx`. */
export const Route = createFileRoute("/_app/")({ component: () => null });
