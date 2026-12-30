import { Brand } from "#/components/brand";
import { ChatIcon, SignOutIcon } from "#/components/icons";
import { useSignOut } from "#/features/auth/sign-out";
import { useCopy } from "#/features/auth/viewer";

const ITEM =
	"flex min-h-11.5 cursor-pointer items-center gap-3 rounded-sm px-3 text-left font-semibold transition-colors duration-150";

/** From 1024 px. Names and settings join in M5. */
export function SideMenu() {
	const t = useCopy();
	const { busy, signOut } = useSignOut();
	return (
		<nav className="hidden w-67 flex-none flex-col gap-1.5 border-r bg-card px-3 py-4.5 lg:flex">
			<div className="px-2 pb-4">
				<Brand size={34} />
			</div>
			<span
				aria-current="page"
				className={`${ITEM} cursor-default bg-primary-tint text-primary`}
			>
				<ChatIcon />
				{t.chat}
			</span>
			<button
				type="button"
				aria-disabled={busy}
				onClick={signOut}
				className={`${ITEM} mt-auto hover:bg-muted`}
			>
				<SignOutIcon />
				{t.signOut}
			</button>
		</nav>
	);
}
