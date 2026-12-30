import { expect, test } from "vitest";
import { follow } from "./orb";

test("follows the voice at the same speed at any frame rate", () => {
	const once = follow(0, 1, 0.1, 10);
	const twice = follow(follow(0, 1, 0.05, 10), 1, 0.05, 10);
	expect(twice).toBeCloseTo(once);
	expect(once).toBeGreaterThan(0.6);
	expect(once).toBeLessThan(1);
});
