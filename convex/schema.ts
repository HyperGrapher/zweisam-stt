import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// The other tables come with the milestones that use them. See docs/plan/architecture.md.
export default defineSchema({
	// `key` is a hash, so neither an email nor a network address is stored.
	signInFailures: defineTable({ key: v.string(), at: v.number() }).index(
		"by_key",
		["key", "at"],
	),
});
