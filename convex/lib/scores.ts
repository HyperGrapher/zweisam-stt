import type { MutationCtx, QueryCtx } from "../_generated/server";
import type { EngineId } from "../translators/types";

export type Rating = "good" | "odd";

const rowOf = (ctx: QueryCtx, engine: EngineId) =>
	ctx.db
		.query("scores")
		.withIndex("by_engine", (q) => q.eq("engine", engine))
		.unique();

/** Kept as a number, so nobody has to read all messages to count them. */
export async function readScore(ctx: QueryCtx, engine: EngineId) {
	const row = await rowOf(ctx, engine);
	if (row) return { good: row.good, odd: row.odd };
	// Ratings from before there was a row. There are only a few.
	const count = async (rating: Rating) =>
		(
			await ctx.db
				.query("messages")
				.withIndex("by_engine_rating", (q) =>
					q.eq("engine", engine).eq("rating", rating),
				)
				.take(200)
		).length;
	return { good: await count("good"), odd: await count("odd") };
}

/** Call it before the message itself changes. */
export async function changeScore(
	ctx: MutationCtx,
	engine: EngineId,
	from: Rating | undefined,
	to: Rating | undefined,
) {
	const score = await readScore(ctx, engine);
	if (from) score[from]--;
	if (to) score[to]++;
	const row = await rowOf(ctx, engine);
	if (row) await ctx.db.patch(row._id, score);
	else await ctx.db.insert("scores", { engine, ...score });
}
