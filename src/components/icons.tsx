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

export const CopyIcon = icon(
	<>
		<rect x="9" y="9" width="12" height="12" rx="2" />
		<path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
	</>,
);
export const CheckIcon = icon(<path d="m5 13 4 4L19 7" />);
export const PenIcon = icon(<path d="M4 20h4L19 9l-4-4L4 16z" />);
export const ChatIcon = icon(<path d="M4 5h16v11H9l-5 4z" />);
export const GrowIcon = icon(
	<path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7" />,
);
export const ShrinkIcon = icon(
	<path d="M20 10h-6V4M14 10l6-6M4 14h6v6M10 14l-6 6" />,
);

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
