import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requirePerson } from "./lib/person";
import { engine } from "./schema";

export const get = query({
	args: {},
	returns: v.object({ engine }),
	handler: async (ctx) => {
		const person = await requirePerson(ctx);
		const row = await ctx.db
			.query("settings")
			.withIndex("by_person", (q) => q.eq("person", person))
			.unique();
		return { engine: row?.engine ?? "gemma" };
	},
});

export const setEngine = mutation({
	args: { engine },
	returns: v.null(),
	handler: async (ctx, { engine }) => {
		const person = await requirePerson(ctx);
		const row = await ctx.db
			.query("settings")
			.withIndex("by_person", (q) => q.eq("person", person))
			.unique();
		if (row) await ctx.db.patch(row._id, { engine });
		else await ctx.db.insert("settings", { person, engine });
		return null;
	},
});
