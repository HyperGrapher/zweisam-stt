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
