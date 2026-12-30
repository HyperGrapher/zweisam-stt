import { expect, test, vi } from "vitest";
import { createOutbox, type Unsent } from "./outbox";

const message = (clientId: string): Unsent => ({
	clientId,
	at: 1,
	original: "Merhaba",
	translated: "Hallo",
	engine: "gemma",
	input: "typed",
});

function memory(broken = false) {
	const data = new Map<string, string>();
	return {
		getItem: (key: string) => data.get(key) ?? null,
		setItem: (key: string, value: string) => {
			if (broken) throw new Error("full");
			data.set(key, value);
		},
		removeItem: (key: string) => {
			data.delete(key);
		},
	};
}
const ids = (box: ReturnType<typeof createOutbox>) =>
	box.get().map(({ clientId }) => clientId);

test("keeps the order and survives a closed app", () => {
	const store = memory();
	const box = createOutbox("k", store);
	box.add(message("1"));
	box.add(message("2"));
	expect(ids(createOutbox("k", store))).toEqual(["1", "2"]);
	box.remove("1");
	expect(ids(createOutbox("k", store))).toEqual(["2"]);
	box.remove("2");
	expect(store.getItem("k")).toBeNull();
});

test("two tabs don't overwrite each other", () => {
	const store = memory();
	const [one, two] = [createOutbox("k", store), createOutbox("k", store)];
	one.add(message("1"));
	two.add(message("2"));
	expect(ids(two)).toEqual(["1", "2"]);
	const heard = vi.fn();
	one.subscribe(heard);
	one.refresh();
	expect(heard).toHaveBeenCalledOnce();
	expect(ids(one)).toEqual(["1", "2"]);
});

test("the list is the same object until it changes", () => {
	const box = createOutbox("k", memory());
	const before = box.get();
	box.refresh();
	expect(box.get()).toBe(before);
});

test("a full or broken storage loses nothing while the app is open", () => {
	const full = createOutbox("k", memory(true));
	full.add(message("1"));
	full.add(message("2"));
	expect(ids(full)).toEqual(["1", "2"]);
	const store = memory();
	store.setItem("k", "{not json");
	expect(createOutbox("k", store).get()).toEqual([]);
});
