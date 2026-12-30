/**
 * Two speech bubbles, drawn exactly as in the mockups. `public/icon.svg` has the
 * same shapes in a wider frame, because this one trims their outer edges.
 */
export function Logo({ size = 34 }: { size?: number }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 40 40"
			aria-hidden="true"
			className="block flex-none"
		>
			<path
				d="M15 5a12 12 0 1 0-6 22.4L8 34l7-5a12 12 0 0 0 0-24z"
				fill="#0b6e79"
			/>
			<path
				d="M25 9a12 12 0 1 1 6 22.4L32 38l-7-5a12 12 0 0 1 0-24z"
				fill="#bf3c2c"
				fillOpacity=".88"
			/>
		</svg>
	);
}
