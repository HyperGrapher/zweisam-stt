import { Link } from "@tanstack/react-router";
import { SettingsIcon } from "#/components/icons";
import { Logo } from "#/components/logo";
import { Button } from "#/components/ui/button";
import { useCopy } from "#/features/auth/viewer";

/** Up to 1024 px. */
export function ChatHeader() {
	const t = useCopy();
	return (
		<header className="fade-down flex min-h-16 items-center gap-2.5 border-b bg-card pt-[calc(10px+env(safe-area-inset-top))] pr-2 pb-2.5 pl-4 lg:hidden">
			<Logo size={32} className="[view-transition-name:logo]" />
			<h1 className="flex-1 text-[18px] leading-[1.2] font-bold">
				{t.partner}
				<small className="block text-[13.5px] font-medium text-muted-foreground">
					{t.reading}
				</small>
			</h1>
			<Button asChild variant="ghost" size="icon" className="text-foreground">
				<Link to="/settings" aria-label={t.settings} title={t.settings}>
					<SettingsIcon />
				</Link>
			</Button>
		</header>
	);
}
