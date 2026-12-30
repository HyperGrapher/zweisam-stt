import type { ReactNode } from "react";

// The icons of the mockups, see docs/mockups/src/screens.mjs.
const icon = (drawing: ReactNode) =>
	function Icon({ size = 22 }: { size?: number }) {
		return (
			<svg
				width={size}
				height={size}
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				strokeWidth="2"
				strokeLinecap="round"
				strokeLinejoin="round"
				aria-hidden="true"
			>
				{drawing}
			</svg>
		);
	};

export const SignOutIcon = icon(<path d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />);

/** An eye. While `crossed`, a line is drawn through it. */
export function EyeIcon({
	size = 22,
	crossed,
}: {
	size?: number;
	crossed: boolean;
}) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
		>
			<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
			<circle cx="12" cy="12" r="3" />
			<path
				d="M4 4l16 16"
				pathLength={1}
				strokeDasharray="1 2"
				className={`transition-[stroke-dashoffset,opacity] duration-200 ease-out ${
					crossed ? "opacity-100" : "opacity-0 [stroke-dashoffset:1]"
				}`}
			/>
		</svg>
	);
}
