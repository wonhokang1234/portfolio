/**
 * The pointer wake: a low-resolution buffer that fades every frame and
 * receives a soft stamp of colour along the pointer's path. Colours are
 * stored premultiplied.
 */
export const wakeVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const wakeFragment = /* glsl */ `
precision highp float;

varying vec2 vUv;
uniform sampler2D uPrev;
uniform float uDecay;     // multiplier for what was already there
uniform vec2 uFrom;       // pointer last frame, uv
uniform vec2 uTo;         // pointer this frame, uv
uniform float uStrength;  // 0..1, from pointer speed
uniform vec3 uColor;
uniform float uAspect;    // width / height
uniform float uRadius;    // stamp radius as a fraction of the shorter side
uniform float uTime;

float segmentDistance(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

void main() {
  // a slow swirling drift, so the colour spreads like ink in water
  vec2 flow = vec2(
    sin(vUv.y * 9.0 + uTime * 0.6) + sin(vUv.x * 5.0 - uTime * 0.4),
    cos(vUv.x * 8.0 - uTime * 0.5) + cos(vUv.y * 6.0 + uTime * 0.3));
  vec4 prev = texture2D(uPrev, vUv - flow * 0.0009) * uDecay;

  // work in a space where one unit is the shorter side
  vec2 scale = uAspect > 1.0 ? vec2(uAspect, 1.0) : vec2(1.0, 1.0 / uAspect);
  float d = segmentDistance(vUv * scale, uFrom * scale, uTo * scale);
  float stamp = uStrength * smoothstep(uRadius, 0.0, d);

  gl_FragColor = vec4(uColor * stamp, stamp) + prev * (1.0 - stamp);
}
`;
