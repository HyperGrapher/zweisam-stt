import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { splashLinks } from "./splash";

/** An iPhone ignores a picture of any other size. */
test("every splash picture is there, at the size in its name", () => {
	for (const { href } of splashLinks) {
		const png = readFileSync(`public${href}`);
		const size = `${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`;
		expect(href).toContain(`/${size}-`);
	}
});
