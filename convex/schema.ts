import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export const person = v.union(v.literal("burak"), v.literal("susi"));
export const lang = v.union(v.literal("tr"), v.literal("de"));
export const engine = v.union(v.literal("gemma"), v.literal("deepl"));

export default defineSchema({
	messages: defineTable({
		clientId: v.string(), // made on the phone, so a retry can't send twice
		author: person,
		sourceLang: lang,
		original: v.string(),
		translated: v.string(),
		engine,
		input: v.union(v.literal("voice"), v.literal("typed")),
		readAt: v.optional(v.number()),
		rating: v.optional(v.union(v.literal("good"), v.literal("odd"))), // by the receiver
	})
		.index("by_client_id", ["clientId"])
		// Unread messages of one author, oldest first.
		.index("by_author_read", ["author", "readAt"])
		.index("by_engine_rating", ["engine", "rating"]),

	phrases: defineTable({
		tr: v.string(),
		de: v.string(),
		note: v.optional(v.string()),
	}),

	settings: defineTable({ person, engine }).index("by_person", ["person"]),

	// One row per engine and UTC day.
	usage: defineTable({
		engine,
		day: v.string(),
		requests: v.number(),
		characters: v.number(),
		exhausted: v.boolean(),
	}).index("by_engine_day", ["engine", "day"]),

	// How often the receiver liked an engine's translation.
	scores: defineTable({
		engine,
		good: v.number(),
		odd: v.number(),
	}).index("by_engine", ["engine"]),

	// One row: what DeepL itself says is used, asked at most once an hour.
	deeplUsage: defineTable({
		askedAt: v.number(),
		used: v.optional(v.number()),
		limit: v.optional(v.number()),
	}),

	avatars: defineTable({ person, file: v.id("_storage") }).index("by_person", [
		"person",
	]),

	// Progress of a long translation, deleted when it is done.
	translationJobs: defineTable({
		jobId: v.string(),
		person,
		done: v.number(),
		total: v.number(),
	}).index("by_job", ["jobId"]),

	// `key` is a hash, so neither an email nor a network address is stored.
	signInFailures: defineTable({ key: v.string(), at: v.number() }).index(
		"by_key",
		["key", "at"],
	),

	// One row per phone or browser that wants notifications.
	pushSubscriptions: defineTable({
		person,
		endpoint: v.string(),
		p256dh: v.string(),
		auth: v.string(),
	})
		.index("by_endpoint", ["endpoint"])
		.index("by_person", ["person"]),
});
