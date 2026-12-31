import { useConvexAuth, useQuery } from "convex/react";
import { createContext, type ReactNode, useContext, useState } from "react";
import { cn } from "#/lib/utils";
import { api } from "../../../convex/_generated/api";
import type { Person } from "../../../convex/lib/person";

const NONE: Readonly<Record<Person, string | null>> = {
	burak: null,
	susi: null,
};
const Context = createContext(NONE);

/** Asks once for both pictures, not once per message. */
export function AvatarProvider({ children }: { children: ReactNode }) {
	const { isAuthenticated } = useConvexAuth();
	const urls = useQuery(api.avatars.get, isAuthenticated ? {} : "skip");
	return <Context value={urls ?? NONE}>{children}</Context>;
}

export const useAvatars = () => useContext(Context);

const COLOUR = {
	burak: "from-(--turquoise-from) to-(--turquoise-to)",
	susi: "from-(--indigo-from) to-(--indigo-to)",
};

/** The picture, or the first letter until there is one. */
export function Avatar({
	person,
	size,
	className,
}: {
	person: Person;
	size: number;
	className?: string;
}) {
	const url = useAvatars()[person];
	return (
		<span
			aria-hidden="true"
			data-avatar={person}
			style={{ width: size, height: size, fontSize: size * 0.45 }}
			className={cn(
				"grid flex-none place-items-center overflow-hidden rounded-full bg-linear-150 leading-none font-bold text-(--mine-ink) select-none *:col-start-1 *:row-start-1",
				COLOUR[person],
				className,
			)}
		>
			<span>{person === "burak" ? "B" : "S"}</span>
			{url && <Picture key={url} url={url} />}
		</span>
	);
}

function Picture({ url }: { url: string }) {
	const [state, setState] = useState<"loading" | "there" | "failed">("loading");
	if (state === "failed") return null;
	return (
		<img
			src={url}
			alt=""
			// The picture is on Convex, and our pages only show what allows it.
			crossOrigin="anonymous"
			draggable={false}
			onLoad={() => setState("there")}
			onError={() => setState("failed")}
			className={cn(
				"size-full object-cover transition-opacity duration-200",
				state === "loading" && "opacity-0",
			)}
		/>
	);
}
