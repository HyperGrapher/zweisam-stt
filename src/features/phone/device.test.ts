import { expect, test } from "vitest";
import { phoneOf } from "./device";

const SAFARI = "AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari";

test("knows which steps to show", () => {
	const iphone = `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) ${SAFARI}`;
	const mac = `Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) ${SAFARI}`;
	const s7 =
		"Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/138.0.0.0 Mobile Safari/537.36";
	expect(phoneOf(iphone, 5)).toBe("iphone");
	expect(phoneOf(mac, 5)).toBe("iphone"); // an iPad
	expect(phoneOf(mac, 0)).toBeUndefined();
	expect(phoneOf(s7, 5)).toBe("android");
	expect(
		phoneOf("Mozilla/5.0 (X11; Linux x86_64) Chrome/138", 0),
	).toBeUndefined();
});
