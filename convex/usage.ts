import { v } from "convex/values";
import { internal } from "./_generated/api";
import {
	internalAction,
	internalMutation,
	mutation,
	query,
} from "./_generated/server";
import { requirePerson } from "./lib/person";
import { readScore } from "./lib/scores";
import { engine } from "./schema";
import { deeplUsage } from "./translators/deepl";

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

const score = v.object({ good: v.number(), odd: v.number() });

/** For the settings: how both translators do, and what DeepL has left. */
export const summary = query({
	args: {},
	returns: v.object({
		gemma: score,
		deepl: score,
		characters: v.union(
			v.null(),
			v.object({ used: v.number(), limit: v.number() }),
		),
	}),
	handler: async (ctx) => {
		await requirePerson(ctx);
		const row = await ctx.db.query("deeplUsage").first();
		return {
			gemma: await readScore(ctx, "gemma"),
			deepl: await readScore(ctx, "deepl"),
			characters:
				row?.used !== undefined && row.limit !== undefined
					? { used: row.used, limit: row.limit }
					: null,
		};
	},
});

const HOUR = 60 * 60_000;

/** Asks DeepL again, unless somebody did in the last hour. */
export const refresh = mutation({
	args: {},
	returns: v.null(),
	handler: async (ctx) => {
		await requirePerson(ctx);
		const row = await ctx.db.query("deeplUsage").first();
		if (row && Date.now() - row.askedAt < HOUR) return null;
		if (row) await ctx.db.patch(row._id, { askedAt: Date.now() });
		else await ctx.db.insert("deeplUsage", { askedAt: Date.now() });
		await ctx.scheduler.runAfter(0, internal.usage.askDeepl, {});
		return null;
	},
});

export const askDeepl = internalAction({
	args: {},
	returns: v.null(),
	handler: async (ctx) => {
		const answer = await deeplUsage();
		if (answer) await ctx.runMutation(internal.usage.keepDeepl, answer);
		return null;
	},
});

export const keepDeepl = internalMutation({
	args: { used: v.number(), limit: v.number() },
	returns: v.null(),
	handler: async (ctx, answer) => {
		const row = await ctx.db.query("deeplUsage").first();
		if (row) await ctx.db.patch(row._id, answer);
		return null;
	},
});
