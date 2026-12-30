import { expect, test } from "vitest";
import { drag, keepInside, sideOf } from "./crop";

const portrait = { width: 300, height: 600 };
const middle = { x: 0.5, y: 0.5, zoom: 1 };

test("the square stays inside the picture", () => {
	expect(keepInside(portrait, middle)).toEqual(middle);
	expect(keepInside(portrait, { x: 0, y: 0, zoom: 1 })).toEqual({
		x: 0.5,
		y: 0.25,
		zoom: 1,
	});
	expect(keepInside(portrait, { x: 1, y: 1, zoom: 2 })).toEqual({
		x: 0.75,
		y: 0.875,
		zoom: 2,
	});
	expect(keepInside(portrait, { ...middle, zoom: 99 }).zoom).toBe(4);
	expect(sideOf(portrait, 2)).toBe(150);
});

test("the picture follows the finger", () => {
	// Half a square down shows what is half a square further up.
	expect(drag(portrait, middle, 0, 0.5)).toEqual({ x: 0.5, y: 0.25, zoom: 1 });
	expect(drag(portrait, middle, 0.5, 0)).toEqual(middle);
});
