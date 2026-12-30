import type { Auth } from "convex/server";

export type Person = "burak" | "susi";
export type Lang = "tr" | "de";

const subject = async (ctx: { auth: Auth }) =>
	(await ctx.auth.getUserIdentity())?.subject;

/** First line of every function the browser can call. */
export async function requirePerson(ctx: { auth: Auth }): Promise<Person> {
	const who = await subject(ctx);
	if (who !== "burak" && who !== "susi") throw new Error("Not signed in");
	return who;
}

/** First line of the functions that only our own web server may call. */
export async function requireServer(ctx: { auth: Auth }): Promise<void> {
	if ((await subject(ctx)) !== "server") throw new Error("Not allowed");
}

export const partnerOf = (person: Person): Person =>
	person === "burak" ? "susi" : "burak";

export const langOf = (person: Person): Lang =>
	person === "burak" ? "tr" : "de";
