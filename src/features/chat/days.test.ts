import { expect, test } from "vitest";
import { dayLabel, dayOf, timeLabel } from "./days";

const day = (year: number, month: number, date: number) =>
	dayOf(new Date(year, month - 1, date, 23, 59).getTime());

test("day labels in both languages", () => {
	const today = day(2026, 12, 30);
	expect(dayLabel(today, today, "tr")).toBe("Bugün");
	expect(dayLabel(today, today, "de")).toBe("Heute");
	expect(dayLabel(day(2026, 12, 29), today, "tr")).toBe("Dün");
	expect(dayLabel(day(2026, 12, 29), today, "de")).toBe("Gestern");
	expect(dayLabel(day(2026, 12, 28), today, "de")).toBe("Montag, 28. Dezember");
	expect(dayLabel(day(2026, 12, 28), today, "tr")).toBe("28 Aralık Pazartesi");
	expect(dayLabel(day(2025, 12, 31), today, "de")).toBe(
		"Mittwoch, 31. Dezember 2025",
	);
});

test("yesterday across a clock change", () => {
	expect(dayLabel(day(2026, 3, 29), day(2026, 3, 30), "de")).toBe("Gestern");
	expect(dayLabel(day(2026, 10, 25), day(2026, 10, 26), "de")).toBe("Gestern");
});

test("times have 24 hours", () => {
	const time = new Date(2026, 0, 1, 20, 5).getTime();
	expect(timeLabel(time, "tr")).toBe("20:05");
	expect(timeLabel(time, "de")).toBe("20:05");
});
