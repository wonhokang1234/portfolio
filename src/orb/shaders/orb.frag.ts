/**
 * The orb: one raymarched liquid blob drawn on a fullscreen quad.
 * Orthographic rays keep its on-screen position and size exact. Space is
 * measured in orb radii, so the main body is a unit sphere.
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
uniform vec3 uBase;
uniform vec3 uAccents[4];
uniform float uWeights[4];
uniform float uSatellites;
uniform float uHighlight; // satellite index, or -1
uniform vec2 uPointer;    // px, origin bottom-left
uniform vec2 uVelocity;   // direction of travel, length 0..1
uniform float uOpacity;
uniform sampler2D uWake;   // pointer wake, premultiplied
uniform float uWakeOpacity;

const float TAU = 6.2831853;
const float REACH = 2.5;  // nothing is drawn beyond this many radii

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

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

vec3 satellitePos(float i) {
  float a = uTime * 0.35 + i * TAU / 4.0;
  vec3 p = vec3(cos(a), 0.0, sin(a)) * 1.75;
  // tilt the orbit so satellites pass in front of and behind the body
  float t = 0.45;
  return vec3(p.x, p.y * cos(t) - p.z * sin(t), p.y * sin(t) + p.z * cos(t));
}

float satelliteSize(float i) {
  return 0.17 * clamp(uSatellites - i, 0.0, 1.0);
}

// A droplet leaves the body and rejoins it once per cycle.
vec3 dropletPos(float seed) {
  float cycle = 7.0 + seed * 2.0;
  float ph = fract(uTime / cycle + seed * 0.37);
  float out_ = sin(ph * 3.14159);
  float a = seed * 4.1 + floor(uTime / cycle + seed * 0.37) * 2.4;
  vec3 dir = normalize(vec3(cos(a), sin(a * 1.3) * 0.8, 0.35));
  return dir * (0.55 + 0.95 * out_ * out_);
}

float body(vec3 p) {
  // in motion the body draws out along its path and thins across it
  float speed = min(length(uVelocity), 1.0);
  if (speed > 0.001) {
    vec2 dir = uVelocity / max(length(uVelocity), 0.001);
    float along = dot(p.xy, dir);
    vec2 across = p.xy - dir * along;
    p.xy = dir * along / (1.0 + 0.38 * speed) + across * (1.0 + 0.14 * speed);
  }
  float d = length(p) - 1.0;
  // slow surface movement, so it is never a perfect sphere
  d += 0.07 * sin(p.x * 2.1 + uTime * 0.7) * sin(p.y * 2.4 - uTime * 0.5) * sin(p.z * 1.8 + uTime * 0.6);
  d += 0.035 * (noise(p * 1.7 + uTime * 0.25) - 0.5);
  // the surface dents slightly near the pointer
  vec2 ptr = (uPointer - uCenter) / uRadius;
  float near = exp(-dot(p.xy - ptr, p.xy - ptr) / 0.16);
  d += 0.09 * near * smoothstep(0.0, 0.6, p.z);
  d = smin(d, length(p - dropletPos(0.0)) - 0.2, 0.45);
  d = smin(d, length(p - dropletPos(1.0)) - 0.15, 0.4);
  // the squeeze across the path steepens the field; scale it back so rays do not overshoot
  return d / (1.0 + 0.14 * speed);
}

// x: distance, y: object id (0 body, 1..4 satellites)
vec2 map(vec3 p) {
  vec2 res = vec2(body(p), 0.0);
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float r = satelliteSize(fi);
    if (r > 0.001) {
      float d = length(p - satellitePos(fi)) - r;
      if (d < res.x) res = vec2(d, fi + 1.0);
    }
  }
  return res;
}

vec3 normalAt(vec3 p) {
  vec2 e = vec2(0.004, 0.0);
  return normalize(vec3(
    map(p + e.xyy).x - map(p - e.xyy).x,
    map(p + e.yxy).x - map(p - e.yxy).x,
    map(p + e.yyx).x - map(p - e.yyx).x));
}

vec3 accentDir(int i) {
  float fi = float(i);
  float a = fi * TAU / 4.0 + 0.6 + uTime * 0.12;
  return normalize(vec3(cos(a), sin(a), 0.5));
}

vec3 bodyColor(vec3 p, vec3 n) {
  // domain-warped noise gives the slow inner swirl
  vec3 q = p * 1.25 + vec3(0.0, 0.0, uTime * 0.08);
  q += 1.1 * vec3(noise(q + 3.1), noise(q + 7.7), noise(q + 1.3));
  float swirl = noise(q * 1.5);
  float veins = smoothstep(0.35, 0.75, noise(q * 2.6 + 11.0));
  // even before it has absorbed anything the glass is not one flat colour
  vec3 col = mix(uBase, uBase * vec3(0.72, 1.12, 1.08), swirl);
  col = mix(col, uBase * vec3(1.08, 0.84, 1.1), veins * 0.45);
  for (int i = 0; i < 4; i++) {
    // each colour keeps its own region so several of them do not turn to mud
    float facing = smoothstep(0.05, 0.8, dot(n, accentDir(i)) + (swirl - 0.5) * 0.9);
    col = mix(col, uAccents[i], uWeights[i] * (0.06 + 0.94 * facing));
  }
  return col * (0.9 + 0.22 * swirl);
}

void main() {
  // the pointer wake sits under the orb
  vec4 wake = texture2D(uWake, gl_FragCoord.xy / uRes) * 0.7 * uWakeOpacity;

  vec2 uv = (gl_FragCoord.xy - uCenter) / uRadius;
  if (dot(uv, uv) > REACH * REACH) {
    gl_FragColor = wake;
    return;
  }

  vec3 ro = vec3(uv, 3.0);
  vec3 rd = vec3(0.0, 0.0, -1.0);
  float t = 0.0;
  float nearest = 10.0;
  vec2 hit = vec2(10.0, -1.0);
  for (int i = 0; i < 48; i++) {
    vec2 m = map(ro + rd * t);
    nearest = min(nearest, m.x);
    if (m.x < 0.003) { hit = m; break; }
    t += m.x * 0.9;
    if (t > 6.0) break;
  }

  // soft halo around the surface, so the orb glows through the glass
  float halo = exp(-nearest * 5.0) * 0.22;
  // The outer halo is only a few 8-bit steps of alpha, which shows as rings
  // on a pale page. Half a step of per-pixel noise breaks the rings up.
  float grain = (hash(vec3(gl_FragCoord.xy, 1.7)) - 0.5) / 255.0;
  halo = max(halo + grain * smoothstep(0.0, 2.0 / 255.0, halo), 0.0);
  vec3 haloCol = uBase;
  for (int i = 0; i < 4; i++) haloCol = mix(haloCol, uAccents[i], uWeights[i] * 0.5);
  vec4 outCol = vec4(haloCol * halo, halo);

  if (hit.y > -0.5) {
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    vec3 col;
    if (hit.y < 0.5) {
      col = bodyColor(p, n);
    } else {
      int idx = int(hit.y - 0.5);
      float fi = float(idx);
      col = mix(uBase, uAccents[idx], 0.35 + 0.65 * uWeights[idx]);
      float chosen = 1.0 - step(0.5, abs(uHighlight - fi));
      col = mix(col, vec3(1.0), 0.45 * chosen);
    }
    float ndv = max(dot(n, -rd), 0.0);
    float fres = pow(1.0 - ndv, 2.4);
    vec3 light = normalize(vec3(-0.45, 0.7, 0.6));
    // keep the colour clean: lighten toward the light, deepen away from it
    float lit = dot(n, light) * 0.5 + 0.5;
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(vec3(luma), col, 1.3);
    col = mix(col * vec3(0.8, 0.84, 0.96), col + 0.16, smoothstep(0.1, 0.95, lit));
    // light passing through the glass gathers on the far edge
    float through = pow(max(dot(n, -light), 0.0), 2.0) * (0.25 + fres);
    col += col * through * 0.7;
    col = mix(col, vec3(1.0), fres * 0.5);    // bright glassy rim
    vec3 refl = reflect(-light, n);
    col += vec3(1.0) * pow(max(dot(refl, -rd), 0.0), 60.0) * 0.7;   // sharp highlight
    col += vec3(1.0) * pow(max(dot(refl, -rd), 0.0), 7.0) * 0.14;   // soft sheen
    float alpha = mix(0.8, 0.97, fres);       // a little see-through in the middle
    outCol = vec4(col * alpha, alpha) + outCol * (1.0 - alpha);
  }

  outCol *= uOpacity;
  gl_FragColor = outCol + wake * (1.0 - outCol.a);
}
`;
