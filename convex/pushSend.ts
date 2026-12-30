"use node";

import { v } from "convex/values";
import { sendNotification } from "web-push";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";
import { pushKeys } from "./lib/push";

/** Nothing else is on the lock screen: not who wrote, and not what. */
const TITLE = { tr: "Yeni mesaj", de: "Neue Nachricht" };
/** When a push service has a problem, it is tried again after these. */
const AGAIN_MS = [10_000, 60_000];
const WEEK_S = 7 * 24 * 60 * 60;

export const send = internalAction({
	args: {
		message: v.id("messages"),
		attempt: v.number(),
		/** Only these, because the others have it already. */
		only: v.optional(v.array(v.id("pushSubscriptions"))),
	},
	returns: v.null(),
	handler: async (ctx, { message, attempt, only }) => {
		const vapidDetails = pushKeys();
		const due = await ctx.runQuery(internal.push.due, { message });
		if (!vapidDetails || !due) return null;
		const payload = JSON.stringify({
			title: TITLE[due.lang],
			lang: due.lang,
			unread: due.unread,
		});
		const devices = due.devices.filter(({ id }) => only?.includes(id) ?? true);
		const answers = await Promise.all(
			devices.map(async ({ id, endpoint, p256dh, auth }) => {
				try {
					await sendNotification(
						{ endpoint, keys: { p256dh, auth } },
						payload,
						{
							vapidDetails,
							TTL: WEEK_S,
							urgency: "high",
							// A phone that was off gets one notification, not ten.
							topic: "message",
							timeout: 15_000,
						},
					);
					return null;
				} catch (error) {
					const status = (error as { statusCode?: number }).statusCode;
					if (status === 404 || status === 410) {
						await ctx.runMutation(internal.push.forget, { id });
						return null;
					}
					// The address is private, so only the number goes into the log.
					console.error("Push failed", status ?? "without an answer");
					const worthIt = !status || status === 429 || status >= 500;
					return worthIt ? id : null;
				}
			}),
		);
		const failed = answers.filter((id) => id !== null);
		if (failed.length > 0 && attempt < AGAIN_MS.length) {
			await ctx.scheduler.runAfter(AGAIN_MS[attempt], internal.pushSend.send, {
				message,
				attempt: attempt + 1,
				only: failed,
			});
		}
		return null;
	},
});
