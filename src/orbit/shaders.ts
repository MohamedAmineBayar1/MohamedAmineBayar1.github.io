/** GLSL for the orbit scene. Colours come out premultiplied. */
const HEAD = `#version 300 es
precision highp float;
`;

const NOISE = `
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
`;

/** A curved card; the portrait uses it too, flat. */
export const CARD_VS = `${HEAD}
in vec2 a;
uniform vec2 uSize, uView;
uniform float uBend, uDist;
uniform mat3 uRot;
uniform vec3 uPos;
out vec2 vUv;
void main() {
  vUv = a;
  float t = (a.x - .5) * uSize.x * uBend;
  vec3 p = abs(uBend) < 1e-6
    ? vec3((a.x - .5) * uSize.x, (a.y - .5) * uSize.y, 0.)
    : vec3(sin(t) / uBend, (a.y - .5) * uSize.y, (cos(t) - 1.) / uBend);
  p = uRot * p + uPos;
  gl_Position = vec4(p.x * 2. / uView.x, -p.y * 2. / uView.y, 0., (uDist - p.z) / uDist);
}`;

export const CARD_FS = `${HEAD}
in vec2 vUv;
uniform sampler2D uTex, uMask;
uniform vec2 uSize, uTexel, uRes;
uniform float uBloom, uAlpha, uDark, uShade, uGhost;
out vec4 o;
${NOISE}
float lum(vec2 uv) { return dot(texture(uTex, uv).rgb, vec3(.299, .587, .114)); }
void main() {
  vec2 px = (vUv - .5) * uSize;
  float radius = uSize.x * .035;
  vec2 q = abs(px) - uSize * .5 + radius;
  float d = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - radius;
  float aa = max(fwidth(d), .001);
  float shape = 1. - smoothstep(-aa, aa * .35, d);
  if (shape <= 0.) discard;

  float m = texture(uMask, gl_FragCoord.xy / uRes).r;
  // Near the edge of the trail the picture bends a little, like through a drop of water.
  float rim = smoothstep(.02, .1, m) * (1. - smoothstep(.1, .4, m));
  vec2 bend = vec2(dFdx(m), dFdy(m)) * rim * 1.6;
  vec2 uv = clamp(vUv + clamp(bend, -.04, .04), 0., 1.);

  vec3 col = texture(uTex, uv).rgb;
  float away = length((vUv - .5) * vec2(1., uSize.y / uSize.x)) / .62;
  float bloom = smoothstep(0., .3, uBloom * 1.5 - away - noise(vUv * 5.) * .18);
  float show = max(smoothstep(.05, .13, m), bloom);

  // Without colour: tinted glass, fine lines where the picture has edges, a faint drawing grid.
  float l = lum(uv);
  float gx = lum(uv + vec2(uTexel.x, 0.)) - lum(uv - vec2(uTexel.x, 0.));
  float gy = lum(uv + vec2(0., uTexel.y)) - lum(uv - vec2(0., uTexel.y));
  float edge = smoothstep(.05, .5, length(vec2(gx, gy)));
  vec2 cell = abs(fract(vUv * vec2(24., 24. * uSize.y / uSize.x)) - .5);
  vec2 w = fwidth(vUv * vec2(24., 24. * uSize.y / uSize.x));
  float grid = max(1. - smoothstep(0., w.x * 1.2, .5 - cell.x), 1. - smoothstep(0., w.y * 1.2, .5 - cell.y));
  vec3 night = mix(vec3(.085, .12, .20), vec3(.40, .49, .66), l * .85) + edge * .26 + grid * .028;
  vec3 day = mix(vec3(.50, .57, .70), vec3(.95, .97, 1.), l) - edge * .20 - grid * .035;
  vec3 ghost = mix(day, night, uDark);
  float ghostA = mix(.86, .80, uDark);

  float border = 1. - smoothstep(0., aa * 1.4, abs(d + aa));
  ghost = mix(ghost, mix(vec3(1.), vec3(.72, .80, .95), uDark), border * .6);

  vec3 rgb = mix(ghost, col, show) * uShade;
  float alpha = mix(ghostA * uGhost, 1., show) * shape * uAlpha;
  o = vec4(rgb * alpha, alpha);
}`;

export const PORTRAIT_FS = `${HEAD}
in vec2 vUv;
uniform sampler2D uTex, uMask;
uniform vec2 uRes;
uniform float uBloom, uAlpha, uDark;
uniform vec2 uLow; // where the shirt starts and stops sinking into the page
out vec4 o;
${NOISE}
void main() {
  vec4 t = texture(uTex, vUv);
  if (t.a < .004) discard;
  float m = texture(uMask, gl_FragCoord.xy / uRes).r;
  float bloom = smoothstep(0., .3, uBloom * 1.6 - distance(vUv, vec2(.5, .4)) * 1.3 - noise(vUv * 6.) * .15);
  float show = max(smoothstep(.05, .13, m), bloom);
  vec3 c = t.rgb / t.a;
  float l = dot(c, vec3(.299, .587, .114));
  l = pow(l, 1.12);
  vec3 grey = mix(vec3(l * 1.02), vec3(l * .90, l * .96, l * 1.08), uDark);
  // The shoulders sink into the background so the words on top stay readable.
  float low = smoothstep(uLow.x, uLow.y, vUv.y);
  grey = mix(grey, mix(vec3(.95), vec3(.045, .055, .08), uDark), low * mix(.85, .84, uDark));
  c = mix(c, mix(vec3(1.), vec3(.035, .045, .07), uDark), low * mix(.5, .82, uDark));
  vec3 rgb = mix(grey, c, show);
  // The photo stops at the sleeves, so the bottom melts into the page.
  float a = t.a * uAlpha * (1. - .85 * smoothstep(.74, .98, vUv.y));
  o = vec4(rgb * a, a);
}`;

/** One step of the trail: everything sinks a little, then the brush presses in. */
export const TRAIL_FS = `${HEAD}
in vec2 vUv;
uniform sampler2D uPrev;
uniform vec2 uFrom, uTo, uView;
uniform float uRadius, uSink, uTime, uPress;
out vec4 o;
${NOISE}
void main() {
  vec2 p = vUv * uView;
  vec2 drift = vec2(noise(p * .012 + uTime * .35), noise(p * .012 + 40. - uTime * .3)) - .5;
  float old = texture(uPrev, vUv + drift * .7 / uView).r - uSink;
  vec2 ab = uTo - uFrom, ap = p - uFrom;
  float k = clamp(dot(ap, ab) / max(dot(ab, ab), .0001), 0., 1.);
  float d = length(ap - ab * k) / uRadius;
  d += (noise(p * .016 + uTime * .5) - .5) * .04;
  float brush = clamp(1. - d * d, 0., 1.) * uPress;
  o = vec4(max(old, brush), 0., 0., 1.);
}`;

export const FULL_VS = `${HEAD}
out vec2 vUv;
void main() {
  vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(vUv * 2. - 1., 0., 1.);
}`;

/** The bright line around the trail. */
export const GLOW_FS = `${HEAD}
in vec2 vUv;
uniform sampler2D uMask;
uniform vec2 uView;
uniform float uTime, uDark, uAlpha;
out vec4 o;
${NOISE}
void main() {
  vec2 e = 3. / uView;
  float m = texture(uMask, vUv).r;
  float l = texture(uMask, vUv - vec2(e.x, 0.)).r, r = texture(uMask, vUv + vec2(e.x, 0.)).r;
  float b = texture(uMask, vUv - vec2(0., e.y)).r, t = texture(uMask, vUv + vec2(0., e.y)).r;
  if (m + l + r + b + t < .02) discard;
  vec2 g = vec2(r - l, t - b) / 6.;
  float slope = max(length(g), .0012);
  float dist = (m - .085) / slope;
  float line = exp(-dist * dist / 2.2);
  float halo = dist > 0. ? exp(-dist / 11.) : exp(dist / 3.5);
  float angle = atan(g.y, g.x);
  vec2 p = vUv * uView;
  float light = .35 + .65 * smoothstep(-.4, 1., sin(angle + uTime * .25 + noise(p * .006) * 3.));
  float hue = sin(angle * 1. + noise(p * .008 + uTime * .1) * 4.);
  vec3 cool = mix(vec3(.45, .85, 1.), vec3(.50, .52, 1.), smoothstep(-.8, .4, hue));
  vec3 tint = mix(cool, vec3(1., .62, .38), smoothstep(.55, 1., hue));
  float fade = smoothstep(0., .02, m + l + r + b + t) * uAlpha;
  if (uDark > .5) {
    vec3 c = (mix(tint, vec3(1.), .55) * line * .95 + tint * halo * .30) * light * fade;
    float a = max(c.r, max(c.g, c.b));
    o = vec4(c, a * .55);
  } else {
    float a = clamp((line * .75 + halo * .22) * light, 0., 1.) * fade;
    o = vec4(mix(tint * .82, vec3(1.), halo * .25) * a, a);
  }
}`;

/** The thin ring the cards travel on. Points are worked out here, from the same numbers as ringPoint(). */
export const RING_VS = `${HEAD}
uniform vec2 uView;
uniform float uDist, uWidth;
uniform vec2 uArc;
uniform vec4 uRing; // rx, rz, drop, lean
uniform float uCy;
uniform vec2 uSway;
uniform vec3 uSlide;
out float vSide;
vec2 at(float a) {
  float s = sin(a), c = cos(a);
  vec3 p = vec3(uRing.x * 1.16 * s, uCy + uRing.z * c + uRing.w * s, uRing.y * c);
  p.xy += uSway * (uSlide.xy + p.z * uSlide.z * vec2(1., .4));
  return p.xy * uDist / (uDist - p.z);
}
void main() {
  float a = mix(uArc.x, uArc.y, float(gl_VertexID / 2) / 96.);
  vSide = float(gl_VertexID % 2) * 2. - 1.;
  vec2 p = at(a), n = normalize(at(a + .01) - p).yx * vec2(-1., 1.);
  p += n * vSide * uWidth;
  gl_Position = vec4(p.x * 2. / uView.x, -p.y * 2. / uView.y, 0., 1.);
}`;

export const RING_FS = `${HEAD}
in float vSide;
uniform vec4 uColor;
out vec4 o;
void main() {
  float a = (1. - smoothstep(.2, 1., abs(vSide))) * uColor.a;
  o = vec4(uColor.rgb * a, a);
}`;
