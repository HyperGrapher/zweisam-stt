import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { MAX_PHRASE, MAX_PHRASES } from "./lib/limits";
import { requirePerson } from "./lib/person";
import schema from "./schema";

/** Names and words both of us use. Both may change them. */
export const list = query({
	args: {},
	returns: v.array(
		schema.tables.phrases.validator.extend({
			_id: v.id("phrases"),
			_creationTime: v.number(),
		}),
	),
	handler: async (ctx) => {
		await requirePerson(ctx);
		return await ctx.db.query("phrases").take(MAX_PHRASES);
	},
});

/** With an `id` it changes that one, unless it was deleted in the meantime. */
export const save = mutation({
	args: {
		id: v.optional(v.id("phrases")),
		tr: v.string(),
		de: v.string(),
		note: v.optional(v.string()),
	},
	returns: v.null(),
	handler: async (ctx, args) => {
		await requirePerson(ctx);
		// One line each, because that is how the translators get them.
		const clean = (text = "") => text.replace(/\s+/g, " ").trim();
		const tr = clean(args.tr);
		const de = clean(args.de);
		const note = clean(args.note) || undefined;
		if (!tr || !de) throw new Error("A word is missing");
		if ([tr, de, note ?? ""].some((text) => text.length > MAX_PHRASE)) {
			throw new Error("A word is too long");
		}
		if (args.id && (await ctx.db.get(args.id))) {
			await ctx.db.replace(args.id, { tr, de, note });
			return null;
		}
		const rows = await ctx.db.query("phrases").take(MAX_PHRASES);
		if (rows.length >= MAX_PHRASES) throw new Error("The list is full");
		await ctx.db.insert("phrases", { tr, de, note });
		return null;
	},
});

export const remove = mutation({
	args: { id: v.id("phrases") },
	returns: v.null(),
	handler: async (ctx, { id }) => {
		await requirePerson(ctx);
		if (await ctx.db.get(id)) await ctx.db.delete(id);
		return null;
	},
});
