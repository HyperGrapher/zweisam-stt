import { HomeIcon, SettingsIcon, ShareIcon } from "#/components/icons";
import { Logo } from "#/components/logo";
import { Button } from "#/components/ui/button";
import { Sheet } from "#/components/ui/dialog";
import { useCopy } from "#/features/auth/viewer";
import { phone, useInstall } from "./device";

export function InstallSheet({ onClose }: { onClose: () => void }) {
	const t = useCopy();
	const install = useInstall();
	const which = phone() ?? "android";
	const First = which === "iphone" ? ShareIcon : SettingsIcon;
	const icons = [
		<First key="menu" size={20} />,
		<HomeIcon key="home" size={20} />,
		<Logo key="logo" size={20} />,
	];
	return (
		<Sheet title={t.installTitle} onClose={onClose}>
			<ol className="grid gap-3">
				{t.installSteps[which].map((step, i) => (
					<li key={step} className="flex items-center gap-3">
						<span className="grid size-9 flex-none place-items-center rounded-[10px] bg-primary-tint text-primary">
							{icons[i]}
						</span>
						{step}
					</li>
				))}
			</ol>
			<div className="flex items-center gap-2.5">
				<Button variant="outline" className="flex-1" onClick={onClose}>
					{t.notNow}
				</Button>
				{install && (
					<Button
						className="flex-1"
						onClick={() => {
							install();
							onClose();
						}}
					>
						{t.install}
					</Button>
				)}
			</div>
		</Sheet>
	);
}
