/**
 * The bubble: one raymarched drop of clear glass on a fullscreen quad.
 * Orthographic rays keep its on-screen position and size exact. Space is
 * measured in radii, so the body is a unit sphere.
 *
 * It is drawn as light added to a dark page: a bright rim, a window
 * highlight, and colour gathered on the side away from the light. The
 * middle is nearly clear.
 */
export const orbVertex = /* glsl */ `
void main() {
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

export const orbFragment = /* glsl */ `
precision highp float;

uniform vec2 uRes;        // drawing buffer size, px
uniform float uTime;
uniform vec2 uCenter;     // px, origin bottom-left
uniform float uRadius;    // px
uniform vec3 uTint;       // the colour inside the glass
uniform float uStrength;  // how much of it shows, 0..1
uniform vec3 uWarm;       // the second, warm light
uniform vec2 uPointer;    // px, origin bottom-left
uniform vec2 uVelocity;   // direction of travel, length 0..1
uniform float uOpacity;
uniform sampler2D uWake;   // pointer wake, premultiplied
uniform float uWakeOpacity;

const float REACH = 1.6;  // nothing is drawn beyond this many radii

float hash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y),
    f.z);
}

float body(vec3 p) {
  // in motion the body draws out along its path and thins across it
  float speed = min(length(uVelocity), 1.0);
  if (speed > 0.001) {
    vec2 dir = uVelocity / max(length(uVelocity), 0.001);
    float along = dot(p.xy, dir);
    vec2 across = p.xy - dir * along;
    p.xy = dir * along / (1.0 + 0.3 * speed) + across * (1.0 + 0.1 * speed);
  }
  float d = length(p) - 1.0;
  // a slow breath, so it is never a perfect sphere and never a restless blob
  d += 0.028 * sin(p.x * 1.9 + uTime * 0.45) * sin(p.y * 2.2 - uTime * 0.35) * sin(p.z * 1.7 + uTime * 0.4);
  d += 0.014 * (noise(p * 1.4 + uTime * 0.15) - 0.5);
  // the surface gives a little under the pointer
  vec2 ptr = (uPointer - uCenter) / uRadius;
  float near = exp(-dot(p.xy - ptr, p.xy - ptr) / 0.14);
  d += 0.1 * near * smoothstep(0.0, 0.6, p.z);
  // the squeeze across the path steepens the field; scale it back so rays do not overshoot
  return d / (1.0 + 0.1 * speed);
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.004, 0.0);
  return normalize(vec3(
    body(p + e.xyy) - body(p - e.xyy),
    body(p + e.yxy) - body(p - e.yxy),
    body(p + e.yyx) - body(p - e.yyx)));
}

void main() {
  // the pointer wake sits under the bubble
  vec4 wake = texture2D(uWake, gl_FragCoord.xy / uRes) * 0.3 * uWakeOpacity;

  vec2 uv = (gl_FragCoord.xy - uCenter) / uRadius;
  if (dot(uv, uv) > REACH * REACH) {
    gl_FragColor = wake;
    return;
  }

  vec3 ro = vec3(uv, 3.0);
  vec3 rd = vec3(0.0, 0.0, -1.0);
  float t = 0.0;
  float nearest = 10.0;
  bool hit = false;
  for (int i = 0; i < 40; i++) {
    float d = body(ro + rd * t);
    nearest = min(nearest, d);
    if (d < 0.003) { hit = true; break; }
    t += d * 0.9;
    if (t > 6.0) break;
  }

  // Glass does not glow. A little light spills past the edge only once the
  // bubble has taken on a colour. Half a step of noise keeps the falloff
  // from showing as rings.
  float spill = exp(-nearest * 7.0) * 0.16 * smoothstep(0.3, 1.0, uStrength);
  float grain = (hash(vec3(gl_FragCoord.xy, 1.7)) - 0.5) / 255.0;
  spill = max(spill + grain * smoothstep(0.0, 2.0 / 255.0, spill), 0.0);
  vec4 outCol = vec4(uTint * spill, spill);

  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    float ndv = max(dot(n, -rd), 0.0);
    float fres = pow(1.0 - ndv, 3.0);
    vec3 light = normalize(vec3(-0.5, 0.72, 0.48));
    vec3 fill = normalize(vec3(0.62, -0.5, 0.6));

    // a faint smoky body, so the drop reads as an object and not as a ring
    vec3 col = vec3(0.045, 0.05, 0.06) * (0.6 + 0.4 * n.y);

    // colour gathers on the side away from the light, the way light pools inside a glass ball
    float pool = pow(max(dot(n, -light) * 0.5 + 0.5, 0.0), 3.2);
    float drift = noise(p * 1.6 + vec3(0.0, 0.0, uTime * 0.1));
    col += uTint * pool * (0.2 + 0.95 * uStrength) * (0.75 + 0.5 * drift);

    // the rim: cool white, taking some of the colour with it
    vec3 rim = mix(vec3(0.72, 0.78, 0.9), uTint, 0.45 * uStrength);
    col += rim * fres * 0.62;

    // the window highlight and its softer echo
    vec3 refl = reflect(-light, n);
    float spec = pow(max(dot(refl, -rd), 0.0), 110.0);
    col += vec3(1.0) * spec * 0.95;
    col += vec3(0.8, 0.86, 1.0) * pow(max(dot(refl, -rd), 0.0), 9.0) * 0.07;

    // a small warm glint from below, the only other colour on it
    vec3 reflFill = reflect(-fill, n);
    float glint = pow(max(dot(reflFill, -rd), 0.0), 46.0);
    col += uWarm * glint * 0.5;

    // nearly clear in the middle, solid at the edge and wherever light lands
    float alpha = clamp(0.12 + 0.8 * fres + 0.35 * pool * uStrength + spec + glint * 0.4, 0.0, 1.0);
    outCol = vec4(col, alpha) + outCol * (1.0 - alpha);
  }

  outCol *= uOpacity;
  gl_FragColor = outCol + wake * (1.0 - outCol.a);
}
`;
