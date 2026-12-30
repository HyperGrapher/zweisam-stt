/** Which square of a picture is shown. `x` and `y` are its middle, 0 to 1. */
export interface Crop {
	x: number;
	y: number;
	/** 1 shows as much as fits. */
	zoom: number;
}
export const MAX_ZOOM = 4;

interface Size {
	width: number;
	height: number;
}

const between = (low: number, value: number, high: number) =>
	Math.min(high, Math.max(low, value));

export const sideOf = ({ width, height }: Size, zoom: number) =>
	Math.min(width, height) / zoom;

/** Never shows anything beside the picture. */
export function keepInside(size: Size, crop: Crop): Crop {
	const zoom = between(1, crop.zoom, MAX_ZOOM);
	const half = sideOf(size, zoom) / 2;
	const edgeX = half / size.width;
	const edgeY = half / size.height;
	return {
		zoom,
		x: between(edgeX, crop.x, 1 - edgeX),
		y: between(edgeY, crop.y, 1 - edgeY),
	};
}

/** `x` and `y` are how far the finger went, as a part of the square's side. */
export function drag(size: Size, crop: Crop, x: number, y: number): Crop {
	const side = sideOf(size, crop.zoom);
	return keepInside(size, {
		...crop,
		x: crop.x - (x * side) / size.width,
		y: crop.y - (y * side) / size.height,
	});
}
