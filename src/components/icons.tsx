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
export const MicIcon = icon(
	<>
		<rect x="9" y="2" width="6" height="12" rx="3" />
		<path d="M5 11a7 7 0 0 0 14 0M12 18v4" />
	</>,
);
export const SendIcon = icon(<path d="M21 3 10 14M21 3l-7 18-4-7-7-4z" />);
export const GoodIcon = icon(
	<path d="M7 11v9H3v-9zM7 11l4-8c2 0 3 1 3 3v4h5a2 2 0 0 1 2 2l-2 6a2 2 0 0 1-2 2H7" />,
);
export const OddIcon = icon(
	<>
		<circle cx="12" cy="12" r="9" />
		<path d="M8 16c2-2 6 1 8-1M9 9h.01M15 9h.01" />
	</>,
);
export const SettingsIcon = icon(
	<>
		<path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
		<circle cx="15" cy="7" r="2" />
		<circle cx="9" cy="17" r="2" />
	</>,
);
export const BellIcon = icon(
	<path d="M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4" />,
);
export const ShareIcon = icon(<path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8" />);
export const HomeIcon = icon(
	<>
		<rect x="4" y="4" width="16" height="16" rx="4" />
		<path d="M12 8v8M8 12h8" />
	</>,
);
export const BackIcon = icon(<path d="m15 5-7 7 7 7" />);
export const NextIcon = icon(<path d="m9 5 7 7-7 7" />);
export const PlusIcon = icon(<path d="M12 5v14M5 12h14" />);
export const WordsIcon = icon(<path d="M4 6h16M4 12h16M4 18h9" />);
export const CheckIcon = icon(<path d="m5 13 4 4L19 7" />);
export const ChecksIcon = icon(<path d="m2 12 5 5L17 7M12 16l1 1L23 7" />);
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
