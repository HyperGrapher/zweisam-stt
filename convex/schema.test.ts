/// <reference types="vite/client" />
import { convexTest } from "convex-test";
import { expect, test } from "vitest";
import schema from "./schema";

const modules = import.meta.glob("./**/*.ts");

test("the backend starts without the starter's sample tables", async () => {
	expect(Object.keys(schema.tables)).toEqual([]);

	const t = convexTest(schema, modules);
	const now = await t.run(async () => Date.now());
	expect(now).toBeGreaterThan(0);
});
