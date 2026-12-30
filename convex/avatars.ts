import { v } from "convex/values";
import { internal } from "./_generated/api";
import {
	action,
	internalMutation,
	type MutationCtx,
	mutation,
	query,
} from "./_generated/server";
import { MAX_AVATAR_BYTES } from "./lib/limits";
import { type Person, requirePerson } from "./lib/person";
import { person } from "./schema";

const url = v.union(v.string(), v.null());

/** The address of each picture. Nobody can guess it, but it has no lock. */
export const get = query({
	args: {},
	returns: v.object({ burak: url, susi: url }),
	handler: async (ctx) => {
		await requirePerson(ctx);
		const find = async (person: Person) => {
			const row = await ctx.db
				.query("avatars")
				.withIndex("by_person", (q) => q.eq("person", person))
				.unique();
			return row && (await ctx.storage.getUrl(row.file));
		};
		return { burak: await find("burak"), susi: await find("susi") };
	},
});

/** Always my own. The phone sends a small JPEG that it drew itself. */
export const upload = action({
	args: { image: v.bytes() },
	returns: v.null(),
	handler: async (ctx, { image }) => {
		const person = await requirePerson(ctx);
		const [a, b, c] = new Uint8Array(image);
		const isJpeg = a === 0xff && b === 0xd8 && c === 0xff;
		if (!isJpeg || image.byteLength > MAX_AVATAR_BYTES) {
			throw new Error("The picture is no small JPEG");
		}
		const file = await ctx.storage.store(
			new Blob([image], { type: "image/jpeg" }),
		);
		await ctx.runMutation(internal.avatars.replace, { person, file });
		return null;
	},
});

export const replace = internalMutation({
	args: { person, file: v.id("_storage") },
	returns: v.null(),
	handler: async (ctx, { person, file }) => {
		await forget(ctx, person);
		await ctx.db.insert("avatars", { person, file });
		return null;
	},
});

export const remove = mutation({
	args: {},
	returns: v.null(),
	handler: async (ctx) => {
		await forget(ctx, await requirePerson(ctx));
		return null;
	},
});

/** The old picture is deleted from the storage too. */
async function forget(ctx: MutationCtx, person: Person) {
	const row = await ctx.db
		.query("avatars")
		.withIndex("by_person", (q) => q.eq("person", person))
		.unique();
	if (!row) return;
	await ctx.db.delete(row._id);
	await ctx.storage.delete(row.file);
}
