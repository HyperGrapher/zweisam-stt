import { cn } from "#/lib/utils";

/**
 * Two speech bubbles, Burak's and Susi's. `public/icon.svg` has the same shapes.
 * `size` is the height, and the frame leaves room for the whole drawing.
 *
 * - `meet`: the bubbles come in from both sides, once
 * - `talk`: they take turns, while something is loading
 */
export function Logo({
	size = 34,
	motion,
	className,
}: {
	size?: number;
	motion?: "meet" | "talk";
	className?: string;
}) {
	return (
		<svg
			width={(size * 46) / 38}
			height={size}
			viewBox="2 2 46 38"
			strokeWidth="2"
			strokeLinejoin="round"
			aria-hidden="true"
			data-motion={motion}
			className={cn("logo block flex-none overflow-visible", className)}
		>
			<path
				d="M10.8 28.3A13 13 0 1 1 19 29.9L10 35z"
				fill="#0b6e79"
				stroke="#0b6e79"
			/>
			<path
				d="M39.2 31.3A13 13 0 1 0 31 32.9L40 38z"
				fill="#bf3c2c"
				stroke="#bf3c2c"
				opacity=".88"
			/>
		</svg>
	);
}
