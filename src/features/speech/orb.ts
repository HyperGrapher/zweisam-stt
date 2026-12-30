import fragment from "./voice.frag?raw";

const VERTEX =
	"attribute vec2 a_at; void main() { gl_Position = vec4(a_at, 0.0, 1.0); }";

/**
 * Moves `now` towards `target`, `rate` times a second, however long a frame
 * took.
 */
export const follow = (
	now: number,
	target: number,
	seconds: number,
	rate: number,
) => now + (target - now) * (1 - Math.exp(-seconds * rate));

/**
 * Draws the voice on the canvas until `stop` is called. Undefined if this phone
 * can't, then something else has to show that it listens.
 */
export function startOrb(canvas: HTMLCanvasElement) {
	const gl = canvas.getContext("webgl", { antialias: false });
	if (!gl) return;
	const program = gl.createProgram();
	for (const [type, source] of [
		[gl.VERTEX_SHADER, VERTEX],
		[gl.FRAGMENT_SHADER, fragment],
	] as const) {
		const shader = gl.createShader(type);
		if (!shader) return;
		gl.shaderSource(shader, source);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
	// biome-ignore lint/correctness/useHookAtTopLevel: WebGL, not a React hook
	gl.useProgram(program);
	// One triangle that covers the whole canvas.
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(
		gl.ARRAY_BUFFER,
		new Float32Array([-1, -1, 3, -1, -1, 3]),
		gl.STATIC_DRAW,
	);
	const corner = gl.getAttribLocation(program, "a_at");
	gl.enableVertexAttribArray(corner);
	gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);
	const at = (name: string) => gl.getUniformLocation(program, name);
	const size = at("u_size");
	const time = at("u_time");
	const loudness = at("u_level");
	const energy = at("u_energy");

	// My colour and the other one's, as the page has them.
	const style = getComputedStyle(canvas);
	const rgb = (color: string) =>
		(color.match(/\d+(\.\d+)?/g) ?? []).slice(0, 3).map((n) => Number(n) / 255);
	gl.uniform3fv(at("u_own"), rgb(style.color));
	gl.uniform3fv(at("u_other"), rgb(style.borderTopColor));

	let target = 0;
	let level = 0;
	let slow = 0;
	let before = performance.now();
	const from = before;
	let frame = 0;
	const draw = (now: number) => {
		const seconds = Math.min(0.1, Math.max(0, now - before) / 1000);
		before = now;
		// Up at once, down gently.
		level = follow(level, target, seconds, target > level ? 22 : 6);
		slow = follow(slow, target, seconds, 3);
		// Half the screen's pixels are plenty for something this soft.
		const scale = Math.min(window.devicePixelRatio, 3) / 2;
		const width = Math.round(canvas.clientWidth * scale);
		const height = Math.round(canvas.clientHeight * scale);
		if (canvas.width !== width || canvas.height !== height) {
			canvas.width = width;
			canvas.height = height;
			gl.viewport(0, 0, width, height);
		}
		gl.uniform2f(size, width, height);
		gl.uniform1f(time, (now - from) / 1000);
		gl.uniform1f(loudness, level);
		gl.uniform1f(energy, slow);
		gl.drawArrays(gl.TRIANGLES, 0, 3);
		frame = requestAnimationFrame(draw);
	};
	frame = requestAnimationFrame(draw);

	return {
		/** From 0 to 1. */
		hear: (next: number) => {
			target = next;
		},
		stop: () => {
			cancelAnimationFrame(frame);
			gl.deleteProgram(program);
		},
	};
}
