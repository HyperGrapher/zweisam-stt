/**
 * What an iPhone shows while the installed app starts. It wants one picture per
 * screen size, so here are all iPhones from the SE on, by width, height and
 * pixel ratio. `public/splash` has a dark and a light one for each: the logo of
 * the loading screen, at its size and place.
 */
const IPHONES = [
	[375, 667, 2],
	[414, 736, 3],
	[375, 812, 3],
	[414, 896, 2],
	[414, 896, 3],
	[390, 844, 3],
	[428, 926, 3],
	[393, 852, 3],
	[430, 932, 3],
	[402, 874, 3],
	[440, 956, 3],
	[420, 912, 3],
] as const;

export const splashLinks = IPHONES.flatMap(([width, height, ratio]) =>
	(["dark", "light"] as const).map((scheme) => ({
		rel: "apple-touch-startup-image",
		href: `/splash/${width * ratio}x${height * ratio}-${scheme}.png`,
		media: `(device-width: ${width}px) and (device-height: ${height}px) and (-webkit-device-pixel-ratio: ${ratio}) and (orientation: portrait) and (prefers-color-scheme: ${scheme})`,
	})),
);
