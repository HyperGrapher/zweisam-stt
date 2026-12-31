import { expect, test } from "vitest";
import {
	type DockAction,
	hasWords,
	insert,
	isLong,
	reducer,
	startState,
} from "./reducer";

const after = (...actions: DockAction[]) =>
	actions.reduce(reducer, startState(""));

const typed: DockAction[] = [
	{ type: "open" },
	{ type: "edit", text: "Merhaba" },
];
const asked: DockAction[] = [
	...typed,
	{ type: "request", engine: "gemma", id: "1" },
];
const answer = (
	id: string,
	engine: "gemma" | "deepl",
	text: string = engine,
): DockAction => ({ type: "answer", id, asked: engine, engine, text });
const shown: DockAction[] = [...asked, answer("1", "gemma")];

test("idle: open and fold keep the text, discard clears it", () => {
	expect(after(...typed)).toMatchObject({ mode: "typing", text: "Merhaba" });
	expect(after(...typed, { type: "fold" })).toMatchObject({
		mode: "idle",
		text: "Merhaba",
	});
	expect(after(...typed, { type: "discard" })).toMatchObject({
		mode: "idle",
		text: "",
	});
});

test("a discarded text comes back, but never over a new one", () => {
	const restore: DockAction = { type: "restore", text: "Merhaba" };
	expect(after({ type: "discard" }, restore)).toMatchObject({
		mode: "typing",
		text: "Merhaba",
	});
	expect(after({ type: "edit", text: "Yeni" }, restore).text).toBe("Yeni");
});

test("a draft opens the box again", () => {
	expect(startState("Mer")).toMatchObject({ mode: "typing", text: "Mer" });
	expect(startState("").mode).toBe("idle");
});

test("the editor is the same state, only larger", () => {
	const large = after(...typed, { type: "full", full: true });
	expect(large).toMatchObject({ mode: "typing", full: true, text: "Merhaba" });
	expect(reducer(large, { type: "full", full: false })).toEqual(
		after(...typed),
	);
	expect(
		reducer(large, { type: "request", engine: "gemma", id: "1" }).full,
	).toBe(false);
	expect(after(...shown, { type: "full", full: true }).full).toBe(false);
});

test("translating: an answer shows the preview", () => {
	expect(after(...asked).mode).toBe("translating");
	expect(after(...shown)).toMatchObject({
		mode: "preview",
		engine: "gemma",
		results: { gemma: "gemma" },
	});
});

test("translating: a failure is an error, and the text stays", () => {
	const failed = after(...asked, { type: "fail", id: "1", asked: "gemma" });
	expect(failed).toMatchObject({ mode: "error", text: "Merhaba" });
	expect(
		reducer(failed, { type: "request", engine: "deepl", id: "2" }),
	).toMatchObject({ mode: "translating", engine: "deepl" });
	expect(reducer(failed, { type: "write" }).mode).toBe("typing");
});

test("an answer to an older text or an older request is ignored", () => {
	const edited = after(
		...asked,
		{ type: "write" },
		{ type: "edit", text: "Selam" },
	);
	expect(reducer(edited, answer("1", "gemma"))).toBe(edited);
	const again = after(...asked, {
		type: "request",
		engine: "gemma",
		id: "2",
	});
	expect(reducer(again, answer("1", "gemma"))).toBe(again);
	expect(reducer(again, { type: "fail", id: "1", asked: "gemma" })).toBe(again);
});

test("a used-up engine hands over, and the screen can say so", () => {
	expect(
		after(...asked, {
			type: "answer",
			id: "1",
			asked: "gemma",
			engine: "deepl",
			text: "Hallo",
			switchedFrom: "gemma",
		}),
	).toMatchObject({
		mode: "preview",
		engine: "deepl",
		usedUp: "gemma",
		results: { deepl: "Hallo" },
	});
});

test("switching back needs no new request", () => {
	const both = after(
		...shown,
		{ type: "request", engine: "deepl", id: "2" },
		answer("2", "deepl"),
	);
	expect(both.engine).toBe("deepl");
	expect(reducer(both, { type: "show", engine: "gemma" })).toMatchObject({
		mode: "preview",
		engine: "gemma",
		results: { gemma: "gemma", deepl: "deepl" },
	});
	const one = after(...shown);
	expect(reducer(one, { type: "show", engine: "deepl" })).toBe(one);
});

test("editing clears the results, looking at the text doesn't", () => {
	const writing = after(...shown, { type: "write" });
	expect(writing).toMatchObject({ mode: "typing", full: false });
	expect(reducer(writing, { type: "edit", text: "Merhaba" })).toBe(writing);
	expect(reducer(writing, { type: "edit", text: "Selam" }).results).toEqual({});
});

test("a long text opens in the editor again", () => {
	const text = "uzun ".repeat(60);
	expect(isLong(text)).toBe(true);
	expect(after({ type: "edit", text }, { type: "write" }).full).toBe(true);
});

test("say it differently: a new wording replaces the old one", () => {
	const again = after(...shown, { type: "request", engine: "gemma", id: "2" });
	expect(reducer(again, answer("2", "gemma", "Na du")).results.gemma).toBe(
		"Na du",
	);
	expect(
		reducer(again, { type: "fail", id: "2", asked: "gemma" }),
	).toMatchObject({
		mode: "preview",
		keptOld: true,
		results: { gemma: "gemma" },
	});
});

const comparing = after(...typed, {
	type: "compare",
	requests: { gemma: "1", deepl: "2" },
});

test("compare: each one shows when it arrives, and one is taken", () => {
	const first = reducer(comparing, answer("2", "deepl"));
	expect(first).toMatchObject({ mode: "compare", results: { deepl: "deepl" } });
	expect(first.waiting.gemma).toBe("1");
	const both = reducer(first, answer("1", "gemma"));
	expect(reducer(both, { type: "show", engine: "deepl" })).toMatchObject({
		mode: "preview",
		engine: "deepl",
	});
});

test("compare: one failure shows the other, two are an error", () => {
	const one = reducer(comparing, { type: "fail", id: "1", asked: "gemma" });
	expect(one.mode).toBe("compare");
	expect(reducer(one, answer("2", "deepl")).mode).toBe("compare");
	expect(reducer(one, { type: "fail", id: "2", asked: "deepl" }).mode).toBe(
		"error",
	);
});

test("compare: a used-up engine doesn't replace the other's answer", () => {
	const own = reducer(comparing, answer("2", "deepl"));
	const handed = reducer(own, {
		type: "answer",
		id: "1",
		asked: "gemma",
		engine: "deepl",
		text: "second DeepL",
		switchedFrom: "gemma",
	});
	expect(handed).toMatchObject({
		results: { deepl: "deepl" },
		usedUp: "gemma",
	});
});

test("check back", () => {
	const loading = after(...shown, { type: "check", engine: "gemma", id: "c" });
	expect(loading.checks.gemma?.state).toBe("loading");
	const checked = (id: string, text: string | null): DockAction => ({
		type: "checked",
		engine: "gemma",
		id,
		text,
	});
	expect(reducer(loading, checked("old", "x"))).toBe(loading);
	expect(reducer(loading, checked("c", "Selam")).checks.gemma).toEqual({
		state: "done",
		text: "Selam",
	});
	expect(reducer(loading, checked("c", null)).checks.gemma).toEqual({
		state: "failed",
	});
	// a new wording needs a new check
	const renewed = [
		{ type: "request", engine: "gemma", id: "2" } as const,
		answer("2", "gemma", "Na du"),
	].reduce(reducer, loading);
	expect(renewed.checks.gemma).toBeUndefined();
});

test("the saved engine only counts before there is a translation", () => {
	const prefer: DockAction = { type: "prefer", engine: "deepl" };
	expect(after(prefer).engine).toBe("deepl");
	expect(after(...shown, prefer).engine).toBe("gemma");
	expect(after(prefer, { type: "discard" }).engine).toBe("deepl");
});

test("speech opens the text to be checked, never the translation", () => {
	expect(after({ type: "heard", text: "Merhaba canım" })).toMatchObject({
		mode: "typing",
		text: "Merhaba canım",
		voice: true,
		full: false,
	});
	const long = "Merhaba canım. ".repeat(20);
	expect(after({ type: "heard", text: long }).full).toBe(true);
});

test("speech replaces the text or joins it, and makes translations old", () => {
	expect(after(...shown, { type: "heard", text: "Yeni" })).toMatchObject({
		text: "Yeni",
		results: {},
	});
	const at = { start: 7, end: 7 };
	expect(after(...typed, { type: "heard", text: "canım", at }).text).toBe(
		"Merhaba canım",
	);
});

test("spoken text gets its spaces, and the cursor goes behind it", () => {
	const spoken = (text: string, start: number, end = start) =>
		insert(text, "canım", { start, end });
	expect(spoken("Merhaba nasılsın?", 8)).toEqual({
		text: "Merhaba canım nasılsın?",
		cursor: 13,
	});
	expect(spoken("Merhaba, iyi misin?", 7).text).toBe(
		"Merhaba canım, iyi misin?",
	);
	expect(spoken("Merhaba Susi!", 8, 12).text).toBe("Merhaba canım!");
	expect(spoken("Merhaba\n", 8).text).toBe("Merhaba\ncanım");
});

test("a text counts as spoken until the box is empty", () => {
	const heard: DockAction = { type: "heard", text: "Merhaba" };
	expect(after(heard, { type: "edit", text: "Merhaba!" }).voice).toBe(true);
	expect(after(heard, { type: "edit", text: "" }).voice).toBe(false);
	expect(after(heard, { type: "discard" }).voice).toBe(false);
	expect(startState("Merhaba", true).voice).toBe(true);
});

test("the saved translator is back for every new text", () => {
	const deepl = reducer(startState(""), { type: "prefer", engine: "deepl" });
	// Gemma was asked for one message.
	const once = reducer(reducer(deepl, { type: "edit", text: "Merhaba" }), {
		type: "request",
		engine: "gemma",
		id: "1",
	});
	expect(once.engine).toBe("gemma");
	expect(reducer(once, { type: "discard" }).engine).toBe("deepl");
	const edited = reducer(once, { type: "edit", text: "Merhaba canım" });
	expect(edited.engine).toBe("deepl");
	expect(reducer(once, { type: "heard", text: "Selam" }).engine).toBe("deepl");
});

test("emoji, numbers and marks need no translation", () => {
	expect(["❤️", "😘😘", "👍 !", "18:30", "1️⃣"].map(hasWords)).not.toContain(true);
	expect(["ok ❤️", "Tamam", "çok", "Ja."].map(hasWords)).not.toContain(false);
});
