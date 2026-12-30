import { copy } from "#/lib/copy";
import { Logo } from "./logo";

export function Brand({ motion }: { motion?: "meet" | "talk" }) {
	return (
		<div className="flex items-center gap-2.5 text-[21px] font-bold">
			<Logo size={40} motion={motion} className="[view-transition-name:logo]" />
			{copy.de.appName}
		</div>
	);
}
