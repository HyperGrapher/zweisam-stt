import { useNavigate } from "@tanstack/react-router";
import { useMutation } from "convex/react";
import { useEffect } from "react";
import { api } from "../../../convex/_generated/api";
import { canPush, keepPush } from "./push";
import { usePushConfig } from "./use-push-config";

/** Keeps this phone signed up, and opens the conversation from a notification. */
export function PushKeeper() {
	const key = usePushConfig()?.key;
	const save = useMutation(api.push.subscribe);
	const navigate = useNavigate();

	useEffect(() => {
		if (key) keepPush(key, save).catch(() => {}); // again when the app opens
	}, [key, save]);

	useEffect(() => {
		if (!canPush()) return;
		const onMessage = ({ data }: MessageEvent) => {
			if (data === "open-conversation") void navigate({ to: "/" });
		};
		navigator.serviceWorker.addEventListener("message", onMessage);
		return () =>
			navigator.serviceWorker.removeEventListener("message", onMessage);
	}, [navigate]);
	return null;
}
