#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 u_size;
uniform float u_time;
// The loudness of this moment, and a slower one for the size. Both 0 to 1.
uniform float u_level;
uniform float u_energy;
uniform vec3 u_own;
uniform vec3 u_other;

float hash(vec2 p) {
	vec3 q = fract(vec3(p.xyx) * 0.1031);
	q += dot(q, q.yzx + 33.33);
	return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(
		mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
		mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
		f.y);
}

void main() {
	// y from -1 to 1, x as wide as the canvas is.
	vec2 p = (gl_FragCoord.xy * 2.0 - u_size) / u_size.y;
	float aspect = u_size.x / u_size.y;
	float t = u_time;
	float r = length(p);
	vec2 dir = p / max(r, 0.001);

	// The orb: its edge ripples with the voice.
	float wobble = noise(dir * 1.3 + vec2(t * 0.8, -t * 0.6)) - 0.5
		+ 0.35 * (noise(dir * 2.7 + vec2(-t * 1.5, t * 1.1)) - 0.5);
	float radius = 0.42 + 0.17 * u_energy + wobble * (0.06 + 0.26 * u_level);
	float body = 1.0 - smoothstep(radius - 0.012, radius + 0.012, r);

	// Ribbons of light that run out to both sides.
	vec3 light = vec3(0.0);
	float glow = 0.0;
	float fade = 1.0 - smoothstep(0.35, 0.98, abs(p.x) / aspect);
	for (int i = 0; i < 3; i++) {
		float f = float(i);
		float way = mod(f, 2.0) * 2.0 - 1.0;
		float wave = sin(p.x * (2.3 + f * 0.8) + t * (1.7 + f * 0.7) * way + f * 2.1)
			* sin(p.x * 1.1 - t * 0.9 + f);
		float d = abs(p.y - wave * (0.07 + 0.55 * u_level) * fade);
		float line = (0.011 + 0.014 * u_level) / (d + 0.016) * fade * fade;
		line = max(line - 0.03, 0.0);
		vec3 tone = mix(u_own, u_other, 0.5 + 0.5 * sin(p.x * 1.3 + t * 0.6 + f * 2.1));
		light += tone * line * 0.75;
		glow += line * 0.75;
	}

	// Inside, the two colours flow around each other. Mine has a little more room.
	vec2 q = p / radius;
	float warp = noise(q * 1.3 + vec2(-t * 0.5, t * 0.4));
	float swirl = sin(q.x * 1.9 + q.y * 1.3 + warp * 4.2 - t * 1.4);
	vec3 inner = mix(u_own, u_other, smoothstep(-0.3, 0.75, swirl));
	float depth = clamp(r / radius, 0.0, 1.0);
	// Darker in the middle, bright at the edge, and a highlight that makes it round.
	inner *= 0.62 + 0.42 * depth * depth;
	inner += inner * 0.55 * pow(depth, 8.0);
	vec2 shine = q - vec2(-0.38, 0.42);
	inner += vec3(0.30) * exp(-11.0 * dot(shine, shine));

	float halo = exp(-max(r - radius, 0.0) * (7.5 - 3.5 * u_level)) * (0.30 + 0.45 * u_level) * (1.0 - body);
	vec3 around = mix(u_own, u_other, 0.5 + 0.5 * dot(dir, vec2(cos(t * 0.8), sin(t * 0.8))));

	vec3 color = light * (1.0 - body) + inner * body + around * halo;
	float alpha = clamp(glow * (1.0 - body) + body + halo, 0.0, 1.0);
	// Nothing may be cut off at the top or bottom.
	float edge = 1.0 - smoothstep(0.82, 1.0, abs(p.y));
	gl_FragColor = vec4(min(color, vec3(alpha)), alpha) * edge;
}
