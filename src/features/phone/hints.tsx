import { useMutation } from "convex/react";
import { useEffect, useRef, useState } from "react";
import { BellIcon } from "#/components/icons";
import { say } from "#/components/toaster";
import { Button } from "#/components/ui/button";
import { Sheet } from "#/components/ui/dialog";
import { useCopy } from "#/features/auth/viewer";
import { api } from "../../../convex/_generated/api";
import { isInstalled, phone, remember } from "./device";
import { InstallSheet } from "./install-sheet";
import { ASKED, pushState, turnOn } from "./push";
import { usePushConfig } from "./use-push-config";

const INSTALL_SEEN = "install-seen";
/** Nobody wants a question in the moment the app opens. */
const CALM_MS = 2500;

/** Installing first, then notifications. Each once, and one per visit. */
export function PhoneHints({ calm }: { calm: boolean }) {
	const config = usePushConfig();
	const [hint, setHint] = useState<"install" | "notify">();
	const done = useRef(false);

	useEffect(() => {
		if (!calm || !config || done.current) return;
		const timer = setTimeout(() => {
			if (phone() && !isInstalled() && !remember.has(INSTALL_SEEN)) {
				remember.set(INSTALL_SEEN, true);
				setHint("install");
			} else if (
				config.key &&
				config.started &&
				pushState() === "off" &&
				!remember.has(ASKED)
			) {
				remember.set(ASKED, true);
				setHint("notify");
			} else return;
			done.current = true;
		}, CALM_MS);
		return () => clearTimeout(timer);
	}, [calm, config]);

	const close = () => setHint(undefined);
	if (hint === "install") return <InstallSheet onClose={close} />;
	if (hint === "notify" && config?.key) {
		return <NotifySheet pushKey={config.key} onClose={close} />;
	}
	return null;
}

function NotifySheet({
	pushKey,
	onClose,
}: {
	pushKey: string;
	onClose: () => void;
}) {
	const t = useCopy();
	const save = useMutation(api.push.subscribe);
	return (
		<Sheet title={t.notifyTitle} onClose={onClose}>
			<p>{t.notifyText}</p>
			<Button
				className="w-full"
				onClick={() => {
					turnOn(pushKey, save).catch(() => say(t.notifyFailed));
					onClose();
				}}
			>
				<BellIcon size={20} />
				{t.notifyOn}
			</Button>
			<Button variant="ghost" className="w-full" onClick={onClose}>
				{t.notNow}
			</Button>
		</Sheet>
	);
}
