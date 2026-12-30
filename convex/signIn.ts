import { v } from "convex/values";
import { mutation } from "./_generated/server";
import { requireServer } from "./lib/person";

const MINUTE = 60_000;
const LIMITS = {
	device: { failures: 5, within: 15 * MINUTE }, // same email and network address
	email: { failures: 30, within: 60 * MINUTE },
};

/**
 * Asks for one try. The try counts as a failure from the start, so many tries
 * at the same moment can't slip past the limit. `succeeded` takes it back.
 */
export const begin = mutation({
	args: { deviceKey: v.string(), emailKey: v.string() },
	returns: v.union(v.null(), v.array(v.id("signInFailures"))),
	handler: async (ctx, { deviceKey, emailKey }) => {
		await requireServer(ctx);
		const now = Date.now();

		const old = await ctx.db
			.query("signInFailures")
			.withIndex("by_creation_time", (q) =>
				q.lt("_creationTime", now - LIMITS.email.within),
			)
			.take(100);
		for (const row of old) await ctx.db.delete(row._id);

		for (const [key, limit] of [
			[deviceKey, LIMITS.device],
			[emailKey, LIMITS.email],
		] as const) {
			const failures = await ctx.db
				.query("signInFailures")
				.withIndex("by_key", (q) =>
					q.eq("key", key).gt("at", now - limit.within),
				)
				.take(limit.failures);
			if (failures.length >= limit.failures) return null;
		}

		return [
			await ctx.db.insert("signInFailures", { key: deviceKey, at: now }),
			await ctx.db.insert("signInFailures", { key: emailKey, at: now }),
		];
	},
});

/** The password was right, so this try was no failure. */
export const succeeded = mutation({
	args: { attempt: v.array(v.id("signInFailures")) },
	returns: v.null(),
	handler: async (ctx, { attempt }) => {
		await requireServer(ctx);
		for (const id of attempt) {
			if (await ctx.db.get(id)) await ctx.db.delete(id);
		}
		return null;
	},
});
