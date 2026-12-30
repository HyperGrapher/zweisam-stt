import { v } from "convex/values";
import { internalMutation } from "./_generated/server";
import { engine } from "./schema";

/** Gemma's allowance starts again at 00:00 UTC, so days are counted in UTC. */
export const today = () => new Date().toISOString().slice(0, 10);

export const record = internalMutation({
	args: { engine, characters: v.number(), exhausted: v.boolean() },
	returns: v.null(),
	handler: async (ctx, { engine, characters, exhausted }) => {
		const day = today();
		const row = await ctx.db
			.query("usage")
			.withIndex("by_engine_day", (q) => q.eq("engine", engine).eq("day", day))
			.unique();
		if (row) {
			await ctx.db.patch(row._id, {
				requests: row.requests + 1,
				characters: row.characters + characters,
				exhausted: row.exhausted || exhausted,
			});
		} else {
			await ctx.db.insert("usage", {
				engine,
				day,
				requests: 1,
				characters,
				exhausted,
			});
		}
		return null;
	},
});
