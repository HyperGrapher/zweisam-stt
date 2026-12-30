import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fader, HOLD, STAGGER } from "./fade";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function setup(...keys: string[]) {
	const ringed = new Set(keys);
	const { start, stop } = fader(
		() => [...ringed],
		(key) => ringed.delete(key),
	);
	return { ringed, start, stop };
}

test("after a while they fade one after the other, the oldest first", () => {
	const { ringed, start } = setup("old", "new");
	start();
	vi.advanceTimersByTime(HOLD - 1);
	expect([...ringed]).toEqual(["old", "new"]);
	vi.advanceTimersByTime(1);
	expect([...ringed]).toEqual(["new"]);
	vi.advanceTimersByTime(STAGGER);
	expect([...ringed]).toEqual([]);
});

test("one that arrives a little later fades a little later", () => {
	const { ringed, start } = setup("first");
	start();
	vi.advanceTimersByTime(2000);
	ringed.add("late");
	start();
	vi.advanceTimersByTime(HOLD - 2000);
	expect([...ringed]).toEqual(["late"]);
	vi.advanceTimersByTime(1999);
	expect([...ringed]).toEqual(["late"]);
	vi.advanceTimersByTime(1);
	expect([...ringed]).toEqual([]);
});

test("leaving the app starts the time again", () => {
	const { ringed, start, stop } = setup("one");
	start();
	vi.advanceTimersByTime(HOLD - 1);
	stop();
	vi.advanceTimersByTime(HOLD);
	start();
	vi.advanceTimersByTime(HOLD - 1);
	expect([...ringed]).toEqual(["one"]);
	vi.advanceTimersByTime(1);
	expect([...ringed]).toEqual([]);
});
