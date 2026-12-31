import { Link } from "@tanstack/react-router";
import { SettingsIcon } from "#/components/icons";
import { Button } from "#/components/ui/button";
import { useCopy, useViewer } from "#/features/auth/viewer";
import { Avatar } from "#/features/profile/avatar";

/** Up to 1024 px. */
export function ChatHeader() {
	const t = useCopy();
	const partner = useViewer().person === "susi" ? "burak" : "susi";
	return (
		<header className="fade-down relative z-[1] flex min-h-16 items-center gap-3 rounded-b-[22px] bg-card pt-[calc(10px+env(safe-area-inset-top))] pr-3 pb-2.5 pl-3.5 shadow-(--shadow-soft) lg:hidden">
			<Avatar
				person={partner}
				size={42}
				className="ring-2 ring-(--partner) ring-offset-2 ring-offset-card"
			/>
			<h1 className="flex-1 text-[18px] leading-[1.2] font-bold">
				{t.partner}
				<small className="block text-[13.5px] font-medium text-muted-foreground">
					{t.reading}
				</small>
			</h1>
			<Button
				asChild
				variant="ghost"
				size="icon"
				className="rounded-full bg-muted text-foreground"
			>
				<Link to="/settings" aria-label={t.settings} title={t.settings}>
					<SettingsIcon />
				</Link>
			</Button>
		</header>
	);
}
