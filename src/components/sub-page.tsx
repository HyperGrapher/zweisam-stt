import { useCanGoBack, useNavigate, useRouter } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useCopy } from "#/features/auth/viewer";
import { cn } from "#/lib/utils";
import { BackIcon } from "./icons";
import { Button } from "./ui/button";

/** A page over the conversation, which stays as it is underneath. */
export function SubPage({
	title,
	parent,
	action,
	className,
	children,
}: {
	title: string;
	/** Where "back" leads if the app was opened right here. */
	parent: "/" | "/settings";
	action?: ReactNode;
	className?: string;
	children: ReactNode;
}) {
	const t = useCopy();
	const router = useRouter();
	const navigate = useNavigate();
	const canGoBack = useCanGoBack();
	return (
		<div className="page-in wallpaper absolute inset-0 flex flex-col">
			<header
				className={cn(
					"flex min-h-16 items-center gap-2.5 rounded-b-[22px] bg-card pt-[calc(10px+env(safe-area-inset-top))] pr-2 pb-2.5 pl-1.5 shadow-(--shadow-soft) lg:px-[max(24px,calc(50%-360px))]",
					className,
				)}
			>
				<Button
					variant="ghost"
					size="icon"
					className="text-foreground lg:hidden"
					aria-label={t.back}
					title={t.back}
					onClick={() =>
						canGoBack
							? router.history.back()
							: navigate({ to: parent, replace: true })
					}
				>
					<BackIcon />
				</Button>
				<h1 className="flex-1 text-[18px] leading-[1.2] font-bold">{title}</h1>
				{action}
			</header>
			<main className="flex min-h-0 flex-1 flex-col gap-4.5 overflow-y-auto overscroll-contain p-4 pb-[calc(16px+env(safe-area-inset-bottom))] lg:px-[max(24px,calc(50%-360px))]">
				{children}
			</main>
		</div>
	);
}

/** The bordered list on the settings and names pages. */
export function Rows({ children }: { children: ReactNode }) {
	return (
		<div className="flex-none overflow-hidden rounded-[22px] bg-card shadow-(--shadow-soft) [&>*+*]:border-t">
			{children}
		</div>
	);
}
export const ROW = "flex min-h-14 w-full items-center gap-2.5 px-3.5 py-2";
export const ROW_BUTTON = `${ROW} cursor-pointer text-left transition-colors duration-150 hover:bg-muted focus-visible:-outline-offset-3`;
