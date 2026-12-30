import {
	getCookie,
	getRequestHeader,
	getRequestIP,
	setCookie,
	setResponseHeader,
} from "@tanstack/react-start/server";
import { env } from "#/env.server";
import type { Person } from "../../convex/lib/person";
import { createSession, readSession, SESSION_SECONDS } from "./session";

const production = import.meta.env.PROD;
// Browsers accept `__Host-` only from this exact site, over https.
const NAME = production ? "__Host-zweisam" : "zweisam";

const write = (value: string, maxAge: number) =>
	setCookie(NAME, value, {
		httpOnly: true,
		secure: production,
		sameSite: "lax",
		path: "/",
		maxAge,
	});

export const startSession = async (person: Person) =>
	write(await createSession(env, person), SESSION_SECONDS);

export const endSession = () => write("", 0);

/** Who is signed in on this device. Every private server function asks this. */
export async function currentPerson(): Promise<Person | null> {
	setResponseHeader("Cache-Control", "private, no-store");
	const session = await readSession(env, getCookie(NAME));
	if (session?.renew) await startSession(session.person);
	return session?.person ?? null;
}

export const browserLanguages = () => getRequestHeader("accept-language") ?? "";

// Vercel sets this header itself, so a visitor can't make up an address.
export const visitorAddress = () =>
	getRequestIP({ xForwardedFor: true }) ?? "unknown";
