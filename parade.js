// The machines in 3D, on one big ring that lies flat like a clock and runs to the horizon. The one at the front turns; the rest travel round behind it. hub.js drives it through window.PARADE.
import * as T from 'three';
const V = window.PARADE, box = document.getElementById('shelf'), tags = document.getElementById('row'), PI = Math.PI;
const r = new T.WebGLRenderer({antialias: true, alpha: true, powerPreference: 'low-power'}); r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); r.domElement.setAttribute('aria-hidden', 'true'); box.prepend(r.domElement);
r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = 1.02;
const S = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .5, 90), pale = new T.Color(getComputedStyle(document.getElementById('wheel')).backgroundColor); S.fog = new T.Fog(pale, 13, 48);
{ const e = new T.Scene(); e.background = new T.Color(.42, .46, .52); const lamp = (x, y, z, w, h, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color: new T.Color(k, k, k), side: T.DoubleSide})); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); }; lamp(0, 6, 0, 7, 7, 5); lamp(6, 2, 4, 3, 5, 5); lamp(-6, 3, -2, 2, 6, 4); const p = new T.PMREMGenerator(r); S.environment = p.fromScene(e, .03).texture; S.environmentIntensity = .55; p.dispose(); }
const key = new T.DirectionalLight('#fff4de', 2.5); key.position.set(4, 7, 6); const back = new T.DirectionalLight('#bcd9ff', 1.3); back.position.set(-5, 3, -6);
const spot = new T.SpotLight('#fff1cf', 0, 0, .3, .55, 0); spot.position.set(1.5, 9, 5); spot.target.position.set(0, .5, 0); S.add(spot, spot.target); // falls only on the machine in front
S.add(key, back, new T.HemisphereLight('#ffffff', '#6b7681', .7));
const paint = new T.MeshStandardMaterial({vertexColors: true, roughness: .5, metalness: 0, side: T.DoubleSide}); paint.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vColor.a * .6;'); };
const shade = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), q = g.createRadialGradient(64, 64, 6, 64, 64, 64); q.addColorStop(0, 'rgba(10,20,30,.62)'); q.addColorStop(.55, 'rgba(10,20,30,.3)'); q.addColorStop(1, 'rgba(10,20,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return new T.CanvasTexture(c); })();
const disc = new T.CylinderGeometry(1.5, 1.44, .2, 72), ringA = new T.TorusGeometry(1.41, .035, 10, 90).rotateX(PI / 2), ringB = new T.TorusGeometry(1.27, .014, 8, 90).rotateX(PI / 2), flat = new T.PlaneGeometry(2.7, 2.7).rotateX(-PI / 2), under = new T.PlaneGeometry(3.9, 3.9).rotateX(-PI / 2);
// gold light round the front machine
const halo = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), q = g.createRadialGradient(128, 128, 60, 128, 128, 128); q.addColorStop(0, 'rgba(255,190,50,0)'); q.addColorStop(.3, 'rgba(255,196,60,.95)'); q.addColorStop(.42, 'rgba(255,182,40,.5)'); q.addColorStop(1, 'rgba(255,170,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); return new T.CanvasTexture(c); })();
const glow = new T.Mesh(new T.PlaneGeometry(5, 5).rotateX(-PI / 2), new T.MeshBasicMaterial({map: halo, transparent: true, depthWrite: false, fog: false})); S.add(glow);
// the Spartan helmet, raised and bevelled, lying in the middle of the ring; no circle and no words
const seal = new T.Group(), wave = {value: -9}; S.add(seal);
const metal = (k, m, ro) => { const x = new T.MeshStandardMaterial({vertexColors: true, metalness: m, roughness: ro, fog: false, envMapIntensity: .4}); x.onBeforeCompile = q => { q.uniforms.wave = wave; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float vNS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNS = position.z;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vNS;uniform float wave;').replace('#include <opaque_fragment>', `{ float d = (vNS - wave) / .17; outgoingLight += vec3(.5, .74, 1.) * exp(-d * d) * ${k.toFixed(2)}; }\n#include <opaque_fragment>`); }; return x; }; // the wave is a light that runs over it from north to south
const floor = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), new T.ShaderMaterial({transparent: true, depthWrite: false, uniforms: {wave, k: {value: 1}}, vertexShader: 'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float wave,k;void main(){float d=(p.y*1.35-wave)/.2,r=smoothstep(1.,.35,length(p));gl_FragColor=vec4(vec3(.24,.52,1.),exp(-d*d)*r*.6*k);}'})); S.add(floor); // the light runs over the floor under the helmet
fetch('m3/helmet.json').then(q => q.json()).then(j => { const s = atob(j.d), u = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) u[k] = s.charCodeAt(k); const n = j.n, I = new Int16Array(u.buffer, 0, n * 3), P = new Float32Array(n * 3); for (let k = 0; k < n * 3; k++) P[k] = I[k] / 32000; const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(new Int8Array(u.buffer, n * 6, n * 3), 3, true)); g.setAttribute('color', new T.BufferAttribute(new Uint8Array(u.buffer, n * 9, n * 3), 3, true)); const m = new T.Mesh(g, metal(.5, .3, .32)); seal.add(m); V.wake(); }).catch(e => console.warn('logo', e));
let swept = 9; addEventListener('sgGleam', () => { if (swept > 1.15) swept = 0; });
let dark = false; V.theme = () => { dark = document.getElementById('wheel').classList.contains('dark'); pale.set(getComputedStyle(document.getElementById('wheel')).backgroundColor); S.fog.color.copy(pale); S.fog.near = dark ? 15 : 13; S.fog.far = dark ? 60 : 48; glow.material.blending = dark ? T.AdditiveBlending : T.NormalBlending; glow.material.needsUpdate = true; V.wake(); }; V.theme();
const rnd = i => { const x = Math.sin(i * 91.7 + 4.1) * 4375.5; return x - Math.floor(x); };
const items = V.ids.map((id, i) => {
  const [a, , o, n] = V.skin[i], g = new T.Group(), turn = new T.Group(), std = (c, m = .1, ro = .45) => new T.MeshStandardMaterial({color: c, metalness: m, roughness: ro});
  const d = new T.Mesh(disc, std(a)); d.position.y = -.1; const A = new T.Mesh(ringA, std(o, .35, .3)), B = new T.Mesh(ringB, std(n, .2, .4)), f = new T.Mesh(flat, new T.MeshBasicMaterial({map: shade, transparent: true, depthWrite: false})); f.position.y = .006; f.scale.setScalar(.94);
  const u = new T.Mesh(under, new T.MeshBasicMaterial({map: shade, transparent: true, depthWrite: false, opacity: .5})); u.position.y = -.62; g.add(d, A, B, f, u, turn); g.visible = false; S.add(g);
  const e = document.createElement('div'); e.className = 'nm'; e.innerHTML = '<i></i><span></span>'; e.lastChild.textContent = V.names[i]; tags.append(e);
  return {id, i, g, turn, e, yaw: .5 + rnd(i) * .5, ph: rnd(i + 50) * 6.3, pop: 0, up: 0, r: 99, state: 0};
});
// ---------- light copies of the machines, fetched only when they come near ----------
function build(j) {
  const s = atob(j.d), u = new Uint8Array(s.length); for (let k = 0; k < s.length; k++) u[k] = s.charCodeAt(k);
  const n = j.n, P = new Int16Array(u.buffer, 0, n * 3), C = u.subarray(n * 6, n * 10), I = new Uint16Array(u.buffer.slice(n * 10)), F = I.length / 3;
  const [hx, hy, hz] = j.h, k = Math.min((1.66 + .5 * (1 - Math.min(hx, hz) / Math.max(hx, hz))) / Math.hypot(hx, hz), 1.08 / hy) / 32000, fn = new Float32Array(F * 3), ar = new Float32Array(F), first = new Int32Array(n + 1);
  for (let f = 0; f < F; f++) { const [a, b, c] = [I[f * 3] * 3, I[f * 3 + 1] * 3, I[f * 3 + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1; fn[f * 3] = x / l; fn[f * 3 + 1] = y / l; fn[f * 3 + 2] = z / l; ar[f] = l; }
  for (let q = 0; q < I.length; q++) first[I[q] + 1]++; for (let q = 0; q < n; q++) first[q + 1] += first[q]; const at = first.slice(), use = new Int32Array(I.length); for (let q = 0; q < I.length; q++) use[at[I[q]]++] = q / 3 | 0;
  const pos = new Float32Array(I.length * 3), nor = new Float32Array(I.length * 3), col = new Uint8Array(I.length * 4), lin = new Uint8Array(256); for (let q = 0; q < 256; q++) lin[q] = Math.round(Math.pow(q / 255, 2.2) * 255);
  for (let q = 0; q < I.length; q++) { const v = I[q], f = (q / 3 | 0) * 3; let x = 0, y = 0, z = 0; for (let w = first[v]; w < first[v + 1]; w++) { const h = use[w] * 3; if (fn[h] * fn[f] + fn[h + 1] * fn[f + 1] + fn[h + 2] * fn[f + 2] > .8) { const a = ar[use[w]]; x += fn[h] * a; y += fn[h + 1] * a; z += fn[h + 2] * a; } } const l = Math.hypot(x, y, z) || 1; pos.set([P[v * 3] * k, (P[v * 3 + 1] + hy * 32000) * k, P[v * 3 + 2] * k], q * 3); nor.set([x / l, y / l, z / l], q * 3); col.set([lin[C[v * 4]], lin[C[v * 4 + 1]], lin[C[v * 4 + 2]], C[v * 4 + 3]], q * 4); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(nor, 3)); g.setAttribute('color', new T.BufferAttribute(col, 4, true)); return new T.Mesh(g, paint);
}
let busy = false; const stand = (o, j) => { const m = build(j); m.position.y = .012; o.turn.add(m); return m; };
const load = async o => { busy = true; o.state = 1; try { const q = await fetch('m3/' + o.id + '.json'); if (!q.ok) throw q.status; o.m = stand(o, await q.json()); o.state = 2; } catch (e) { o.state = 0; o.bad = (o.bad || 0) + 1; } busy = false; V.wake(); };
fetch('m3/far.json').then(q => q.json()).then(async j => { for (const o of [...items].sort((a, b) => Math.abs(a.r) - Math.abs(b.r))) { o.f = stand(o, j[o.id]); V.wake(); await new Promise(k => setTimeout(k, 30)); } }).catch(e => console.warn('far machines', e)); // small copies for the ones in the distance
// ---------- draw ----------
let W = 0, H = 0, clock = 0, track = 0; const size = () => { W = box.clientWidth; H = box.clientHeight; if (!W || !H) return; r.setSize(W, H, false); cam.aspect = W / H; const k = Math.max(.97, .84 / cam.aspect); cam.position.set(0, 4.5 * k, 9.1 * k); cam.lookAt(0, 1.2, 0); track = 0; cam.updateProjectionMatrix(); V.wake(); }; new ResizeObserver(size).observe(box); size();
const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); }, q = new T.Vector3(), px = (x, y, z) => { q.set(x, y, z).project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
// the ring: k = how many places from the front; it closes at the far side, on the horizon
const G = {x: 0, z: 0}, place = (k, n) => { const u = k / (n / 2), a = Math.PI * 1.9 * u / (1 + .9 * Math.abs(u)); return [Math.sin(a) * G.x, (1 - Math.cos(a)) / 2, -(1 - Math.cos(a)) / 2 * G.z]; };
const road = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({color: '#2A63C8', transparent: true, opacity: .5})); S.add(road);
const lift = f => f * .55 - .42;
const lay = n => { const small = Math.min(1, .42 + n / 29); G.x = Math.min(10.5, Math.max(4.7, cam.aspect * 3.5)) * (n < 9 ? .8 : 1); G.z = 25 * small; const pts = []; for (let i = 0; i < 160; i++) { const [x, f, z] = place((i / 160 - .5) * n, n); pts.push(new T.Vector3(x, lift(f), z)); } road.geometry.dispose(); road.geometry = new T.TubeGeometry(new T.CatmullRomCurve3(pts, true), 240, .03, 5, true); const hx = (G.x - 1.22) * .64; seal.scale.set(hx, 1.5, Math.min(hx * 3.1, (G.z / 2 - 1.5) * .66)); seal.position.set(0, -.62, -G.z / 2 - (n < 9 ? .3 : 1.3)); floor.scale.set(G.x - .9, 1, G.z / 2 - 1); floor.position.set(0, -.66, -G.z / 2 - .3); track = n; };
let slow = 0;
V.draw = (sv, dt, list, need, still, grow) => {
  slow = dt > .034 ? slow + 1 : Math.max(0, slow - 1); if (slow > 14 && r.getPixelRatio() > .9) { r.setPixelRatio(Math.max(.9, r.getPixelRatio() * .8)); size(); slow = 0; } // before drawing, so a change of size never leaves an empty picture
  if (!W) return; clock += still ? 0 : dt; const n = list.length; if (track !== n) lay(n);
  swept += dt / 1.5; wave.value = still ? -9 : -1.35 + 2.7 * Math.min(1, swept);
  let front = 0, fx = 0, fy = 0, fz = 0;
  for (const o of items) {
    const p = list.indexOf(o.i); let k = p < 0 ? 99 : ((p - sv) % n + n) % n; if (p >= 0 && k > n / 2) k -= n; o.r = k; const a = Math.abs(k), want = p < 0 ? 0 : 1; o.pop += (want - o.pop) * (still ? 1 : 1 - Math.exp(-dt * 6));
    o.g.visible = p >= 0; if (p < 0) { o.e.style.opacity = 0; continue; }
    const f = 1 - smooth(a), out = 1 - f, [x, d, zz] = place(k, n), z = Math.max(.001, o.pop);
    o.g.position.set(x, lift(d) + .42 * f + out * .42 + Math.sin(clock * .9 + o.ph) * .07 * (.35 + out), zz); const beat = smooth(1 - a * 1.25), big = .68 + (.17 + (cam.aspect < 1.5 ? .7 : .8) * grow) * beat; o.g.scale.setScalar(z * big); if (beat > front) { front = beat; fx = x; fy = o.g.position.y; fz = zz; } // grows as it reaches the front, shrinks as it leaves
    if (!still) o.yaw += dt * (f * .5 + out * .42 * Math.cos(clock * .75 + o.ph)); o.turn.rotation.y = o.yaw;
    if (o.m || o.f) { o.up += (1 - o.up) * (still ? 1 : 1 - Math.exp(-dt * 5)); const near = o.m && (a < 2.4 || !o.f); if (o.m) { o.m.visible = near; o.m.scale.setScalar(Math.max(.001, o.up)); } if (o.f) { o.f.visible = !near; o.f.scale.setScalar(Math.max(.001, o.up)); } }
    const [tx, ty] = px(o.g.position.x, o.g.position.y - .34, o.g.position.z + 1.2), num = need.indexOf(o.id), w = o.e.offsetWidth / 2 + 4, side = Math.min(W - w, Math.max(w, tx));
    o.e.style.transform = `translate(-50%,0) translate(${side.toFixed(1)}px,${ty.toFixed(1)}px)`; o.e.style.opacity = (smooth((a - .8) / .2) * smooth((1.6 - a) / .4) * z).toFixed(2); if (o.num !== num) { o.num = num; o.e.firstChild.textContent = num < 0 ? '' : num + 1; }
  }
  front *= .35 + .65 * grow; spot.intensity = front * (dark ? 5.5 : 3.2); spot.target.position.set(fx, .5, fz); glow.position.set(fx, fy - .16, fz); glow.scale.setScalar((.95 + (cam.aspect < 1.5 ? .6 : .68) * grow) * (1 + (still ? 0 : .025 * Math.sin(clock * 2.6)))); glow.material.opacity = front;
  if (!busy) { const o = items.filter(o => !o.state && (o.bad || 0) < 3 && Math.abs(o.r) < 2.6).sort((a, b) => Math.abs(a.r) - Math.abs(b.r))[0]; if (o) load(o); }
  r.render(S, cam);
};
const ray = new T.Raycaster(), ball = new T.Sphere();
V.hit = (x, y) => { const b = box.getBoundingClientRect(); ray.setFromCamera(new T.Vector2((x - b.left) / W * 2 - 1, 1 - (y - b.top) / H * 2), cam); let best = null, d = 1e9; for (const o of items) { if (!o.g.visible) continue; ball.set(q.copy(o.g.position).setY(o.g.position.y + .5), 1.5 * o.g.scale.x); const h = ray.ray.intersectSphere(ball, new T.Vector3()); if (h && h.distanceTo(cam.position) < d) { d = h.distanceTo(cam.position); best = o; } } return best && {i: best.i, r: best.r}; };
V.box = () => { const b = box.getBoundingClientRect(), [x0] = px(-1.5, 0, 0), [x1] = px(1.5, 0, 0), y0 = px(0, 2, 0)[1], y1 = px(0, -.2, 1.5)[1]; return {left: b.left + x0, right: b.left + x1, top: b.top + y0, bottom: b.top + y1}; };
V.items = items; box.classList.add('live'); V.wake();
