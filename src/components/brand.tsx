import { copy } from "#/lib/copy";
import { Logo } from "./logo";

export function Brand({ logoSize = 40 }: { logoSize?: number }) {
	return (
		<div className="flex items-center gap-2.5 text-[21px] font-bold">
			<Logo size={logoSize} />
			{copy.de.appName}
		</div>
	);
}
