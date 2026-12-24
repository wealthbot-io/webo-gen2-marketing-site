// Neuron field background for wealthbot.io.
// Usage: <canvas class="neuron-field" data-unit="480" data-seed="0" data-calm="1"></canvas>
//   data-unit  CSS height the map is scaled for (480 = hero scale, smaller = a thin crop)
//   data-seed  0-9, picks a different crop of the map
//   data-calm  1 fades the map out toward the top of the canvas (for text laid over it)
//   data-speed time multiplier (default 0.5)
(function () {
var FRAG = `#version 300 es
precision highp float;
out vec4 outColor;
uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uAmber;
uniform vec3 uCool;
uniform float uLook;
uniform float uDensity;
uniform float uPull;
uniform float uCalm;
uniform float uUnit;
uniform float uSeed;
float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 grad(vec2 i) { float a = hash(i) * 6.28318; return vec2(cos(a), sin(a)); }
float gnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(dot(grad(i), f), dot(grad(i + vec2(1, 0)), f - vec2(1, 0)), u.x),
             mix(dot(grad(i + vec2(0, 1)), f - vec2(0, 1)), dot(grad(i + vec2(1, 1)), f - vec2(1, 1)), u.x), u.y);
}
vec2 ground(vec2 p, float t) {
  float d = 1.0 / max(0.95 - p.y, 0.05);
  return vec2(p.x * d, d + t * 0.12) * uDensity;
}
vec3 pixels(vec2 p, vec2 m, float t) {
  float d = 1.0 / max(0.95 - p.y, 0.05);
  vec2 w = ground(p, t);
  vec2 mw = ground(m, t);
  vec2 cell = floor(w);
  vec2 f = fract(w);
  float bend = 2.0 * gnoise(cell * 0.11 + vec2(t * 0.05, 0.0));
  float h = 0.5 + 0.5 * sin(cell.x * 0.33 + cell.y * 0.21 - t * 0.9 + bend);
  float dm = length(cell + 0.5 - mw);
  h = clamp(h + uPull * exp(-dm * dm * 0.09), 0.0, 1.0);
  float size = mix(0.12, 0.42, h);
  float box = max(abs(f.x - 0.5), abs(f.y - 0.5)) - size;
  float aa = 0.03 + 0.02 * d;
  float mask = 1.0 - smoothstep(-aa, aa, box);
  vec3 tone = mix(uMid, uCool, smoothstep(0.55, 0.9, h) * 0.55);
  float crest = smoothstep(0.84, 0.97, h);
  float spark = step(0.988, hash(cell + floor(t * 0.6)));
  tone = mix(tone, uAmber, max(crest, spark));
  float fog = 1.0 - smoothstep(0.9, 3.2, d);
  float lit = mask * fog * mix(0.22, 1.0, h);
  return mix(uDeep, tone, lit);
}
vec3 waves(vec2 p, vec2 m, float t) {
  vec3 col = uDeep;
  float px = 1.6 / uResolution.y;
  for (int i = 0; i < 14; i++) {
    float fi = float(i);
    float y = -0.30 + fi * 0.045;
    y += 0.10 * sin(p.x * 1.9 + t * 0.32 + fi * 0.36);
    y += 0.16 * gnoise(vec2(p.x * 1.1 + fi * 0.17, t * 0.11 + fi * 0.31));
    float near = exp(-(p.x - m.x) * (p.x - m.x) * 7.0);
    y += uPull * 0.35 * near * (m.y - y);
    float dist = abs(p.y - y);
    float line = 1.0 - smoothstep(0.0, px * 2.0, dist - px * 0.5);
    float halo = exp(-dist * 60.0) * 0.18;
    float k = fi / 13.0;
    vec3 tone = mix(uCool, uAmber, smoothstep(0.25, 0.85, k));
    tone = mix(uMid, tone, 0.35 + 0.65 * sin(k * 3.14159));
    float bead = fract(p.x * uDensity * 0.35 - t * (0.18 + 0.05 * fi) + hash(vec2(fi, 3.0)));
    float glint = (1.0 - smoothstep(0.0, 0.06, bead)) * exp(-dist * 220.0);
    col += tone * (line * 0.75 + halo) + uAmber * glint * 1.6;
  }
  return 1.0 - exp(-col * 1.3);
}
float strandY(float x, float fi, float t, float cnt) {
  float y = -0.5 + (fi + 0.5) / cnt;
  y += 0.07 * sin(x * 1.7 + t * 0.25 + fi * 0.5);
  y += 0.14 * gnoise(vec2(x * 0.9 + fi * 0.21, t * 0.08 + fi * 0.37));
  return y;
}
vec3 pick(float h) {
  if (h < 0.4) return uAmber;
  if (h < 0.65) return vec3(1.0, 0.92, 0.6);
  if (h < 0.85) return uCool;
  return vec3(0.9, 0.92, 1.0);
}
vec3 web(vec2 p, vec2 m, float t, float cnt, float ry) {
  vec3 glow = vec3(0.0);
  float n = uDensity * 0.9;
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    if (fi >= cnt) break;
    float y = strandY(p.x, fi, t, cnt);
    float dy = (p.y - y) * ry;
    float thread = 1.0 - smoothstep(0.4, 1.0, abs(dy));
    glow += uMid * thread * 0.55;
    float off = fi * 0.37;
    float c = floor(p.x * n + off);
    float h1 = hash(vec2(c, fi));
    float h2 = hash(vec2(c + 7.3, fi + 1.7));
    float h3 = hash(vec2(c + 3.1, fi + 9.2));
    float lit = step(0.22, hash(vec2(c + 1.9, fi + 4.4)));
    float xn = (c + 0.25 + 0.5 * h1 - off) / n;
    vec2 pn = vec2(xn, strandY(xn, fi, t, cnt));
    vec2 d = (p - pn) * ry;
    float s = 1.4 + 2.0 * h2;
    float shape = length(d);
    if (h3 > 0.3) shape = max(abs(d.x), abs(d.y));
    if (h3 > 0.55) shape = (abs(d.x) + abs(d.y)) * 0.8;
    if (h3 > 0.8) shape = max(abs(d.x) * 0.4, abs(d.y) * 1.6);
    float node = 1.0 - smoothstep(s - 0.5, s + 0.5, shape);
    float fire = exp(-fract(t * (0.25 + 0.3 * h2) + h1) * 7.0);
    vec2 dm = pn - m;
    float excite = uPull * exp(-dot(dm, dm) * 12.0);
    glow += pick(h2) * node * lit * (0.32 + 0.9 * fire + 0.8 * excite);
    float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
    float pu = fract(p.x * 0.45 - dir * t * (0.10 + 0.05 * hash(vec2(fi, 5.0))) + hash(vec2(fi, 3.0)));
    float pdx = (pu - 0.5) / 0.45 * ry;
    float pulse = 1.0 - smoothstep(1.2, 2.0, length(vec2(pdx, dy)));
    float seg = (1.0 - smoothstep(0.0, 50.0, abs(pdx))) * thread;
    glow += uAmber * (pulse * 1.2 + seg * 0.4);
  }
  return glow;
}
vec3 neurons(vec2 p, vec2 m, float t, float fade) {
  float z = uUnit / 480.0;
  vec2 shift = vec2(uSeed * 5.0, (fract(uSeed * 0.37) - 0.5) * 0.6 * step(0.5, uSeed));
  vec2 q = p * z + shift;
  vec2 mq = m * z + shift;
  vec3 base = mix(uDeep, uMid, 0.3 * clamp(0.5 - p.y, 0.0, 1.0));
  vec2 behind = vec2(3.1, 0.13);
  vec3 back = web(q * 1.35 + behind, mq * 1.35 + behind, t * 0.7 + 20.0, 9.0, 480.0);
  vec3 front = web(q, mq, t, 8.0, 480.0);
  return min(base + (back * 0.4 + front) * fade, vec3(1.0));
}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uResolution) / uResolution.y;
  vec2 m = (uMouse - 0.5) * uResolution / uResolution.y;
  float t = uTime;
  float fade = 1.0 - uCalm * smoothstep(0.38, 0.66, gl_FragCoord.y / uResolution.y);
  vec3 col = uLook < 0.5 ? pixels(p, m, t) : (uLook < 1.5 ? waves(p, m, t) : neurons(p, m, t, fade));
  outColor = vec4(col, 1.0);
}
`;
var VERT = '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID<<1&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}';
var COLORS = { uDeep: [10, 23, 48], uMid: [29, 63, 120], uAmber: [255, 165, 31], uCool: [110, 231, 255] };
var calm = matchMedia('(prefers-reduced-motion: reduce)');
function start(canvas) {
  var gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) return;
  function shader(type, code) {
    var s = gl.createShader(type);
    gl.shaderSource(s, code); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.error('neuron-field:', gl.getShaderInfoLog(s)); return null; }
    return s;
  }
  var v = shader(gl.VERTEX_SHADER, VERT), f = shader(gl.FRAGMENT_SHADER, FRAG);
  if (!v || !f) return;
  var prog = gl.createProgram();
  gl.attachShader(prog, v); gl.attachShader(prog, f); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.error('neuron-field:', gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);
  var loc = function (n) { return gl.getUniformLocation(prog, n); };
  var d = canvas.dataset, speed = parseFloat(d.speed || '0.5');
  for (var name in COLORS) gl.uniform3fv(loc(name), COLORS[name].map(function (c) { return c / 255; }));
  gl.uniform1f(loc('uLook'), 2);
  gl.uniform1f(loc('uDensity'), parseFloat(d.density || '7'));
  gl.uniform1f(loc('uPull'), parseFloat(d.pull || '0.6'));
  gl.uniform1f(loc('uCalm'), parseFloat(d.calm || '0'));
  gl.uniform1f(loc('uUnit'), parseFloat(d.unit || '480'));
  gl.uniform1f(loc('uSeed'), parseFloat(d.seed || '0'));
  var uTime = loc('uTime'), uRes = loc('uResolution'), uMouse = loc('uMouse');
  var time = 12, last = 0, raf = 0, visible = false, mouse = [0.5, 0.5], aim = [0.5, 0.5], inside = false;
  function draw(now) {
    var dt = Math.min(0.2, (now - last) / 1000); last = now;
    if (!calm.matches) time += dt * speed;
    if (!inside) aim = [0.5 + 0.3 * Math.sin(time * 0.37), 0.5 + 0.24 * Math.sin(time * 0.53 + 1.1)];
    var k = 1 - Math.pow(0.86, dt * 60);
    mouse = [mouse[0] + (aim[0] - mouse[0]) * k, mouse[1] + (aim[1] - mouse[1]) * k];
    var s = Math.min(window.devicePixelRatio || 1, 1.5);
    var w = Math.max(2, Math.round(canvas.clientWidth * s)), h = Math.max(2, Math.round(canvas.clientHeight * s));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.uniform1f(uTime, time); gl.uniform2f(uRes, w, h); gl.uniform2f(uMouse, mouse[0], mouse[1]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function tick(now) { draw(now); raf = visible && !calm.matches ? requestAnimationFrame(tick) : 0; }
  function run() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  new IntersectionObserver(function (es) { visible = es[es.length - 1].isIntersecting; run(); }).observe(canvas);
  window.addEventListener('resize', function () { if (!raf) draw(performance.now()); });
  window.addEventListener('pointermove', function (e) {
    var r = canvas.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    inside = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    if (inside) aim = [x, 1 - y];
  });
  draw(last = performance.now());
}
function init() { document.querySelectorAll('canvas.neuron-field').forEach(start); }
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
