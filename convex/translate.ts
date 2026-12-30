import { type Infer, v } from "convex/values";
import { internal } from "./_generated/api";
import {
	action,
	internalAction,
	internalMutation,
	internalQuery,
	query,
} from "./_generated/server";
import { MAX_PHRASES, MAX_TEXT, MAX_TRANSLATION } from "./lib/limits";
import { type Lang, langOf, type Person, requirePerson } from "./lib/person";
import { engine, lang, person } from "./schema";
import { translateWith } from "./translators";
import type { EngineId } from "./translators/types";
import { today } from "./usage";

const EARLIER = { messages: 6, characters: 1500 };
const JOB_LIFETIME = 10 * 60_000;

const failure = v.union(
	v.literal("limit"),
	v.literal("busy"),
	v.literal("timeout"),
	v.literal("bad_answer"),
	v.literal("unavailable"),
);

const result = v.union(
	v.object({
		text: v.string(),
		engine,
		/** Set when the free allowance of this engine is used up. */
		switchedFrom: v.optional(engine),
	}),
	v.object({ error: failure }),
);

const earlier = v.array(v.object({ author: person, text: v.string() }));
const phrases = v.array(
	v.object({ tr: v.string(), de: v.string(), note: v.optional(v.string()) }),
);

/** The phone can't send this, so nobody can make up what was said before. */
export const context = internalQuery({
	args: {},
	returns: v.object({ earlier, phrases, exhausted: v.array(engine) }),
	handler: async (ctx) => {
		const recent = await ctx.db
			.query("messages")
			.order("desc")
			.take(EARLIER.messages);
		const earlier: { author: Person; text: string }[] = [];
		let room = EARLIER.characters;
		for (const { author, original } of recent) {
			if (room <= 0) break;
			const text = original.slice(-room);
			room -= text.length;
			earlier.unshift({ author, text });
		}

		const exhausted: EngineId[] = [];
		for (const id of ["gemma", "deepl"] as const) {
			const row = await ctx.db
				.query("usage")
				.withIndex("by_engine_day", (q) =>
					q.eq("engine", id).eq("day", today()),
				)
				.unique();
			if (row?.exhausted) exhausted.push(id);
		}

		const rows = await ctx.db.query("phrases").take(MAX_PHRASES);
		return {
			earlier,
			phrases: rows.map(({ tr, de, note }) => ({ tr, de, note })),
			exhausted,
		};
	},
});

export const startJob = internalMutation({
	args: { jobId: v.string(), person, total: v.number() },
	returns: v.null(),
	handler: async (ctx, job) => {
		const old = await ctx.db
			.query("translationJobs")
			.withIndex("by_creation_time", (q) =>
				q.lt("_creationTime", Date.now() - JOB_LIFETIME),
			)
			.take(20);
		for (const row of old) await ctx.db.delete(row._id);
		await ctx.db.insert("translationJobs", { ...job, done: 0 });
		return null;
	},
});

export const stepJob = internalMutation({
	args: { jobId: v.string() },
	returns: v.null(),
	handler: async (ctx, { jobId }) => {
		const row = await ctx.db
			.query("translationJobs")
			.withIndex("by_job", (q) => q.eq("jobId", jobId))
			.first();
		if (row) await ctx.db.patch(row._id, { done: row.done + 1 });
		return null;
	},
});

export const endJob = internalMutation({
	args: { jobId: v.string() },
	returns: v.null(),
	handler: async (ctx, { jobId }) => {
		const rows = await ctx.db
			.query("translationJobs")
			.withIndex("by_job", (q) => q.eq("jobId", jobId))
			.collect();
		for (const row of rows) await ctx.db.delete(row._id);
		return null;
	},
});

/** How far a long translation is, or `null` when there is nothing to show. */
export const progress = query({
	args: { jobId: v.string() },
	returns: v.union(v.null(), v.object({ done: v.number(), total: v.number() })),
	handler: async (ctx, { jobId }) => {
		const me = await requirePerson(ctx);
		const row = await ctx.db
			.query("translationJobs")
			.withIndex("by_job", (q) => q.eq("jobId", jobId))
			.first();
		if (!row || row.person !== me) return null;
		return { done: row.done, total: row.total };
	},
});

const otherEngine = (id: EngineId): EngineId =>
	id === "gemma" ? "deepl" : "gemma";

export const run = action({
	args: {
		text: v.string(),
		engine,
		jobId: v.string(),
		/** `check` translates a finished text back into the writer's language. */
		direction: v.union(v.literal("send"), v.literal("check")),
		avoid: v.optional(v.string()),
	},
	returns: result,
	handler: async (ctx, args): Promise<Infer<typeof result>> => {
		const me = await requirePerson(ctx);
		const text = args.text.trim();
		const longest = args.direction === "send" ? MAX_TEXT : MAX_TRANSLATION;
		if (
			!text ||
			text.length > longest ||
			(args.avoid?.length ?? 0) > MAX_TRANSLATION
		) {
			throw new Error("The text is empty or too long");
		}

		const mine = langOf(me);
		const theirs = mine === "tr" ? "de" : "tr";
		const [source, target]: Lang[] =
			args.direction === "send" ? [mine, theirs] : [theirs, mine];
		const { earlier, phrases, exhausted } = await ctx.runQuery(
			internal.translate.context,
			{},
		);

		const attempt = async (id: EngineId) => {
			if (exhausted.includes(id)) {
				return { ok: false, reason: "limit" } as const;
			}
			const output = await translateWith(
				id,
				{ text, source, target, earlier, phrases, avoid: args.avoid },
				{
					start: (total) =>
						ctx.runMutation(internal.translate.startJob, {
							jobId: args.jobId,
							person: me,
							total,
						}),
					step: () =>
						ctx.runMutation(internal.translate.stepJob, { jobId: args.jobId }),
				},
			);
			await ctx.runMutation(internal.usage.record, {
				engine: id,
				characters: output.ok ? text.length : 0,
				exhausted: !output.ok && output.reason === "limit",
			});
			return output;
		};

		try {
			const first = await attempt(args.engine);
			if (first.ok) return { text: first.text, engine: args.engine };
			// DeepL can't say something differently, so there is nothing to switch to.
			if (first.reason !== "limit" || args.avoid) {
				return { error: first.reason };
			}
			const other = otherEngine(args.engine);
			const second = await attempt(other);
			return second.ok
				? { text: second.text, engine: other, switchedFrom: args.engine }
				: { error: second.reason };
		} finally {
			await ctx.runMutation(internal.translate.endJob, { jobId: args.jobId });
		}
	},
});

/** For `pnpm translate:try`. Only from the command line, never from a browser. */
export const tryOut = internalAction({
	args: {
		text: v.string(),
		source: lang,
		engine,
		phrases: v.optional(phrases),
	},
	returns: v.object({ answer: v.string(), ok: v.boolean(), ms: v.number() }),
	handler: async (_ctx, { text, source, engine, phrases }) => {
		const from = Date.now();
		const output = await translateWith(engine, {
			text,
			source,
			target: source === "tr" ? "de" : "tr",
			earlier: [],
			phrases: phrases ?? [],
		});
		return {
			ok: output.ok,
			answer: output.ok ? output.text : output.reason,
			ms: Date.now() - from,
		};
	},
});
