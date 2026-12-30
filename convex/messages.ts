import {
	paginationOptsValidator,
	paginationResultValidator,
} from "convex/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { MAX_TEXT, MAX_TRANSLATION } from "./lib/limits";
import { langOf, partnerOf, requirePerson } from "./lib/person";
import { changeScore } from "./lib/scores";
import schema, { engine } from "./schema";

const MAX_UNREAD = 99;
/** Few enough for one transaction. */
const CLEAR_AT_ONCE = 200;
/** Who has the conversation open reads it in this time and isn't disturbed. */
const PUSH_AFTER_MS = 2000;
const { input } = schema.tables.messages.validator.fields;

export const list = query({
	args: { paginationOpts: paginationOptsValidator },
	returns: paginationResultValidator(
		schema.tables.messages.validator.extend({
			_id: v.id("messages"),
			_creationTime: v.number(),
		}),
	),
	handler: async (ctx, { paginationOpts }) => {
		await requirePerson(ctx);
		return await ctx.db
			.query("messages")
			.order("desc")
			.paginate(paginationOpts);
	},
});

/** How many messages from the other one wait for me, at most 99. */
export const unread = query({
	args: {},
	returns: v.number(),
	handler: async (ctx) => {
		const partner = partnerOf(await requirePerson(ctx));
		const rows = await ctx.db
			.query("messages")
			.withIndex("by_author_read", (q) =>
				q.eq("author", partner).eq("readAt", undefined),
			)
			.take(MAX_UNREAD);
		return rows.length;
	},
});

/**
 * Deletes the conversation for both, to clear away test chats. Only the Android
 * app has a button for it. Call it again while it answers true.
 */
export const clear = mutation({
	args: {},
	returns: v.boolean(),
	handler: async (ctx) => {
		if ((await requirePerson(ctx)) !== "burak") throw new Error("Not allowed");
		const some = await ctx.db.query("messages").take(CLEAR_AT_ONCE);
		for (const message of some) {
			// The scores only count messages that are there.
			if (message.rating) {
				await changeScore(ctx, message.engine, message.rating, undefined);
			}
			await ctx.db.delete(message._id);
		}
		return some.length === CLEAR_AT_ONCE;
	},
});

/** A phone that isn't sure whether this arrived can simply send it again. */
export const send = mutation({
	args: {
		clientId: v.string(),
		original: v.string(),
		translated: v.string(),
		engine,
		input,
	},
	returns: v.id("messages"),
	handler: async (ctx, args) => {
		const author = await requirePerson(ctx);
		const original = args.original.trim();
		const translated = args.translated.trim();
		if (
			!original ||
			!translated ||
			original.length > MAX_TEXT ||
			translated.length > MAX_TRANSLATION ||
			!args.clientId ||
			args.clientId.length > 64
		) {
			throw new Error("The message is empty or too long");
		}
		const known = await ctx.db
			.query("messages")
			.withIndex("by_client_id", (q) => q.eq("clientId", args.clientId))
			.unique();
		if (known) return known._id;
		const id = await ctx.db.insert("messages", {
			...args,
			original,
			translated,
			author,
			sourceLang: langOf(author),
		});
		const device = await ctx.db
			.query("pushSubscriptions")
			.withIndex("by_person", (q) => q.eq("person", partnerOf(author)))
			.first();
		if (device) {
			await ctx.scheduler.runAfter(PUSH_AFTER_MS, internal.pushSend.send, {
				message: id,
				attempt: 0,
			});
		}
		return id;
	},
});

export const markRead = mutation({
	args: { ids: v.array(v.id("messages")) },
	returns: v.null(),
	handler: async (ctx, { ids }) => {
		const me = await requirePerson(ctx);
		if (ids.length > 100) throw new Error("Too many messages at once");
		for (const id of ids) {
			const message = await ctx.db.get(id);
			if (message && message.author !== me && !message.readAt) {
				await ctx.db.patch(id, { readAt: Date.now() });
			}
		}
		return null;
	},
});

/** Only who received it can judge the translation. The same again removes it. */
export const rate = mutation({
	args: {
		id: v.id("messages"),
		rating: v.union(v.literal("good"), v.literal("odd")),
	},
	returns: v.null(),
	handler: async (ctx, { id, rating }) => {
		const me = await requirePerson(ctx);
		const message = await ctx.db.get(id);
		if (!message || message.author === me) {
			throw new Error("Not a message you received");
		}
		const next = message.rating === rating ? undefined : rating;
		await changeScore(ctx, message.engine, message.rating, next);
		await ctx.db.patch(id, { rating: next });
		return null;
	},
});
