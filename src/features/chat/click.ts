import { useEffect, useRef } from "react";
import type { Person } from "../../../convex/lib/person";

let audio: AudioContext | undefined;

/**
 * Browsers only let a page make sound after it was touched, and iPhones take
 * that away again while the app is in the background. So on every touch.
 */
function wake() {
	audio ??= new AudioContext();
	if (audio.state !== "running") void audio.resume().catch(() => {});
}

/** A short click: two quickly fading tones, the same as in the Android app. */
function click() {
	if (audio?.state !== "running") return;
	const now = audio.currentTime;
	for (const [pitch, loud, fade] of [
		[1320, 0.55, 0.09],
		[2640, 0.3, 0.04],
	]) {
		const tone = audio.createOscillator();
		const volume = audio.createGain();
		tone.frequency.value = pitch;
		volume.gain.setValueAtTime(0, now);
		volume.gain.linearRampToValueAtTime(loud, now + 0.002);
		volume.gain.exponentialRampToValueAtTime(0.001, now + fade);
		tone.connect(volume).connect(audio.destination);
		tone.start(now);
		tone.stop(now + fade);
	}
}

/**
 * Clicks when a message from the other one arrives while the app is on screen.
 * What is there when the conversation opens doesn't count. A closed app has
 * its notifications.
 */
export function useClick(
	messages: readonly { author: Person; _creationTime: number }[],
	loading: boolean,
	me: Person,
) {
	const newest = useRef<number>(undefined);

	useEffect(() => {
		const events = ["pointerdown", "keydown"] as const;
		for (const event of events) addEventListener(event, wake, true);
		return () => {
			for (const event of events) removeEventListener(event, wake, true);
		};
	}, []);

	// Newest first, as the server sends them.
	useEffect(() => {
		if (loading) return;
		const before = newest.current;
		newest.current = Math.max(before ?? 0, messages[0]?._creationTime ?? 0);
		if (before === undefined || document.visibilityState !== "visible") return;
		if (
			messages.some(
				(message) => message.author !== me && message._creationTime > before,
			)
		) {
			click();
		}
	}, [messages, loading, me]);
}
