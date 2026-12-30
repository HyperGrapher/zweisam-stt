import type { Lang } from "../../../convex/lib/person";

const DAY = 24 * 60 * 60_000;

/** The same for two times on the same day, in this phone's time zone. */
export const dayOf = (time: number) => new Date(time).toDateString();

/** "Bugün", "Dün" or "Pazartesi, 28 Aralık", with the year if it isn't this one. */
export function dayLabel(day: string, today: string, lang: Lang): string {
	const date = new Date(day);
	const now = new Date(today);
	// Rounded, because a day has 23 or 25 hours when the clocks change.
	const ago = Math.round((now.getTime() - date.getTime()) / DAY);
	const label =
		ago === 0 || ago === 1
			? new Intl.RelativeTimeFormat(lang, { numeric: "auto" }).format(
					-ago,
					"day",
				)
			: new Intl.DateTimeFormat(lang, {
					weekday: "long",
					day: "numeric",
					month: "long",
					year:
						date.getFullYear() === now.getFullYear() ? undefined : "numeric",
				}).format(date);
	return label.charAt(0).toLocaleUpperCase(lang) + label.slice(1);
}

const clock = { hour: "2-digit", minute: "2-digit" } as const;
const clocks = {
	tr: new Intl.DateTimeFormat("tr", clock),
	de: new Intl.DateTimeFormat("de", clock),
};
export const timeLabel = (time: number, lang: Lang) =>
	clocks[lang].format(time);
