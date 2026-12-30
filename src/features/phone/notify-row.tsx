import { useMutation } from "convex/react";
import { useEffect, useState } from "react";
import { ROW } from "#/components/sub-page";
import { say } from "#/components/toaster";
import { Switch } from "#/components/ui/switch";
import { useCopy } from "#/features/auth/viewer";
import { api } from "../../../convex/_generated/api";
import { phone } from "./device";
import { InstallSheet } from "./install-sheet";
import { type PushState, pushState, turnOff, turnOn } from "./push";
import { usePushConfig } from "./use-push-config";

export function useNotify() {
	const t = useCopy();
	const key = usePushConfig()?.key;
	const save = useMutation(api.push.subscribe);
	const remove = useMutation(api.push.unsubscribe);
	const [state, setState] = useState<PushState>(pushState);
	/** Where the switch is while the phone still works on it. */
	const [wanted, setWanted] = useState<boolean>();
	const [help, setHelp] = useState(false);

	// Somebody may come back from the phone's own settings.
	useEffect(() => {
		const look = () => setState(pushState());
		document.addEventListener("visibilitychange", look);
		return () => document.removeEventListener("visibilitychange", look);
	}, []);

	async function change(on: boolean) {
		if (!key || wanted !== undefined || state === "blocked") return;
		// An iPhone has notifications only in the installed app.
		if (state === "missing") return setHelp(true);
		setWanted(on);
		try {
			await (on ? turnOn(key, save) : turnOff(remove));
		} catch {
			if (on) say(t.notifyFailed);
		}
		setState(pushState());
		setWanted(undefined);
	}

	return {
		state,
		on: wanted ?? state === "on",
		visible: key !== null && (state !== "missing" || phone() === "iphone"),
		change,
		help,
		closeHelp: () => setHelp(false),
	};
}

export function NotifyRow({
	notify,
}: {
	notify: ReturnType<typeof useNotify>;
}) {
	const t = useCopy();
	if (!notify.visible) return null;
	return (
		<label htmlFor="notify" className={`${ROW} cursor-pointer`}>
			<b className="flex-1 font-semibold">{t.notify}</b>
			<Switch
				id="notify"
				className="mr-2"
				checked={notify.on}
				aria-disabled={notify.state === "blocked"}
				onCheckedChange={notify.change}
			/>
			{notify.help && <InstallSheet onClose={notify.closeHelp} />}
		</label>
	);
}
