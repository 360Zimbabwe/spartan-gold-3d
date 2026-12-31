{
const $ = i => document.getElementById(i), home = $('home'), stage = $('stage'), pin = $('pin');
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t, seg = (v, a, b) => ease(cl((v - a) / (b - a)));
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const INK = '#132331', BLUE = '#2A63C8', TEAL = '#189CB4', SLATE = '#33475B', GOLD = '#F2B632', WHITE = '#FFFFFF';
const on = c => c === BLUE || c === SLATE ? WHITE : INK;
const GV = window.GV = {lat: -30, lon: 20, D: 4, ox: 0, oy: .4, z: 0, draw: 0, land: 1, hand: false, live: true, dirty: 1, calm: calm.matches}; // read by globe.js

// ---------- machines ---------- [step, colour, [id, name, line]]
const STEPS = [
 ['Crush', BLUE, [['crush', 'Crushing circuit', 'Feeder, crusher, conveyors and screen working as one line.'], ['jaw', 'Jaw crusher', 'The first crush, for the biggest rocks.'], ['hammer', 'Hammer mill', 'Fast swinging hammers for fine crushing.']]],
 ['Mill', TEAL, [['round', 'Round mill', 'Heavy rollers grinding in a wet pan.'], ['stamp', 'Stamp mill', 'Stamps lifted and dropped on the ore.'], ['ball', 'Ball mill', 'Steel balls tumbling in a turning drum.'], ['hydro', 'Hydrosluice section', 'Water jets that turn an old dump into slurry.']]],
 ['Catch', SLATE, [['cip', 'CIP / CIL plant', 'Complete plants up to 1,200 tons a day.'], ['pachuka', 'Small pachuka CIP', '20 to 40 tons a day, for small scale miners.'], ['vat', 'Vat leach tanks', 'Solution draining slowly through ore beds.']]],
 ['Pour', GOLD, [['boiler', 'Elution boilers', 'A pair of 600 kg boilers.'], ['elution', 'Elution plant', 'The full gold stripping circuit.'], ['tilt', '10 kg tilt furnace', 'Electric melting that tilts to pour.'], ['smelt', 'Smelting plant', 'Drying, fluxing, melting and pouring.']]],
 ['Support', WHITE, [['fuel', 'Fuel storage tanks', 'Above ground and underground.'], ['shed', 'Sheds and warehouses', 'Steel portal frame buildings.'], ['shop', 'Plate rolling and CNC plasma', 'Rolls plate up to 35 mm and cuts agitator blades.']]]];
const ALL = STEPS.flatMap(s => s[2]), BY = Object.fromEntries(ALL.map(m => [m[0], m]));

// ---------- projects, from the 2026 company profile ---------- ll: pins, [lat, lon, label, x, y offset, left side]
const FS = 'Fix and supply';
const P = [
 {big: '1,200', at: 'Mumbwa', type: 'CIL plant', where: 'Mumbwa, Zambia', done: 'November 2024', st: 'Offline, dump completed', sup: 'Crushing circuit, hydrosluice section, milling and classification, flow meter', ref: 'Ishmael Sakala', fly: ['hydro', 'crush', 'ball', 'cip'], ll: [[-14.98, 27.06, 'Mumbwa', 10, -10]]},
 {big: '500', at: 'Chakari', type: 'CIL plant', where: 'Chakari, Zimbabwe', done: 'March 2026', st: 'Running', sup: 'Crushing circuit, hydrosluice section, milling and classification, flow meter', ref: 'Desire Munatswa', fly: ['crush', 'hydro', 'ball', 'cip'], ll: [[-18.06, 29.89, 'Chakari', -9, -24, 1]]},
 {big: '300', at: 'Kwekwe', type: 'CIP plant', where: 'Hunters, Kwekwe', done: 'September 2026', st: 'Being commissioned', sup: 'Crushing circuit, CIP plant', ref: 'Mr Gerald', fly: ['crush', 'cip'], ll: [[-18.93, 29.81, 'Kwekwe', -10, -10, 1]]},
 {big: '200', at: 'Mazoe', type: 'CIP plant', where: 'Jumbo Mine, Mazoe', done: 'March 2023', st: 'Running, three years on', sup: '2 leach tanks, 6 carbon tanks, 2 ball mills', ref: 'Brain Bangira', fly: ['ball', 'cip'], ll: [[-17.47, 30.93, 'Mazoe', -8, -24, 1]]},
 {big: '120', at: 'Chegutu', type: 'CIP plant', where: 'Pickstone, Chegutu', done: 'September 2026', st: 'Running', sup: FS, ref: 'Marvin Mukamba', fly: ['cip'], ll: [[-18.16, 30.2, 'Chegutu', 6, 4]]},
 {big: '120', at: 'May 2026', type: 'CIP plant', where: 'Private client, Zimbabwe', done: 'May 2026', st: 'Running', sup: FS, ref: 'Audrey', fly: ['cip'], ll: []},
 {big: '70', at: 'Makaha', type: 'CIP plant', where: 'Makaha, Zimbabwe', done: 'September 2024', st: 'Running', sup: FS, fly: ['cip'], ll: [[-17.29, 32.6, 'Makaha', -8, -24, 1]]},
 {big: '20-40', at: 'Small scale', type: 'Pachuka CIP plants', where: 'Mazoe, Filabusi, Gwanda, Kwekwe', done: 'Several plants', st: 'Completed and run', sup: 'Pachuka CIP plants for small scale miners', ref: 'Mr Chaka, Isheunopa Mine', fly: ['pachuka'], ll: [[-20.53, 29.28, 'Filabusi', 9, -14], [-20.94, 29.0, 'Gwanda', -9, 0, 1]]},
 {big: '600 kg', unit: 'boilers, a pair', at: 'Redwing', type: 'Elution boilers', where: 'Redwing Mine', done: 'Supplied and installed', st: '', sup: '2 x 600 kg elution boilers', fly: ['boiler'], ll: [[-18.77, 32.68, 'Redwing', -9, 2, 1]]},
 {big: '10 kg', unit: 'furnace', at: 'Queens', type: 'Electric tilt furnace', where: 'Queens Mine, Bulawayo', done: 'December 2021', st: '', sup: '10 kg electric furnace with tilt function', fly: ['tilt'], ll: [[-19.75, 28.75, 'Queens Mine', -9, -10, 1]]}];
const tons = p => `<div class="big">${p.big}<small>${p.unit || 'tons a day'}</small></div>`;
$('pins').innerHTML = P.map((p, i) => p.ll.map(l => `<button class="pin${l[5] ? ' l' : ''}" data-i="${i}" data-la="${l[0]}" data-lo="${l[1]}" style="--x:${l[3]}px;--y:${l[4]}px" aria-label="${l[2]}, ${p.type}"><span>${l[2]}</span></button>`).join('')).join('') + '<div class="pin hq" data-la="-17.83" data-lo="31.05" style="--x:9px;--y:-9px"><span>Harare</span></div>' + [['Zimbabwe', -19, 29.8, 1], ['Zambia', -13.4, 27.6, 1], ['Tanzania', -6.3, 34.9], ['Mozambique', -17.3, 37], ['Mali', 15, -4]].map(c => `<button class="ctry${c[3] ? ' l' : ''}" data-c="${c[0]}" data-la="${c[1]}" data-lo="${c[2]}"><span>${c[0]}</span></button>`).join('');
$('tanks').innerHTML = P.map((p, i) => `<button class="tk" data-i="${i}" aria-pressed="false" aria-label="${p.big} ${p.unit || 'tons a day'}, ${p.at}"><img ${i < 8 ? `src="tank/p${i + 1}.webp"` : `class="t" src="ph/p${i + 1}.jpg"`} alt="">${p.at}</button>`).join('');
let now = -1;
function pick(i) {
  now = i; const p = P[i];
  $('card').innerHTML = `<button class="p" data-d="${i}" aria-label="Open the photo and details"><img src="ph/p${i + 1}.jpg" alt="${p.type}, ${p.where}"></button><div class="b">${tons(p)}<p><b>${p.type}, ${p.where}</b></p><p class="st">${[p.done, p.st].filter(Boolean).join('. ')}</p><div class="rw"><button class="btn" data-p="${i}">Fly through</button><button class="btn b" data-d="${i}">Details</button></div></div>`;
  document.querySelectorAll('.pin[data-i]').forEach(e => e.classList.toggle('sel', +e.dataset.i === i || i === 7 && ['Mazoe', 'Kwekwe'].includes(e.textContent)));
  document.querySelectorAll('.tk').forEach((e, j) => { e.setAttribute('aria-pressed', j === i); if (j === i) { const b = $('tanks'); b.scrollTo({left: e.offsetLeft - b.offsetLeft - b.clientWidth / 2 + e.clientWidth / 2, behavior: calm.matches ? 'auto' : 'smooth'}); } });
  draw();
}
function details(i) {
  const p = P[i], rows = [['What', p.type], ['Where', p.where], ['When', p.done], ['Status', p.st], ['Supplied', p.sup], ['Client reference', p.ref]].filter(r => r[1]);
  $('dlg').innerHTML = `<div><button class="x" aria-label="Close details">×</button><img src="ph/p${i + 1}.jpg" alt="${p.type}, ${p.where}"><div class="b">${tons(p)}<dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><button class="btn" data-p="${i}">Fly through the machines</button></div></div>`; $('dlg').hidden = false; $('dlg').querySelector('.x').focus();
}
$('dlg').addEventListener('click', e => { if (e.target === $('dlg') || e.target.closest('.x')) $('dlg').hidden = true; });
const flyP = i => fly(P[i].fly, 0, P[i]);

// ---------- globe, then map ----------
let W = 0, H = 0, wide = true;
function size() { if (!home.clientHeight) return; W = pin.clientWidth; H = home.clientHeight; wide = W > 820; stage.style.height = H * 2.9 + 'px'; draw(); }
function draw() {
  if (!H || home.hidden) return;
  const u = cl((home.scrollTop - stage.offsetTop) / (1.5 * H)), a = seg(u, 0, .38), b = seg(u, .34, .92), T15 = .26795;
  const D = rpx => 1 / Math.sin(Math.atan(rpx * 2 * T15 / H));
  // opening: planet rising from the bottom edge
  const heroB = $('hero').offsetTop + $('hero').offsetHeight, r0 = wide ? Math.min(H * .27, W * .17) : Math.max(96, Math.min(W * .42, (H - heroB - 40) * .5)), c0 = wide ? H * .56 : heroB + (H - heroB) * .5, top0 = c0 - r0;
  // Africa
  const rb = $('reach').offsetTop + $('reach').offsetHeight, r1 = wide ? Math.min(H * .5, W * .3) : (H - rb) * .62, c1 = wide ? H * .52 : rb + r1 + 14;
  // Zimbabwe, in the space the card leaves free
  const dk = $('dock'), zw = wide ? W - dk.offsetWidth - parseFloat(getComputedStyle(dk).right) : W, zh = wide ? H : H - dk.offsetHeight, far = now === 0, span = far ? 10.6 : 7.9, k = Math.min(zw / 1.02, zh * .95), d2 = 1 + span * Math.PI / 180 * H / (2 * T15 * k);
  const f = [lerp(-14, -4, a), lerp(20, wide ? 17 : 21, a), lerp(D(r0), D(r1), a), 0, lerp(c0 / H - .5, c1 / H - .5, a)], g = [far ? -17.4 : -18.95, far ? 29.7 : 29.45, d2, (zw / 2 - W / 2) / W, (zh / 2 - H / 2) / H + (wide ? 0 : .012)];
  if (X.on) return handDraw();
  GV.hand = false; GV.land = Math.max(0, 1 - b * 1.25); GV.lat = lerp(f[0], g[0], b) + X.offLat; GV.lon = lerp(f[1], g[1], b) + X.off; GV.D = 1 + Math.exp(lerp(Math.log(f[2] - 1), Math.log(g[2] - 1), b)); GV.ox = lerp(wide ? lerp(.25, .2, a) : 0, g[3], b); GV.oy = lerp(f[4], g[4], b); GV.z = b; GV.draw = Math.max(entered ? .62 : 0, a); GV.calm = calm.matches; GV.dirty = 1;
  const fade = (e, o, y) => { e.style.opacity = o; e.style.visibility = o > .02 ? 'visible' : 'hidden'; e.style.transform = `translateY(${y}px)`; };
  const h = 1 - seg(u, .03, .2); fade($('hero'), h, (h - 1) * 40); const rr = seg(u, .22, .33) * (1 - seg(u, .45, .56)); fade($('reach'), rr, (1 - rr) * 24); const dd = seg(u, .74, .92); fade(dk, dd, (1 - dd) * 60);
  $('flare').style.opacity = 1 - a; $('flare').style.left = (W / 2 + (wide ? .25 * W : 0) + r0 * .64) + 'px'; $('flare').style.top = (c0 - r0 * .77) + 'px'; $('ball').style.top = (wide ? c0 - r0 : top0) + 'px';
  document.querySelectorAll('.ctry').forEach(e => e.classList.toggle('show', rr > .5)); document.querySelectorAll('.pin').forEach(e => e.classList.toggle('show', u > .86));
  // on the way down every touch on the globe scrolls (and so zooms); once the map has arrived the same touch moves the map
  { const past = home.scrollTop - stage.offsetTop, on = u > .9 && past < 2 * H; pin.classList.toggle('free', on); $('grab').style.cssText = on ? `display:block;width:${zw}px;height:${zh}px` : ''; }
  $('dn').classList.toggle('no', u > .54); $('dn').classList.toggle('sm', u > .15);
  $('mv').classList.toggle('show', dd > .9); $('mv').style.bottom = (wide ? 24 : dk.offsetHeight + 10) + 'px';
  $('cb').classList.toggle('up', !wide && u > .22 && home.scrollTop < stage.offsetHeight - H * .6);
  GV.live = $('fly').hidden && home.scrollTop < stage.offsetHeight;
}

// ---------- hands on: slide to turn, pinch to zoom, tap a country to fly there ----------
const CT = {
 'All Africa': {lat: 2, lon: 20, span: 0, txt: 'Gold lines run from the Harare workshop to the countries Spartan has worked in or supplied.'},
 Zimbabwe: {lat: -19, lon: 29.4, span: 8.4, txt: 'Home of the workshop, with over 40 employees. Tap a gold pin to open a project.'},
 Zambia: {lat: -13.6, lon: 27.9, span: 14, txt: '20 employees, and the 1,200 tons a day CIL plant at Mumbwa.', b: ['See Mumbwa', 'data-d="0"']},
 Tanzania: {lat: -6.3, lon: 34.9, span: 13.5, txt: 'A team of 3 on the ground.', b: ['Call the team', 'href="tel:+255760017648"', '+255 760 017 648']},
 Mozambique: {lat: -18.4, lon: 35.8, span: 19, txt: 'Elution boilers supplied.', b: ['Fly through a boiler', 'data-fly="boiler"']},
 Mali: {lat: 17, lon: -4, span: 20, txt: 'Elution boilers supplied, the furthest from home.', b: ['Fly through a boiler', 'data-fly="boiler"']}};
const X = {on: false, lat: 0, lon: 0, D: 3, off: 0, offLat: 0, v: 0, vl: 0, t: 0, was: '', busy: 0};
const wrap = d => ((d + 180) % 360 + 360) % 360 - 180;
function handDraw() {
  const ph = $('xb').offsetHeight; $('zi').parentNode.style.bottom = $('xn').style.bottom = (wide ? 24 : ph - 4) + 'px'; const z = cl(1 - (X.D - 1.35) / .75);
  X.D = cl(X.D, 1.09, 7);
  Object.assign(GV, {hand: true, lat: X.lat, lon: X.lon, D: X.D, ox: 0, oy: -(wide ? 0 : ph) / 2 / H, z: ease(z), land: lerp(1, .26, z), draw: 1, dirty: 1, live: $('fly').hidden});
  for (const e of [$('hero'), $('reach'), $('dock')]) { e.style.opacity = 0; e.style.visibility = 'hidden'; } $('flare').style.opacity = 0;
  document.querySelectorAll('.ctry').forEach(e => e.classList.toggle('show', X.D > 1.5)); document.querySelectorAll('.pin').forEach(e => e.classList.toggle('show', X.D < 1.62));
}
const perPx = () => 2 * (GV.D - 1) * .26795 / H * 57.3;
const fitD = c => c.span ? 1 + c.span * Math.PI / 180 * H / (2 * .26795 * Math.min(W, H - (wide ? 40 : $('xb').offsetHeight + 30))) : 1 / Math.sin(Math.atan((wide ? .44 * H : Math.min(W * .62, (H - $('xb').offsetHeight) * .47)) * 2 * .26795 / H));
function say2(n) { X.was = n; const c = CT[n]; $('xi').innerHTML = `<b>${n}</b><p>${c.txt}</p>` + (c.b ? c.b[1].startsWith('href') ? `<a class="btn" ${c.b[1]}>${c.b[2]}</a>` : `<button class="btn" ${c.b[1]}>${c.b[0]}</button>` : ''); [...$('xc').children].forEach(b => b.setAttribute('aria-pressed', b.dataset.c === n)); const s = $('xc').querySelector('[aria-pressed=true]'); if (s) $('xc').scrollTo({left: s.offsetLeft - $('xc').clientWidth / 2 + s.clientWidth / 2, behavior: calm.matches ? 'auto' : 'smooth'}); }
function flyTo(n) { X.busy = performance.now() + 3200; // glide across, pulling back in the middle of a long hop
  const c = CT[n]; say2(n); X.v = X.vl = 0; const a = {lat: wrap(X.lat), lon: X.lon, D: X.D}, dl = wrap(c.lon - a.lon), D = fitD(c), far = Math.hypot(dl, c.lat - a.lat), id = ++X.t, ms = calm.matches ? 1 : 900 + Math.min(1500, far * 24), up = Math.max(0, Math.min(1.5, far / 26) - Math.max(a.D, D) + 1), t0 = performance.now();
  const f = now => { if (id !== X.t || !X.on) return; const p = cl((now - t0) / ms), e = ease(p); X.lat = lerp(a.lat, c.lat, e); X.lon = a.lon + dl * e; X.D = 1 + Math.exp(lerp(Math.log(a.D - 1), Math.log(D - 1), e)) + Math.sin(p * Math.PI) * up; handDraw(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f);
}
function hands(n) {
  if (!X.on) { X.on = true; $('xh').style.opacity = 1; $('xh').textContent = matchMedia('(hover: hover)').matches ? 'Drag to turn. Scroll to zoom.' : 'Slide to turn. Pinch to zoom.'; X.lat = GV.lat; X.lon = GV.lon; X.D = GV.D; X.off = X.offLat = 0; home.style.overflow = 'hidden'; pin.classList.add('hand'); $('xp').hidden = false; $('grab').style.cssText = ''; $('dn').classList.add('no'); $('cb').hidden = true; $('mv').classList.remove('show'); }
  if (n) flyTo(n); else { say2(GV.D < 1.62 ? 'Zimbabwe' : 'All Africa'); handDraw(); }
}
function handsOff() { if (!X.on) return; X.on = false; X.t++; X.v = X.vl = 0; X.lon = wrap(X.lon); X.lat = wrap(X.lat); home.style.overflow = ''; pin.classList.remove('hand'); $('xp').hidden = true; $('cb').hidden = false; GV.soft = performance.now() + 900; draw(); }
$('xc').innerHTML = Object.keys(CT).map(n => `<button data-c="${n}">${n}</button>`).join('');
$('xd').onclick = handsOff; $('xn').onclick = () => { handsOff(); $('do').scrollIntoView({behavior: calm.matches ? 'auto' : 'smooth'}); }; $('dn').onclick = () => home.scrollTo({top: H * (home.scrollTop < H * .4 ? .72 : 1.6), behavior: calm.matches ? 'auto' : 'smooth'});
const zoom = k => { X.t++; const D = cl(1 + (X.D - 1) * k, 1.09, 7), a = X.D, t0 = performance.now(), id = X.t, f = now => { if (id !== X.t) return; const p = cl((now - t0) / 260); X.D = lerp(a, D, ease(p)); handDraw(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
$('zi').onclick = () => zoom(.62); $('zo').onclick = () => zoom(1.6);
{ const F = new Map(); let free = false, take = false, gap = 0, moved = false, mode = 0, sx = 0, sy = 0, lt = 0, run = 0;
  const near = () => { if (X.D > 1.95) return 'All Africa'; let b = '', m = 1e9; for (const n in CT) if (CT[n].span) { const c = CT[n], d = Math.hypot(wrap(c.lon - X.lon) * .95, wrap(c.lat - X.lat)) / c.span; if (d < m) { m = d; b = n; } } return m < .8 ? b : ''; };
  const settle = () => { if (performance.now() < X.busy) return; const n = near(); if (n && n !== X.was) say2(n); };
  const glide = () => { run = 0; if (F.size) return; X.v *= .92; X.vl *= .92; if (X.on) { X.lon += X.v; X.lat += X.vl; handDraw(); } else { X.off += X.v; X.offLat += X.vl; draw(); } if (Math.abs(X.v) + Math.abs(X.vl) > .01) run = requestAnimationFrame(glide); else if (X.on) settle(); };
  pin.addEventListener('pointerdown', e => { if (e.target.closest('#dock,#xb,.zm,#xd,#mv,#hero .btn,#reach .btn')) return; F.set(e.pointerId, [e.clientX, e.clientY]); X.t++; X.busy = 0; X.v = X.vl = 0; if (F.size === 1) { moved = false; mode = X.on ? 1 : 0; free = e.pointerType === 'mouse'; take = !X.on && pin.classList.contains('free') && !!e.target.closest('#grab,.pin'); sx = e.clientX; sy = e.clientY; lt = performance.now(); } if (F.size === 2) { const [a, b] = [...F.values()]; gap = Math.hypot(a[0] - b[0], a[1] - b[1]); moved = true; if (!X.on) hands(); mode = 1; } });
  addEventListener('pointermove', e => {
    const o = F.get(e.pointerId); if (!o) return; let dx = e.clientX - o[0], dy = e.clientY - o[1];
    if (!moved) { const ax = Math.abs(e.clientX - sx), ay = Math.abs(e.clientY - sy); if (Math.max(ax, ay) < 7) return; moved = true; if (X.on) $('xh').style.opacity = 0; if (take) { take = false; hands(); mode = 1; } else if (!X.on && !free) { F.delete(e.pointerId); return; } }
    F.set(e.pointerId, [e.clientX, e.clientY]); const k = perPx() / F.size, dt = Math.max(8, performance.now() - lt); lt = performance.now();
    if (F.size === 2) { const [a, b] = [...F.values()], g = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap > 10 && g > 10) X.D = 1 + (X.D - 1) * gap / g; gap = g; }
    const cs = Math.cos((X.on ? X.lat : GV.lat) * Math.PI / 180), sl = dx * k / ((cs < 0 ? -1 : 1) * Math.max(.35, Math.abs(cs)));
    if (X.on) { X.lon -= sl; X.lat += dy * k; X.v = -sl * 16 / dt; X.vl = dy * k * 16 / dt; handDraw(); } else { X.off -= sl; X.v = -sl * 16 / dt; if (free) { X.offLat += dy * k; X.vl = dy * k * 16 / dt; } req(); }
  });
  const end = e => { if (!F.delete(e.pointerId)) return; if (F.size) { X.v = X.vl = 0; return; } if (performance.now() - lt > 90) X.v = X.vl = 0; if (moved && !run) run = requestAnimationFrame(glide); };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  pin.addEventListener('click', e => { if (moved && !e.target.closest('#dock,#xb,.zm,#xd,#mv,.btn')) { e.stopPropagation(); e.preventDefault(); } moved = false; }, true);
  pin.addEventListener('touchmove', e => { if (X.on && !e.target.closest('#xc') || e.touches.length > 1) e.preventDefault(); }, {passive: false});
  pin.addEventListener('wheel', e => { if (!X.on || e.target.closest('#xb')) return; e.preventDefault(); X.t++; X.D = 1 + (X.D - 1) * Math.exp(cl(e.deltaY, -120, 120) * .0022); handDraw(); clearTimeout(lt); settle(); }, {passive: false});
  addEventListener('keydown', e => { if (!X.on || !$('dlg').hidden || !$('fly').hidden) return; const s = perPx() * 60, K = {ArrowLeft: [-s, 0], ArrowRight: [s, 0], ArrowUp: [0, s], ArrowDown: [0, -s]}[e.key]; if (K) { X.lon += K[0]; X.lat += K[1]; X.t++; handDraw(); } else if (e.key === '+' || e.key === '=') zoom(.62); else if (e.key === '-') zoom(1.6); });
  let ly = 0; home.addEventListener('scroll', () => { const d = Math.abs(home.scrollTop - ly); ly = home.scrollTop; if (entered && !X.on && (X.off || X.offLat)) { X.vl = 0; X.offLat = wrap(X.offLat) * Math.max(0, 1 - d / 160); if (Math.abs(X.offLat) < .1) X.offLat = 0; X.v = 0; X.off = wrap(X.off) * Math.max(0, 1 - d / 160); if (Math.abs(X.off) < .1) X.off = 0; } }, {passive: true});
  // opening spin: Africa turns into view
  if (X.off) { const t0 = performance.now(), f = now => { if (F.size || X.on || home.scrollTop > 40) { if (!F.size) X.off = 0; return; } const p = cl((now - t0) / 2600); X.off = -70 * Math.pow(1 - p, 3); draw(); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
}
let seen = -1; GV.sync = () => { if (!X.on && home.scrollTop !== seen) { seen = home.scrollTop; draw(); } };
let entered = false, ask = 0; const req = () => { if (!ask) ask = requestAnimationFrame(() => { ask = 0; draw(); }); };
home.addEventListener('scroll', req, {passive: true}); new ResizeObserver(size).observe(home); new ResizeObserver(req).observe($('dock'));
setTimeout(() => { entered = true; req(); }, 900);
if (!calm.matches) document.querySelectorAll('#hero h1 span').forEach((s, i) => { const t = document.createElement('span'); t.append(...s.childNodes); t.style.cssText = 'display:block;margin:0;padding:0;overflow:visible'; s.append(t); t.animate([{transform: 'translateY(110%)'}, {transform: 'none'}], {duration: 900, delay: 120 + i * 130, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards'}); });

// ---------- what we build ----------
$('sect').innerHTML = [['s1', 'Gold processing machinery', 'Crushing, milling, CIP and CIL plants, elution and smelting.'], ['s2', 'Sheds and warehouses', 'Steel frames, roofing and cladding.'], ['s3', 'Fuel tank storage', 'Above ground and underground.']].map(s => `<article><img src="ph/${s[0]}.jpg" alt="" loading="lazy"><div><h3>${s[1]}</h3><p>${s[2]}</p></div></article>`).join('');

// ---------- machine wheel ----------
const M = ALL.length, SL = 360 / M, stepOf = i => STEPS.findIndex(s => s[2].includes(ALL[i]));
const pt = (r, a) => { a = (a - 90) * Math.PI / 180; return (r * Math.cos(a)).toFixed(2) + ' ' + (r * Math.sin(a)).toFixed(2); };
const arc = (r0, r1, a, b) => `M${pt(r1, a)}A${r1} ${r1} 0 0 1 ${pt(r1, b)}L${pt(r0, b)}A${r0} ${r0} 0 0 0 ${pt(r0, a)}Z`;
$('wh').innerHTML = `<g class="rot">${ALL.map((m, i) => { const c = STEPS[stepOf(i)][1]; return `<g role="button" tabindex="0" data-m="${i}" aria-label="${m[1]}"><path class="sg" d="${arc(136, 196, i * SL - SL / 2, i * SL + SL / 2)}" fill="${c}"/><text transform="rotate(${i * SL}) translate(0,-159)" fill="${on(c)}">${i + 1}</text></g>`; }).join('')}</g><path d="M-15 -204H15L0 -181Z" fill="${INK}"/><circle r="133" fill="none" stroke="${INK}" stroke-width="3"/>`;
const rot = $('wh').firstChild; let sel = 0, ang = 0, goal = 0, turning = 0, dragged = false;
$('grp').innerHTML = STEPS.map((s, i) => `<button data-m="${ALL.indexOf(s[2][0])}" style="--c:${s[1]};--t:${on(s[1])}">${s[0]}</button>`).join('');
function info() { const m = ALL[sel], g = stepOf(sel); $('him').src = `img/${m[0]}.jpg`; $('hub').dataset.go = m[0]; $('hub').setAttribute('aria-label', 'Explore the ' + m[1]); $('wi').innerHTML = `<h3>${m[1]}</h3><p>${m[2]}</p><div class="rw"><button class="sq" data-s="-1" aria-label="Previous machine">←</button><button class="btn" data-fly="${m[0]}">Fly through</button><button class="btn b" data-go="${m[0]}">Explore</button><button class="sq" data-s="1" aria-label="Next machine">→</button></div>`; [...$('grp').children].forEach((b, i) => b.setAttribute('aria-pressed', i === g)); }
function turn() { ang += (goal - ang) * (calm.matches ? 1 : .16); if (Math.abs(goal - ang) < .05) { ang = goal; turning = 0; } rot.setAttribute('transform', `rotate(${ang})`); if (turning) requestAnimationFrame(turn); }
function spinTo(i) { i = (i % M + M) % M; let d = (-i * SL - ang) % 360; if (d > 180) d -= 360; if (d < -180) d += 360; goal = ang + d; if (i !== sel || !$('wi').firstChild) { sel = i; info(); } if (!turning) { turning = 1; requestAnimationFrame(turn); } }
{ const dial = $('dial'); let hold = false, a0 = 0, s0 = 0, x0 = 0, y0 = 0; const A = e => { const b = dial.getBoundingClientRect(); return Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) * 180 / Math.PI; };
  dial.addEventListener('pointerdown', e => { if (e.target.closest('#hub')) return; hold = true; dragged = false; a0 = A(e); s0 = ang; x0 = e.clientX; y0 = e.clientY; });
  addEventListener('pointermove', e => { if (!hold) return; if (!dragged && Math.hypot(e.clientX - x0, e.clientY - y0) < 7) return; dragged = true; let d = A(e) - a0; if (d > 180) d -= 360; if (d < -180) d += 360; s0 += d; a0 = A(e); ang = goal = s0; rot.setAttribute('transform', `rotate(${ang})`); const i = ((Math.round(-ang / SL) % M) + M) % M; if (i !== sel) { sel = i; info(); } });
  const up = () => { if (!hold) return; hold = false; if (dragged) { spinTo(sel); setTimeout(() => { dragged = false; }, 60); } }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  dial.addEventListener('keydown', e => { const g = e.target.closest('[data-m]'); if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); spinTo(+g.dataset.m); } if (e.key === 'ArrowRight') spinTo(sel + 1); if (e.key === 'ArrowLeft') spinTo(sel - 1); }); }
spinTo(0);
$('pick').innerHTML = '<option value="home">Back to the site</option>' + STEPS.map(s => `<optgroup label="${s[0]}">` + s[2].map(m => `<option value="${m[0]}">${m[1]}</option>`).join('') + '</optgroup>').join('');

// ---------- people ----------
$('team').innerHTML = [['james', 'James Kinnaird', 'Founding Director'], ['bobby', 'Bobby Kapfumvuti', 'Metallurgist'], ['faro', 'Faro Dube', 'Metallurgist, Plant Operations']].map(p => `<figure><img src="ph/${p[0]}.jpg" alt="${p[1]}" loading="lazy" width="640" height="800"><b>${p[1]}</b><span>${p[2]}</span></figure>`).join('');
const CR = [[40, '+', 'Zimbabwe', BLUE], [20, '', 'Zambia', TEAL], [3, '', 'Tanzania', GOLD]];
$('hats').innerHTML = CR.map(c => `<svg viewBox="0 0 24 18" style="--c:${c[3]}"><path d="M3 13a9 9 0 0 1 6-8.500V9h1.500V2.800h3V9H15V4.500A9 9 0 0 1 21 13zM1 14.300h22V17H1z"/></svg>`.repeat(c[0])).join('');
$('hk').innerHTML = CR.map(c => `<li style="--c:${c[3]}"><i></i><b>${c[0]}${c[1]}</b>${c[2]}</li>`).join('');
{ const h = [...$('hats').children]; new IntersectionObserver((e, ob) => { if (!e[0].isIntersecting) return; ob.disconnect(); if (calm.matches) return h.forEach(x => x.classList.add('on')); let i = 0; const t = setInterval(() => { h[i++].classList.add('on'); [...$('hk').children].forEach((li, j) => { const from = [0, 40, 60][j]; li.children[1].textContent = cl(i - from, 0, CR[j][0]) + (i - from >= CR[j][0] ? CR[j][1] : ''); }); if (i >= h.length) clearInterval(t); }, 32); }, {root: home, threshold: .5}).observe($('hats')); }
$('crewph').innerHTML = [['c1', 'Four men in front of a blue leach tank'], ['c4', 'Two men beside an elution column'], ['c2', 'Three crew members at an elution unit'], ['c3', 'Handshake in front of a tank']].map(c => `<img src="ph/${c[0]}.jpg" alt="${c[1]}" loading="lazy">`).join('');

// ---------- plan a plant ----------
const bf = $('bf');
function label() {
  const raw = 20 * Math.pow(60, $('br').value / 100), t = raw < 100 ? Math.round(raw / 5) * 5 : raw < 400 ? Math.round(raw / 10) * 10 : Math.round(raw / 50) * 50, src = bf.src.value, at = bf.at.value, f = v => Math.round(v).toLocaleString('en');
  const L = [src === 'dump' ? 'hydro' : t >= 100 ? 'crush' : 'jaw', 'ball', t <= 40 ? 'pachuka' : 'cip', 'boiler'], nm = i => i === 'cip' ? (t >= 500 ? 'CIL plant' : 'CIP plant') : BY[i][1], text = `Hello Spartan Gold, I am planning a plant.\nSize: ${f(t)} tons of ore a day\nFeed: ${src === 'dump' ? 'old dump' : 'hard rock'}\nCountry: ${at}\nLine-up: ${L.map(nm).join(', ')}`;
  $('bt').textContent = f(t);
  $('label').innerHTML = `<h3>A likely line-up</h3><ul id="lm">${L.map(i => `<li><img src="img/${i}.jpg" alt="">${nm(i)}</li>`).join('')}</ul><div class="fig"><div><b>${t / 24 < 10 ? (t / 24).toFixed(1) : f(t / 24)}</b>tons an hour</div><div><b>${f(t * 30)}</b>tons in 30 days</div></div><p>At full rate with no stops. A starting point, not a quote.</p><div class="rw"><a class="btn" style="display:flex;align-items:center;text-decoration:none" target="_blank" rel="noopener" href="https://wa.me/263774389788?text=${encodeURIComponent(text)}">Send on WhatsApp</a><button class="btn b" type="button" id="cp">Copy</button></div>`;
  $('cp').onclick = e => { const b = e.target; navigator.clipboard.writeText(text).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Not allowed here'; }); };
}
bf.addEventListener('input', label); bf.addEventListener('submit', e => e.preventDefault()); label();

// ---------- moving between views ----------
// One shared player for the recorded narration, unlocked by the first tap so phones allow it to play.
const vo = window.sgVoice = new Audio();
addEventListener('click', () => { if (vo.src) return; vo.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='; vo.play().catch(() => {}); }, {once: true, capture: true});
const mkFrame = (box, src, title) => { vo.pause(); box.replaceChildren(); const f = document.createElement('iframe'); f.title = title; f.allow = 'fullscreen; autoplay'; f.src = src; box.append(f); };
let cur = 'home', keep = 0;
function show(id, push) {
  if (!BY[id]) id = 'home'; if (id !== cur) handsOff();
  if (id === cur) return; if (cur === 'home') keep = home.scrollTop; cur = id;
  home.hidden = id !== 'home'; $('frame').hidden = $('lang').hidden = id === 'home';
  if (id === 'home') { vo.pause(); $('frame').replaceChildren(); home.scrollTop = keep; size(); } else mkFrame($('frame'), id + '/index.html', BY[id][1]);
  $('pick').hidden = id === 'home'; $('menu').hidden = id !== 'home'; if (id !== 'home') $('pick').value = id;
  if (push && location.hash.slice(1) !== id) location.hash = id;
}
function to(id) { handsOff(); show('home', true); requestAnimationFrame(() => { const o = {behavior: calm.matches ? 'auto' : 'smooth'}; if (id === 'projects') home.scrollTo({top: H * 1.6, ...o}); else $(id).scrollIntoView(o); }); }
$('menu').onchange = e => { const v = e.target.value; e.target.value = ''; if (v) to(v); };
addEventListener('hashchange', () => show(location.hash.slice(1) || 'home'));
$('pick').onchange = e => show(e.target.value, true);
try { const l = localStorage.getItem('sgLang'); if (l) $('lang').value = l; } catch (e) {}
$('lang').onchange = e => { try { localStorage.setItem('sgLang', e.target.value); } catch (x) {} const id = cur; mkFrame($('frame'), id + '/index.html', BY[id][1]); };
document.addEventListener('click', e => {
  const q = s => e.target.closest(s); let b, hit = true;
  if (b = q('[data-go]')) { if (b.dataset.go === 'home' && cur === 'home') home.scrollTo({top: 0, behavior: calm.matches ? 'auto' : 'smooth'}); show(b.dataset.go, true); }
  else if (b = q('[data-fly]')) fly([b.dataset.fly], 0);
  else if (b = q('[data-p]')) flyP(+b.dataset.p);
  else if (b = q('[data-x]')) hands(home.scrollTop > H ? '' : 'All Africa');
  else if (b = q('[data-c]')) hands(b.dataset.c);
  else if (b = q('[data-d]')) details(+b.dataset.d);
  else if (b = q('[data-i]')) { pick(+b.dataset.i); if (X.on) details(+b.dataset.i); }
  else if (b = q('[data-s]')) spinTo(sel + +b.dataset.s);
  else if (b = q('[data-m]')) { if (!dragged) spinTo(+b.dataset.m); }
  else if (b = q('[data-to]')) to(b.dataset.to);
  else hit = false;
  if (hit && innerWidth < 821) closeChat();
});

// ---------- fly-through ----------
let list = [], at = 0, plant = null;
function fly(ids, i, p = null) {
  list = ids; at = (i + ids.length) % ids.length; plant = p; const id = ids[at], tour = ids.length > 1;
  $('fly').hidden = false; $('dlg').hidden = true; GV.live = false; $('frame').replaceChildren(); // only one 3D scene at a time
  $('fn').textContent = BY[id][1]; $('fs').textContent = (p ? `${p.big} ${p.unit || "tons a day"}, ${p.at}` : '') + (tour ? `${p ? ' · ' : ''}${at + 1} of ${ids.length}` : '');
  $('fp').hidden = $('fx').hidden = !tour;
  mkFrame($('ff'), `${id}/index.html?fly=1${tour ? '&cut=1' : ''}`, BY[id][1]);
}
function endFly(id) { vo.pause(); $('fly').hidden = true; $('ff').replaceChildren(); GV.live = true; if (id) show(id, true); else if (cur !== 'home') mkFrame($('frame'), cur + '/index.html', BY[cur][1]); }
$('fp').onclick = () => fly(list, at - 1, plant); $('fx').onclick = () => fly(list, at + 1, plant);
$('fc').onclick = () => endFly(); $('fo').onclick = () => endFly(list[at]);
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('dlg').hidden) $('dlg').hidden = true; else if (!$('chat').hidden) closeChat(); else if (!$('fly').hidden) endFly(); else handsOff(); });
addEventListener('message', e => {
  const f = $('ff').firstChild; if (!f || e.source !== f.contentWindow || !e.data || e.data.sg !== 'end') return;
  if (list.length > 1) { if (at < list.length - 1) fly(list, at + 1, plant); else endFly(); }
});

// ---------- music ----------
const au = $('bgm'); au.volume = .3;
vo.addEventListener('play', () => { au.volume = .08; }); // music drops under the voice
for (const e of ['pause', 'ended']) vo.addEventListener(e, () => { au.volume = .3; });
const ui = () => { const on = !au.paused; $('snd').setAttribute('aria-pressed', on); $('snd').lastElementChild.textContent = on ? 'Music on' : 'Play music'; };
$('snd').onclick = () => { if (au.paused) au.play().catch(() => {}); else au.pause(); };
au.onplay = au.onpause = ui; ui();

// ---------- chat helper: fixed answers taken from the company profile ----------
const PHONES = 'Zimbabwe: +263 774 389 788\nZambia: +260 774 097 179\nTanzania: +255 760 017 648';
const OPEN = (...ids) => ids.map(i => ({t: 'See the ' + (BY[i][1].match(/^(CIP|CNC|10)/) ? BY[i][1] : BY[i][1].toLowerCase()), go: i}));
const START = [{t: 'What do you make?', q: 'products'}, {t: 'Past projects', q: 'projects'}, {t: 'Get a quote', q: 'quote'}, {t: 'Contacts', q: 'contacts'}];
const RULES = [
 [/quote|price|cost|how much|buy|order|\$|usd/, 'QUOTE'],
 [/whats ?app|phone|call|contact|email|e-mail|address|where are you|located|location|office|speak|human|person/, `You can reach the team here.\n${PHONES}\nEmail: spartangoldzw@gmail.com\nWorkshop: 1393 Ambleside Road, Aspindale, Harare`, () => [WA('Hello Spartan Gold, I have a question.')]],
 [/hours|opening time|weekend/, 'I do not have the opening hours. Please call +263 774 389 788 to check before you travel.'],
 [/deliver|transport|how long|lead time|warranty|guarantee|payment|deposit|finance/, 'I do not have that detail, so I will not guess. The sales team can confirm it for your order.', () => [WA('Hello Spartan Gold, I have a question about an order.')]],
 [/project|done before|built|reference|experience|track record|mumbwa|chakari|kwekwe|mazoe|chegutu|makaha/, 'Completed plants include 1,200 tons a day in Mumbwa, Zambia, 500 in Chakari, 300 in Kwekwe and 200 at Jumbo Mine in Mazoe. They are all on the map.', () => [{t: 'Show the map', q: 'showprojects'}]],
 [/pachuk|small.?scale|small plant|20 ?-? ?40/, 'For small scale miners there is the pachuka CIP plant, 20 to 40 tons a day. They have been built in Mazoe, Filabusi, Gwanda and Kwekwe.', () => OPEN('pachuka')],
 [/hydro|sluice|dump|slime|tailing|flow ?meter/, 'The hydrosluice section moves an old dump with water jets, then screens and measures the slurry before the plant.', () => OPEN('hydro')],
 [/tilt|furnace|smelt|melt|bar\b|dore/, 'There is a 10 kg electric furnace with a tilt function, and a full smelting plant.', () => OPEN('tilt', 'smelt')],
 [/boiler|elut|strip/, 'Spartan has supplied over 100 elution boilers, to Zimbabwe, Mozambique, Zambia and as far as Mali.', () => OPEN('boiler', 'elution')],
 [/fuel|diesel|petrol|underground/, 'Fuel tank storage is built both above ground and underground.', () => OPEN('fuel')],
 [/shed|warehouse|building|steel structure|roof/, 'Spartan builds steel sheds and warehouses.', () => OPEN('shed')],
 [/plate|rolling|roller|plasma|cnc|cut|blade|agitator|workshop|fabricat/, 'The workshop has a 35 mm and a 10 mm plate rolling machine, and an automated CNC plasma cutter used for agitator blades.', () => OPEN('shop')],
 [/\bcip\b|\bcil\b|carbon|leach|cyanid|gold plant|processing plant/, 'CIP and CIL plants have been built from 20 up to 1,200 tons a day.', () => OPEN('cip', 'pachuka', 'vat')],
 [/hammer/, 'The hammer mill uses fast swinging hammers for fine crushing.', () => OPEN('hammer')],
 [/stamp/, 'The stamp mill lifts heavy stamps and drops them on the ore.', () => OPEN('stamp')],
 [/ball mill|\bball\b/, 'The ball mill grinds ore with steel balls in a turning drum.', () => OPEN('ball')],
 [/round mill|pan mill/, 'The round mill grinds ore under heavy rollers in a wet pan.', () => OPEN('round')],
 [/crush|jaw|conveyor|screen/, 'You can see the jaw crusher alone, or the whole crushing circuit.', () => OPEN('jaw', 'crush')],
 [/mill|grind/, 'There are four mills to look at.', () => OPEN('hammer', 'round', 'stamp', 'ball')],
 [/product|make|sell|offer|machine|equipment|service|what do you/, 'Three main lines: gold processing machinery, sheds and warehouses, and fuel tank storage. Which one are you after?', () => [{t: 'Crushing and mills', q: 'crusher and mill'}, {t: 'Gold plants', q: 'cip plant'}, {t: 'Furnaces', q: 'furnace'}, {t: 'Fuel tanks', q: 'fuel tank'}, {t: 'Sheds', q: 'shed'}]],
 [/staff|people|employ|team|who are you|director|founder|about/, 'Spartan Gold Engineering has over 40 employees in Zimbabwe, 20 in Zambia and 3 in Tanzania. The founding director is James Kinnaird.'],
 [/train|support|after.?sales|service/, 'The company profile promises training on all machinery and continuous customer support.'],
 [/award|quality|prize/, 'Spartan Gold won Best in Mineral Processing at the National Business Awards 2026.'],
 [/robot|\bbot\b|\bai\b|real person/, 'I am an automatic helper with set answers. For a person, call or email the team.', () => [{t: 'Contacts', q: 'contacts'}]],
 [/^(hi|hello|hey|good (morning|afternoon|evening)|makadii|mhoro|salibonani)\b/, 'Hello! What would you like to know?', () => START],
 [/thank|bye|great|cool/, 'You are welcome.', () => START]];
const WA = msg => ({t: 'WhatsApp the team', href: 'https://wa.me/263774389788?text=' + encodeURIComponent(msg)});
let quote = null;
const ASK = ['Happy to help with that. What do you need? For example a jaw crusher, or a 50 ton a day CIP plant.', 'How many tons a day, or what size?', 'Where will it be installed?'];
function say(text, me) { const p = document.createElement('p'); if (me) p.className = 'me'; p.textContent = text; $('log').append(p); return p; }
function chips(list) {
  if (!list || !list.length) return; const d = document.createElement('div'); d.className = 'qs';
  list.forEach(o => { const b = document.createElement(o.href ? 'a' : 'button'); b.textContent = o.t; if (o.href) { b.href = o.href; b.target = '_blank'; b.rel = 'noopener'; } else if (o.go) b.dataset.go = o.go; else { b.type = 'button'; b.onclick = () => { if (o.q === 'showprojects') { to('projects'); if (innerWidth < 821) closeChat(); } else reply(o.q, o.t); }; } d.append(b); });
  $('log').append(d);
}
function reply(text, shown) {
  say(shown || text, true); const s = text.toLowerCase();
  if (quote && !/^(cancel|stop|no)\b/.test(s) && !shown) {
    quote.push(text);
    if (quote.length < 3) say(ASK[quote.length]);
    else { const m = `Hello Spartan Gold, I would like a quote.\nItem: ${quote[0]}\nSize: ${quote[1]}\nLocation: ${quote[2]}`; quote = null; say('Here is your request. Nothing has been sent yet. Send it on WhatsApp, or copy it into an email to spartangoldzw@gmail.com.'); say(m); chips([WA(m)]); }
  } else {
    quote = null; const r = RULES.find(r => r[0].test(s));
    if (!r) { say(`I do not have an answer for that. The team can help.\n${PHONES}\nEmail: spartangoldzw@gmail.com`); chips(START); }
    else if (r[1] === 'QUOTE') { quote = []; say(ASK[0]); }
    else { say(r[1]); chips(r[2] && r[2]()); }
  }
  $('log').scrollTop = 1e9;
}
function openChat() { $('chat').hidden = false; $('cb').setAttribute('aria-expanded', 'true'); if (!$('log').children.length) { say('Hello, and welcome to Spartan Gold. I am an automatic helper. Ask about a machine, or pick one of these.'); chips(START); } if (innerWidth > 820) $('q').focus(); }
function closeChat() { $('chat').hidden = true; $('cb').setAttribute('aria-expanded', 'false'); }
$('cb').onclick = () => $('chat').hidden ? openChat() : closeChat();
$('cx').onclick = closeChat;
$('ask').onsubmit = e => { e.preventDefault(); const v = $('q').value.trim(); if (!v) return; $('q').value = ''; reply(v); };

pick(1); size(); document.fonts.ready.then(size); show(location.hash.slice(1) || 'home');
}
