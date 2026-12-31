import { Link } from "@tanstack/react-router";
import { Brand } from "#/components/brand";
import {
	ChatIcon,
	SettingsIcon,
	SignOutIcon,
	WordsIcon,
} from "#/components/icons";
import { useSignOut } from "#/features/auth/sign-out";
import { useCopy } from "#/features/auth/viewer";

const ITEM =
	"flex min-h-11.5 cursor-pointer items-center gap-3 rounded-full px-4 text-left font-semibold transition-colors duration-150 not-aria-[current=page]:hover:bg-muted aria-[current=page]:bg-primary-tint aria-[current=page]:text-primary";

/** From 1024 px. */
export function SideMenu() {
	const t = useCopy();
	const { busy, signOut } = useSignOut();
	return (
		<nav className="relative z-[1] hidden w-67 flex-none flex-col gap-1.5 bg-card px-3 py-4.5 shadow-(--shadow-float) lg:flex">
			<div className="px-2 pb-4">
				<Brand size={34} />
			</div>
			<Link to="/" activeOptions={{ exact: true }} className={ITEM}>
				<ChatIcon />
				{t.chat}
			</Link>
			<Link to="/names" className={ITEM}>
				<WordsIcon />
				{t.names}
			</Link>
			<Link to="/settings" className={ITEM}>
				<SettingsIcon />
				{t.settings}
			</Link>
			<button
				type="button"
				aria-disabled={busy}
				onClick={signOut}
				className={`${ITEM} mt-auto`}
			>
				<SignOutIcon />
				{t.signOut}
			</button>
		</nav>
	);
}
