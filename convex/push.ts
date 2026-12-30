import { v } from "convex/values";
import {
	internalMutation,
	internalQuery,
	mutation,
	query,
} from "./_generated/server";
import { langOf, partnerOf, requirePerson } from "./lib/person";
import { isPushAddress, pushKeys } from "./lib/push";

/** More phones and browsers than the two of us will ever have. */
const MAX_DEVICES = 10;
const MAX_UNREAD = 99;

/** What a phone needs before it asks. Without a key there are no notifications. */
export const config = query({
	args: {},
	returns: v.object({
		key: v.union(v.string(), v.null()),
		/** Whether we ever wrote to each other. */
		started: v.boolean(),
	}),
	handler: async (ctx) => {
		await requirePerson(ctx);
		return {
			key: pushKeys()?.publicKey ?? null,
			started: (await ctx.db.query("messages").first()) !== null,
		};
	},
});

/** From now on this phone tells me about messages. The same again is fine. */
export const subscribe = mutation({
	args: { endpoint: v.string(), p256dh: v.string(), auth: v.string() },
	returns: v.null(),
	handler: async (ctx, { endpoint, p256dh, auth }) => {
		const person = await requirePerson(ctx);
		if (
			!isPushAddress(endpoint) ||
			!/^[\w-]{87}=?$/.test(p256dh) ||
			!/^[\w-]{22}(==)?$/.test(auth)
		) {
			throw new Error("Not a push subscription");
		}
		const row = { person, endpoint, p256dh, auth };
		const known = await ctx.db
			.query("pushSubscriptions")
			.withIndex("by_endpoint", (q) => q.eq("endpoint", endpoint))
			.unique();
		if (known) {
			const same =
				known.person === person &&
				known.p256dh === p256dh &&
				known.auth === auth;
			if (!same) await ctx.db.replace(known._id, row);
			return null;
		}
		const mine = await ctx.db
			.query("pushSubscriptions")
			.withIndex("by_person", (q) => q.eq("person", person))
			.collect();
		for (const old of mine.slice(
			0,
			Math.max(0, mine.length + 1 - MAX_DEVICES),
		)) {
			await ctx.db.delete(old._id);
		}
		await ctx.db.insert("pushSubscriptions", row);
		return null;
	},
});

export const unsubscribe = mutation({
	args: { endpoint: v.string() },
	returns: v.null(),
	handler: async (ctx, { endpoint }) => {
		const person = await requirePerson(ctx);
		const row = await ctx.db
			.query("pushSubscriptions")
			.withIndex("by_endpoint", (q) => q.eq("endpoint", endpoint))
			.unique();
		if (row?.person === person) await ctx.db.delete(row._id);
		return null;
	},
});

/** Whom to tell about a message, or null if that isn't needed any more. */
export const due = internalQuery({
	args: { message: v.id("messages") },
	returns: v.union(
		v.null(),
		v.object({
			lang: v.union(v.literal("tr"), v.literal("de")),
			unread: v.number(),
			devices: v.array(
				v.object({
					id: v.id("pushSubscriptions"),
					endpoint: v.string(),
					p256dh: v.string(),
					auth: v.string(),
				}),
			),
		}),
	),
	handler: async (ctx, { message }) => {
		const row = await ctx.db.get(message);
		if (!row || row.readAt) return null;
		const person = partnerOf(row.author);
		const devices = await ctx.db
			.query("pushSubscriptions")
			.withIndex("by_person", (q) => q.eq("person", person))
			.take(MAX_DEVICES);
		const unread = await ctx.db
			.query("messages")
			.withIndex("by_author_read", (q) =>
				q.eq("author", row.author).eq("readAt", undefined),
			)
			.take(MAX_UNREAD);
		return {
			lang: langOf(person),
			unread: unread.length,
			devices: devices.map(({ _id, endpoint, p256dh, auth }) => ({
				id: _id,
				endpoint,
				p256dh,
				auth,
			})),
		};
	},
});

/** The phone switched it off, or the app is gone from it. */
export const forget = internalMutation({
	args: { id: v.id("pushSubscriptions") },
	returns: v.null(),
	handler: async (ctx, { id }) => {
		if (await ctx.db.get(id)) await ctx.db.delete(id);
		return null;
	},
});
