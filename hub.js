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
$('tanks').innerHTML = [0, 1, 2].map(c => P.map((p, i) => `<button class="tk" data-i="${i}"${c ? ' tabindex="-1" aria-hidden="true"' : ''} aria-pressed="false" aria-label="${p.big} ${p.unit || 'tons a day'}, ${p.at}"><img ${i < 8 ? `src="tank/p${i + 1}.webp"` : `class="t" src="ph/p${i + 1}.jpg"`} alt="">${p.at}</button>`).join('')).join(''); // three copies, so the row can go round without an end
let now = -1;
// the row of projects drifts to the left by itself and waits a little after a touch
const belt = (() => {
  const b = $('tanks'), K = b.children, n = P.length; let x = 0, goal = null, rest = 0, t0 = 0, mine = 0, down = false; const lap = () => K[n].offsetLeft - K[0].offsetLeft, stay = ms => { rest = Math.max(rest, performance.now() + ms); };
  const set = v => { b.scrollLeft = v; mine = b.scrollLeft; };
  const step = t => { requestAnimationFrame(step); const dt = Math.min(.05, (t - t0) / 1000); t0 = t; const L = lap(); if (!L || home.hidden || +getComputedStyle($('dock')).opacity < .1) return;
    if (Math.abs(b.scrollLeft - mine) > 1.5) { x = mine = b.scrollLeft; goal = null; stay(3500); } // moved by a finger
    if (down) return;
    if (goal !== null) { x += (goal - x) * (calm.matches ? 1 : 1 - Math.exp(-dt * 7)); if (Math.abs(goal - x) < .5) { x = goal; goal = null; } } else if (!calm.matches && t > rest && $('fly').hidden && $('dlg').hidden) x += 26 * dt; else if (x >= 1 && x < L * 2) return;
    if (x < 1) { x += L; if (goal !== null) goal += L; } else if (x >= L * 2) { x -= L; if (goal !== null) goal -= L; } set(x); };
  requestAnimationFrame(step); b.addEventListener('pointerdown', () => { down = true; goal = null; }); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => { if (down) { down = false; stay(3500); } });
  return {to(i) { const L = lap(); if (!L) return; let g = K[i].offsetLeft - K[0].offsetLeft + K[i].offsetWidth / 2 - b.clientWidth / 2; while (g - x > L / 2) g -= L; while (g - x < -L / 2) g += L; if (g < 1) { g += L; x += L; set(x); } goal = g; stay(4500); }};
})();
$('tl').onclick = () => pick((now - 1 + P.length) % P.length); $('tr').onclick = () => pick((now + 1) % P.length);
function pick(i) {
  now = i; const p = P[i];
  $('card').innerHTML = `<button class="p" data-d="${i}" aria-label="Open the photo and details"><img src="ph/p${i + 1}.jpg" alt="${p.type}, ${p.where}"></button><div class="b">${tons(p)}<p><b>${p.type}, ${p.where}</b></p><p class="st">${[p.done, p.st].filter(Boolean).join('. ')}</p><div class="rw"><button class="btn" data-p="${i}">Fly through</button><button class="btn b" data-d="${i}">Details</button></div></div>`;
  document.querySelectorAll('.pin[data-i]').forEach(e => e.classList.toggle('sel', +e.dataset.i === i || i === 7 && ['Mazoe', 'Kwekwe'].includes(e.textContent)));
  document.querySelectorAll('.tk').forEach(e => e.setAttribute('aria-pressed', +e.dataset.i === i)); belt.to(i);
  draw();
}
function details(i) {
  const p = P[i], rows = [['What', p.type], ['Where', p.where], ['When', p.done], ['Status', p.st], ['Supplied', p.sup], ['Client reference', p.ref]].filter(r => r[1]);
  $('dlg').innerHTML = `<div><button class="x" aria-label="Close details">×</button><img src="ph/p${i + 1}.jpg" alt="${p.type}, ${p.where}"><div class="b">${tons(p)}<dl>${rows.map(r => `<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('')}</dl><button class="btn" data-p="${i}">Fly through the machines</button></div></div>`; $('dlg').hidden = false; $('dlg').querySelector('.x').focus();
}
$('dlg').addEventListener('click', e => { if (e.target === $('dlg') || e.target.closest('.x')) $('dlg').hidden = true; });
const flyP = i => fly(P[i].fly, 0, P[i]);

// map names move aside so that none of them touch, whatever the text size
{ let last = '', done = ''; const hit = (a, b) => Math.max(0, Math.min(a.r, b.r) - Math.max(a.l, b.l)) * Math.max(0, Math.min(a.b, b.b) - Math.max(a.t, b.t)), box = (e, m = 0) => { const q = e.getBoundingClientRect(); return {l: q.left - m, r: q.right + m, t: q.top - m, b: q.bottom + m}; };
  setInterval(() => { if (home.hidden || document.hidden || home.scrollTop > stage.offsetHeight) return; const L = [...document.querySelectorAll('.pin.show:not(.off)')]; if (L.length < 3) return;
    const key = L.map(e => { const q = e.getBoundingClientRect(); return Math.round(q.left) + ',' + Math.round(q.top) + e.classList.contains('sel') + e.firstElementChild.offsetWidth; }).join(); if (key !== last) { last = key; return; } if (key === done) return; done = key;
    const S = L.map(e => { const s = e.querySelector('span'); s.style.transition = 'none'; s.style.fontSize = '15.5px'; const f = parseFloat(getComputedStyle(s).fontSize); if (f > 15.6) s.style.fontSize = 15.5 * 15.5 / f + 'px'; /* large phone text would not fit on the map */ if (e.dataset.x0 === undefined) { e.dataset.x0 = parseFloat(e.style.getPropertyValue('--x')) || 0; e.dataset.y0 = parseFloat(e.style.getPropertyValue('--y')) || 0; } e.style.setProperty('--x', e.dataset.x0 + 'px'); e.style.setProperty('--y', e.dataset.y0 + 'px'); return {e, s}; });
    const D = S.map(o => { const q = o.e.getBoundingClientRect(), b = box(o.s); return {...o, x: q.left, y: q.top, l0: b.l, t0: b.t, w: b.r - b.l, h: b.b - b.t}; }), fixed = [$('mv'), $('cb'), $('dock'), $('top'), $('xb')].filter(e => e && e.checkVisibility({opacityProperty: true, visibilityProperty: true})).map(e => box(e, 3)), W = innerWidth;
    D.sort((a, b) => b.e.classList.contains('hq') - a.e.classList.contains('hq') || b.e.classList.contains('sel') - a.e.classList.contains('sel') || a.y - b.y); 
    for (let pass = 0; pass < 6; pass++) for (const o of D) { const set = D.filter(q => q !== o && q.at).map(q => q.at); const {x, y, w, h} = o, g = 10, C = [[o.l0, o.t0], [x + g, y - h / 2], [x - g - w, y - h / 2], [x + 7, y - h - 5], [x - w - 7, y - h - 5], [x + 7, y + 5], [x - w - 7, y + 5], [x - w / 2, y - h - 10], [x - w / 2, y + 10], [x + g, y - h * .9], [x - g - w, y - h * .9], [x + g, y - h * .1], [x - g - w, y - h * .1]]; let best = null, low = 1e9;
      C.forEach(([l, t], i) => { const b = {l: l - 1, r: l + w + 1, t: t + 1, b: t + h - 1}; let c = i * 1.5; for (const q of set) c += hit(b, q) * 3; for (const q of fixed) c += hit(b, q) * 2; for (const q of D) if (q !== o) c += hit(b, {l: q.x - 8, r: q.x + 8, t: q.y - 8, b: q.y + 8}) * 2; c += (Math.max(0, 4 - l) + Math.max(0, l + w + 4 - W)) * 40; const far = q => Math.hypot(Math.max(b.l - q.x, 0, q.x - b.r), Math.max(b.t - q.y, 0, q.y - b.b)), own = far(o); for (const q of D) if (q !== o && far(q) < own) c += 400; if (c < low) { low = c; best = [l, t, b]; } });
      o.at = best[2]; o.to = best; }
    for (const o of D) { o.e.style.setProperty('--x', +o.e.dataset.x0 + o.to[0] - o.l0 + 'px'); o.e.style.setProperty('--y', +o.e.dataset.y0 + o.to[1] - o.t0 + 'px'); }
  }, 350); }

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

// ---------- the machines, in 3D ----------
const M = ALL.length, stepOf = i => STEPS.findIndex(s => s[2].includes(ALL[i]));
const SKIN = [['#2A63C8', '#FFFFFF', '#F2B632', '#FFFFFF'], ['#107A90', '#FFFFFF', '#FFFFFF', '#F2B632'], ['#33475B', '#FFFFFF', '#5CC4D8', '#FFFFFF'], ['#F2B632', '#132331', '#132331', '#FFFFFF'], ['#FFFFFF', '#132331', '#2A63C8', '#F2B632']]; // board, words, outer border, inner border
const EYE = {ball: 46, boiler: 40, cip: 62, crush: 32, elution: 62, fuel: 45, hammer: 50, hydro: 42, jaw: 60, pachuka: 45, round: 58, shed: 50, shop: 30, smelt: 48, stamp: 45, tilt: 58, vat: 62};
let sel = 0, need = [], dragged = false; // need: machines picked by the ore finder, in order
const SHORT = {crush: 'Crushing circuit', hydro: 'Hydrosluice', pachuka: 'Pachuka CIP', vat: 'Vat leach', fuel: 'Fuel tanks', shed: 'Sheds', shop: 'Rolling and CNC', tilt: 'Tilt furnace', cip: 'CIP / CIL plant'};
const shortN = m => SHORT[m[0]] || m[1];
const PV = window.PARADE = {ids: ALL.map(m => m[0]), names: ALL.map(shortN), skin: ALL.map((m, i) => SKIN[stepOf(i)]), draw: null, hit: null, box: null, wake: () => wake()}; // drawn by parade.js
const EVERY = ALL.map((m, i) => i); let LIST = EVERY, sv = 0, tv = 0, run = 0, seenShelf = false, held = false, t1 = 0, rest = 0, asked = false;
const mod = (a, n) => (a % n + n) % n, stay = ms => { rest = Math.max(rest, performance.now() + ms); };
let vel = 0, grow = 0, away = false, there = false, still = false, beat = 0; // vel: speed of the ring; grow: 0 to 1, how far the machine in the centre has grown; away: it is shrinking, ready to leave
const wake = () => { if (!run && seenShelf) { t1 = performance.now(); run = requestAnimationFrame(parade); } };
function parade(now) { // slide to the centre, grow there, hold, shrink, move off to the left while the next one comes in
  run = requestAnimationFrame(parade); beat = now; const dt = Math.min(.1, Math.max(0, now - t1) / 1000); t1 = now; if (!seenShelf || home.hidden || document.hidden) { cancelAnimationFrame(run); run = 0; return; } const open = !$('book').hidden || !$('fly').hidden;
  if (open) stay(1500); else if (!held && !still && there && !away && now > rest) { const b = $('shelf').getBoundingClientRect(); if (b.bottom > 120 && b.top < innerHeight - 120) away = true; }
  if (away && (held || Math.round(tv) !== Math.round(sv))) away = false; if (away && grow < .05) { away = false; tv = Math.round(tv) + 1; }
  if (held) { sv += (tv - sv) * (1 - Math.exp(-dt * 20)); vel = 0; } else for (let k = 0; k < 4; k++) { vel += ((tv - sv) * 15 - vel * 7.75) * dt / 4; sv += vel * dt / 4; } // eases in and out
  if (!held && Math.abs(tv - sv) < .001 && Math.abs(vel) < .004) { sv = tv; vel = 0; }
  const on = !held && Math.abs(tv - sv) < .03; if (on && !there) rest = Math.max(rest, now + 4000); there = on; const to = there && !away ? 1 : 0; grow += (to - grow) * (1 - Math.exp(-dt * (to ? 3.6 : 5.5)));
  const i = LIST[mod(Math.round(sv), LIST.length)]; if (i !== sel || !$('wi').firstChild) { sel = i; info(); }
  if (PV.draw && !open) try { PV.draw(sv, dt, LIST, need, false, grow); } catch (x) { console.warn('ring', x); }
}
setInterval(() => { if (run && performance.now() - beat > 1500 && !document.hidden) { cancelAnimationFrame(run); run = 0; } const b = $('shelf').getBoundingClientRect(); seenShelf = !home.hidden && b.bottom > -300 && b.top < innerHeight + 300; wake(); }, 1000); // if anything ever stops the ring, it starts again within a second
document.addEventListener('visibilitychange', () => wake());
$('hold').onclick = () => { still = !still; $('hold').textContent = still ? '▶ Play' : '❚❚ Pause'; if (!still) rest = 0; wake(); };
$('neg').onclick = () => { const d = $('wheel').classList.toggle('dark'); $('neg').textContent = d ? 'See it in white' : 'See it in black'; if (PV.theme) PV.theme(); };
const spinTo = i => { let p = LIST.indexOf(mod(i, M)); if (p < 0) { LIST = EVERY; p = mod(i, M); sv = tv = sel; vel = 0; } const n = LIST.length, base = Math.round(tv); let r = mod(p - base, n); if (r > n / 2) r -= n; tv = base + r; stay(6000); wake(); };
const nextBook = d => { tv = Math.round(tv) + d; stay(6000); wake(); };
function info() {
  const m = ALL[sel], g = stepOf(sel), p = need.indexOf(m[0]);
  $('wi').innerHTML = `<h3>${m[1]}</h3><p>${p < 0 ? '' : `<b class="yes">Step ${p + 1} of ${need.length} in your line-up.</b> `}${m[2]}</p><div class="rw"><button class="sq" data-s="-1" aria-label="Previous machine">←</button><button class="btn" data-open="${sel}">Watch it work</button><button class="sq" data-s="1" aria-label="Next machine">→</button></div>`;
  $('line').querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-pressed', i === g)); $('dot').style.left = (sel + .5) / M * 100 + '%';
  if (!$('shelf').classList.contains('live')) $('flat').src = `img/${m[0]}.jpg`; // picture until the 3D is ready, or if the phone cannot draw 3D
}
$('line').innerHTML = STEPS.map(s => `<button data-m="${ALL.indexOf(s[2][0])}" style="--c:${s[1]};flex:${s[2].length}"><i></i>${s[0]}</button>`).join('') + '<span id="dot" aria-hidden="true"></span>';
{ const sh = $('shelf'); let x0 = 0, y0 = 0, s0 = 0, lx = 0, lt = 0, vx = 0; const per = () => Math.min(260, sh.clientWidth * .5);
  sh.addEventListener('pointerdown', e => { held = true; dragged = false; x0 = lx = e.clientX; y0 = e.clientY; s0 = tv; vx = 0; lt = performance.now(); });
  addEventListener('pointermove', e => { if (!held) return; const dx = e.clientX - x0; if (!dragged) { if (Math.hypot(dx, e.clientY - y0) < 7) return; dragged = true; s0 = tv + dx / per(); } const n = performance.now(); vx = vx * .6 + (e.clientX - lx) / Math.max(8, n - lt) * .4; lx = e.clientX; lt = n; tv = s0 - dx / per(); wake(); });
  const up = () => { if (!held) return; held = false; stay(dragged ? 5000 : 1500); if (dragged) { if (performance.now() - lt > 90) vx = 0; tv = Math.round(tv - cl(vx * 150 / per(), -2, 2)); setTimeout(() => { dragged = false; }, 60); } wake(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  sh.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); stay(5000); tv += e.deltaX / 320; clearTimeout(sh.w); sh.w = setTimeout(() => { tv = Math.round(tv); wake(); }, 140); wake(); }, {passive: false});
  sh.addEventListener('click', e => { if (dragged) return; if (!PV.hit) return openBook(sel); const h = PV.hit(e.clientX, e.clientY); if (!h) return; if (Math.abs(h.r) < .5) openBook(h.i); else spinTo(h.i); });
  new IntersectionObserver(e => { seenShelf = e[e.length - 1].isIntersecting; if (!seenShelf) return; if (!asked) { asked = true; rest = performance.now() + 7000; import('./parade.js').catch(x => console.warn('machines', x)); } wake(); }, {root: home, rootMargin: '500px'}).observe(sh); }

// ---------- a machine page: it grows out of the machine in front and the fly-through plays ----------
let bookAt = -1; const bookBox = () => { const b = PV.box ? PV.box() : $('shelf').getBoundingClientRect(); return `inset(${b.top}px ${innerWidth - b.right}px ${innerHeight - b.bottom}px ${b.left}px round 18px)`; };
function openBook(i) {
  const m = ALL[i], g = stepOf(i), s = SKIN[g], B = $('book'), fresh = B.hidden, p = need.indexOf(m[0]); bookAt = i; if (i !== sel) spinTo(i); GV.live = false; B.hidden = false; B.scrollTop = 0; B.style.cssText = `--a:${s[0]};--b:${s[1]};--o:${s[2]};--n:${s[3]}`;
  $('bp').src = `img/${m[0]}.jpg`; $('bv').classList.remove('live'); mkFrame($('bf2'), m[0] + '/index.html?fly=1&book=1', m[1] + ' fly-through');
  const jobs = P.map((q, k) => [q, k]).filter(q => q[0].fly.includes(m[0])).slice(0, 3);
  $('bt2').innerHTML = `<div class="k">${STEPS[g][0]}<span>Machine ${i + 1} of ${M}</span></div><h2>${m[1]}</h2><p>${p < 0 ? '' : `<b class="yes">Step ${p + 1} of ${need.length} in your line-up.</b> `}${m[2]}</p>${jobs.length ? `<div class="jb"><b>Related Spartan projects</b><ul>${jobs.map(q => `<li><img src="ph/p${q[1] + 1}.jpg" alt="">${q[0].where}<small>${q[0].big} ${q[0].unit || 'tons a day'}</small></li>`).join('')}</ul></div>` : ''}<div class="rw"><button class="btn" data-turn="1">Next machine</button><button class="btn b" data-full="${m[0]}">Full screen</button><button class="btn b" data-go="${m[0]}">Explore in 3D</button></div>`;
  if (fresh) { $('bx').focus({preventScroll: true}); if (!calm.matches) { B.animate([{clipPath: bookBox()}, {clipPath: 'inset(0 0 0 0 round 0)'}], {duration: 760, easing: 'cubic-bezier(.7,0,.2,1)'}); } }
  if (!calm.matches) $('bt2').animate([{transform: 'translateY(26px)', opacity: 0}, {transform: 'none', opacity: 1}], {duration: 520, delay: fresh ? 420 : 0, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards'});
}
function closeBook(quick) { const B = $('book'); if (B.hidden) return; vo.pause(); $('bf2').replaceChildren(); GV.live = true; const end = () => { B.hidden = true; }; if (quick || calm.matches) return end(); B.animate([{clipPath: 'inset(0 0 0 0 round 0)'}, {clipPath: bookBox()}], {duration: 520, easing: 'cubic-bezier(.7,0,.2,1)'}).onfinish = end; }
$('bx').onclick = () => closeBook();
$('bt2').addEventListener('click', e => { const t = e.target.closest('[data-turn]'), f = e.target.closest('[data-full]'); if (t) { nextBook(1); const L = need.length ? need.map(id => ALL.indexOf(BY[id])) : null, q = L ? L.indexOf(bookAt) : -1; openBook(L ? L[(q + 1) % L.length] : (bookAt + 1) % M); } if (f) { closeBook(true); fly([f.dataset.full], 0); } });
addEventListener('message', e => { const f = $('bf2').firstChild; if (f && e.source === f.contentWindow && e.data && e.data.sg === 'start') $('bv').classList.add('live'); });
$('pick').innerHTML = '<option value="home">Back to the site</option>' + STEPS.map(s => `<optgroup label="${s[0]}">` + s[2].map(m => `<option value="${m[0]}">${m[1]}</option>`).join('') + '</optgroup>').join('');

// ---------- people ----------
{ // each person comes in like the commercial: in from the right, zooms up in front of the turning rays, settles, then moves off to the left
  const WHO = [['james', 'James', 'Kinnaird', 'Founding Director'], ['bobby', 'Bobby', 'Kapfumvuti', 'Metallurgist'], ['faro', 'Faro', 'Dube', 'Metallurgist, Plant Operations']], box = $('team'), pic = [];
  box.innerHTML = `<div class="ray" aria-hidden="true"><i></i></div><canvas aria-hidden="true"></canvas>${WHO.map((p, i) => `<figure hidden><img src="ph/cut-${p[0]}.webp" alt="${p[1]} ${p[2]}" width="${[591, 642, 817][i]}" height="1026"><figcaption><b>${p[1]}</b><b>${p[2]}</b><span>${p[3]}</span></figcaption></figure>`).join('')}`;
  $('who').innerHTML = WHO.map((p, i) => `<button data-w="${i}" aria-pressed="false">${p[1]}</button>`).join('') + '<button id="wp" aria-label="Pause">❚❚</button>';
  const F = [...box.querySelectorAll('figure')], cv = box.querySelector('canvas'), g = cv.getContext('2d'), ray = box.querySelector('.ray'); let at = -1, t0 = 0, vis = false, stop = false, last = 0, run = [];
  const fit = f => { const c = f.lastElementChild, room = box.clientWidth * (box.clientWidth < 700 ? .92 : .56); c.style.zoom = 1; const w = c.scrollWidth; if (w > room) c.style.zoom = room / w; };
  const lines = a => { const w = cv.width = box.clientWidth, h = cv.height = box.clientHeight; if (a < .02) return; g.fillStyle = `rgba(255,255,255,${a})`; const cx = w * (w < 700 ? .5 : .66), cy = h * .42, R = Math.hypot(w, h), n = 70; for (let i = 0; i < n; i++) { const an = (i + Math.random() * .9) / n * 6.283, r = Math.min(w, h) * (.46 + .3 * Math.random()), q = .003 + .012 * Math.random() ** 2; g.beginPath(); g.moveTo(cx + r * Math.cos(an), cy + r * Math.sin(an)); g.lineTo(cx + R * Math.cos(an - q), cy + R * Math.sin(an - q)); g.lineTo(cx + R * Math.cos(an + q), cy + R * Math.sin(an + q)); g.fill(); } };
  const cue = (i, back) => {
    const old = F[at], f = F[i = (i + 3) % 3]; if (i === at) return; at = i; t0 = performance.now(); run.forEach(a => a.cancel()); run = []; F.forEach(x => { x.hidden = x !== f && x !== old; }); fit(f);
    [...$('who').querySelectorAll('[data-w]')].forEach((b, k) => b.setAttribute('aria-pressed', k === i)); const W = box.clientWidth, s = back ? -1 : 1; if (calm.matches) { if (old) old.hidden = true; return; }
    if (old) { const a = old.animate([{transform: 'none', opacity: 1}, {transform: `translateX(${-s * W * 1.05}px)`, opacity: 1}], {duration: 620, easing: 'cubic-bezier(.6,0,.9,.5)', fill: 'forwards'}); run.push(a); a.onfinish = () => { old.hidden = true; a.cancel(); }; }
    const d = old ? 260 : 0, [im, cap] = f.children;
    run.push(im.animate([{transform: `translateX(${s * W}px) scale(.72)`, filter: 'blur(5px)', offset: 0}, {transform: 'translateX(0) scale(.8)', filter: 'blur(0)', offset: .26, easing: 'cubic-bezier(.2,.9,.3,1)'}, {transform: 'translateX(0) scale(1.26)', offset: .5, easing: 'cubic-bezier(.4,0,.3,1)'}, {transform: 'translateX(0) scale(1.24)', offset: .62, easing: 'cubic-bezier(.5,0,.2,1)'}, {transform: 'none', offset: 1}], {duration: 2100, delay: d, easing: 'cubic-bezier(.15,.7,.3,1)', fill: 'backwards'}));
    [...cap.children].forEach((x, k) => run.push(x.animate([{transform: `translateX(${-s * W}px) skewX(${s * 14}deg)`}, {transform: 'translateX(10px) skewX(0)', offset: .8}, {transform: 'none'}], {duration: 520, delay: d + 1050 + k * 150, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'backwards'})));
    run.push(ray.animate([{opacity: .5, transform: 'scale(1)'}, {opacity: 1, transform: 'scale(1.35)', offset: .45}, {opacity: .8, transform: 'scale(1)'}], {duration: 2100, delay: d, easing: 'ease-in-out', fill: 'backwards'}));
  };
  const tick = t => { if (!vis) return; requestAnimationFrame(tick); if (at < 0) { if (!box.matches('.fog:not(.melt)')) cue(0); return; } if (document.hidden || calm.matches) return; if (!$('book').hidden || !$('fly').hidden) { t0 = t; return; } const e = t - t0; if (t - last > 66) { last = t; const a = e < 500 ? e / 500 * .35 : e < 1700 ? .75 : Math.max(0, .75 - (e - 1700) / 900); lines(a); } if (stop) { if (e > 2600) t0 = t - 2600; } else if (e > 5600) cue(at + 1); };
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting; if (v === vis) return; vis = v; if (v) { if (at >= 0) t0 = performance.now() - 2600; requestAnimationFrame(tick); } }, {root: home, threshold: .35}).observe(box);
  $('who').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'wp') { stop = !stop; b.textContent = stop ? '▶' : '❚❚'; b.setAttribute('aria-label', stop ? 'Play' : 'Pause'); } else cue(+b.dataset.w, +b.dataset.w < at); };
  let sx = null; box.addEventListener('pointerdown', e => { sx = e.clientX; }); addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) cue(at + (e.clientX < sx ? 1 : -1), e.clientX > sx); sx = null; }); addEventListener('pointercancel', () => { sx = null; });
  new ResizeObserver(() => { if (at >= 0) fit(F[at]); }).observe(box); }
{ // the award: a star runs clockwise round the frame and sparkles at one corner after another: top right, bottom right, bottom left, top left
  const box = document.querySelector('.aw'), cv = box.querySelector('canvas'), g = cv.getContext('2d'), M = 60, OUT = 4; let vis = false, t0 = performance.now(), W = 0, H = 0, bits = [];
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); W = box.clientWidth; H = box.clientHeight; cv.width = (W + M * 2) * d; cv.height = (H + M * 2) * d; g.setTransform(d, 0, 0, d, 0, 0); }; new ResizeObserver(size).observe(box);
  const at = q => { // q in sides, 0 is the top left corner, clockwise; corners are rounded
    q = (q % 4 + 4) % 4; const w = W + OUT * 2, h = H + OUT * 2, r = w * .05, S = [w, h, w, h], k = Math.floor(q), L = S[k], d = (q - k) * L, x0 = M - OUT, y0 = M - OUT; let u = d, v = 0; if (d < r) v = r - Math.sqrt(r * r - (r - d) ** 2); else if (d > L - r) v = r - Math.sqrt(r * r - (d - L + r) ** 2);
    v *= .42; return k === 0 ? [x0 + u, y0 + v] : k === 1 ? [x0 + w - v, y0 + u] : k === 2 ? [x0 + w - u, y0 + h - v] : [x0 + v, y0 + h - u]; };
  const star = (x, y, r, a, n = 5, k = .45) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const q = a + i * Math.PI / n, m = i % 2 ? r * k : r; g.lineTo(x + m * Math.sin(q), y - m * Math.cos(q)); } g.closePath(); };
  const flash = (x, y, u) => { if (u <= 0 || u >= 1) return; const a = Math.sin(Math.PI * Math.min(1, u * 1.15)) ** .8 || 0, R = Math.min(56, W * .24) * (.35 + .65 * a); g.globalAlpha = a; const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(255,250,215,.95)'); q.addColorStop(.3, 'rgba(255,214,60,.5)'); q.addColorStop(1, 'rgba(255,180,0,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill(); g.fillStyle = '#fff'; star(x, y, R, u * .5, 4, .07); g.fill(); star(x, y, R * .55, u * .5 + .785, 4, .1); g.fill(); g.globalAlpha = 1; };
  const RUN = 6200, REST = 1300, ONE = RUN + REST; let last = -1, prev = t0;
  const frame = t => { if (!vis) return; requestAnimationFrame(frame); if (document.hidden || !W) return; const dt = Math.min(.05, (t - prev) / 1000); prev = t; g.clearRect(0, 0, W + M * 2, H + M * 2);
    const n = Math.floor((t - t0) / ONE), e = (t - t0) % ONE, u = Math.min(1, e / RUN), go = u < .5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2, q = n * 5 + go * 5, fast = Math.min(1, 4 * Math.min(u, 1 - u)), [x, y] = at(q); // one whole lap and one more side each time
    g.lineCap = 'round'; for (const [c, o] of [['#00d455', -4], ['#ffd200', 0], ['#ff3b3d', 4]]) for (let i = 0; i < 16; i++) { const A = at(q - i * .034 * fast), B = at(q - (i + 1) * .034 * fast), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy); if (l < .3) continue; const nx = -dy / l * o, ny = dx / l * o; g.globalAlpha = (1 - i / 16) ** 1.6 * .95; g.strokeStyle = c; g.lineWidth = 4 * (1 - i / 18); g.beginPath(); g.moveTo(A[0] + nx, A[1] + ny); g.lineTo(B[0] + nx, B[1] + ny); g.stroke(); } g.globalAlpha = 1;
    if (e > RUN && last !== n) { last = n; for (let i = 0; i < 22; i++) { const a = Math.random() * 6.283, v = 30 + Math.random() * 95; bits.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, d: .6 + Math.random() * .8, r: 2 + Math.random() * 4.5, c: ['#fff', '#ffd200', '#00d455', '#ff4a4c'][i % 4]}); } }
    if (Math.random() < fast * .3) bits.push({x, y, vx: Math.random() * 24 - 12, vy: Math.random() * 24 - 12, t: 0, d: .7, r: 1.5 + Math.random() * 2, c: '#ffe27a'});
    bits = bits.filter(b => (b.t += dt) < b.d); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; b.vx *= .97; b.vy = b.vy * .97 + 30 * dt; g.globalAlpha = (1 - b.t / b.d) * (.6 + .4 * Math.sin(b.t * 30)); g.fillStyle = b.c; star(b.x, b.y, b.r * 1.6, b.t * 3, 4, .3); g.fill(); } g.globalAlpha = 1;
    flash(x, y, (e - RUN + 120) / (REST + 100)); const r = 13 + 4 * Math.max(0, Math.sin(Math.PI * Math.min(1, Math.max(0, (e - RUN) / REST)))); g.shadowColor = '#ffcf33'; g.shadowBlur = 16; g.fillStyle = '#ffd83a'; star(x, y, r, q * 1.6); g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff8d0'; star(x, y, r * .5, q * 1.6); g.fill(); };
  new IntersectionObserver(e => { const v = e[e.length - 1].isIntersecting && !calm.matches; if (v === vis) return; vis = v; if (v) { prev = performance.now(); requestAnimationFrame(frame); } }, {root: home}).observe(box); }
const CR = [[40, '+', 'Zimbabwe', BLUE], [20, '', 'Zambia', TEAL], [3, '', 'Tanzania', GOLD]];
$('hats').innerHTML = CR.map(c => `<svg viewBox="0 0 24 18" style="--c:${c[3]}"><path d="M3 13a9 9 0 0 1 6-8.500V9h1.500V2.800h3V9H15V4.500A9 9 0 0 1 21 13zM1 14.300h22V17H1z"/></svg>`.repeat(c[0])).join('');
$('hk').innerHTML = CR.map(c => `<li style="--c:${c[3]}"><i></i><b>${c[0]}${c[1]}</b>${c[2]}</li>`).join('');
{ const h = [...$('hats').children]; new IntersectionObserver((e, ob) => { if (!e[e.length - 1].isIntersecting) return; ob.disconnect(); if (calm.matches) return h.forEach(x => x.classList.add('on')); let i = 0; const t = setInterval(() => { h[i++].classList.add('on'); [...$('hk').children].forEach((li, j) => { const from = [0, 40, 60][j]; li.children[1].textContent = cl(i - from, 0, CR[j][0]) + (i - from >= CR[j][0] ? CR[j][1] : ''); }); if (i >= h.length) clearInterval(t); }, 32); }, {root: home, threshold: .5}).observe($('hats')); }
$('crewph').innerHTML = [['c1', 'Four men in front of a blue leach tank'], ['c4', 'Two men beside an elution column'], ['c2', 'Three crew members at an elution unit'], ['c3', 'Handshake in front of a tank']].map(c => `<img src="ph/${c[0]}.jpg" alt="${c[1]}" loading="lazy">`).join('');

// ---------- ore finder: brings the machines a plant would need to the front ----------
const pf = $('plan'); let land = 'Zimbabwe';
function label(jump) {
  const raw = 20 * Math.pow(60, $('br').value / 100), t = raw < 100 ? Math.round(raw / 5) * 5 : raw < 400 ? Math.round(raw / 10) * 10 : Math.round(raw / 50) * 50, src = pf.src.value, f = v => Math.round(v).toLocaleString('en'), was = need.join();
  $('tf').hidden = $('need').hidden = !src; $('bt').textContent = f(t);
  need = !src ? [] : [src === 'dump' ? 'hydro' : t >= 100 ? 'crush' : 'jaw', 'ball', t <= 40 ? 'pachuka' : 'cip', 'boiler'];
  if (need.join() !== was || jump) { const c = sel; LIST = need.length ? need.map(id => ALL.indexOf(BY[id])) : EVERY; sv = tv = Math.max(0, LIST.indexOf(c)); vel = 0; grow = 0; sel = LIST[sv]; info(); stay(need.length ? 5000 : 3000); } wake(); if (!src) return;
  const nm = i => i === 'cip' ? (t >= 500 ? 'CIL plant' : 'CIP plant') : BY[i][1], text = `Hello Spartan Gold, I am planning a plant.\nSize: ${f(t)} tons of ore a day\nFeed: ${src === 'dump' ? 'old dump' : 'hard rock'}\nCountry: ${land}\nLine-up: ${need.map(nm).join(', ')}`;
  $('label').innerHTML = `<div><h3>For ${f(t)} tons a day of ${src === 'dump' ? 'old dump' : 'hard rock'}</h3><p>A likely line-up. A starting point, not a quote.</p><div class="fig"><div><b>${t / 24 < 10 ? (t / 24).toFixed(1) : f(t / 24)}</b>tons an hour</div><div><b>${f(t * 30)}</b>tons in 30 days</div></div></div><ol id="lm">${need.map((i, k) => `<li><button data-open="${ALL.indexOf(BY[i])}"><img src="img/${i}.jpg" alt=""><span><i>${k + 1}</i>${nm(i)}</span></button></li>`).join('')}</ol><div class="snd"><label>Where? <select id="ld">${['Zimbabwe', 'Zambia', 'Tanzania', 'Another country'].map(c => `<option${c === land ? ' selected' : ''}>${c}</option>`).join('')}</select></label><a class="btn" target="_blank" rel="noopener" href="https://wa.me/263774389788?text=${encodeURIComponent(text)}">Send on WhatsApp</a></div>`;
  $('ld').onchange = e => { land = e.target.value; label(); };
}
pf.addEventListener('input', e => label(e.target.name === 'src')); pf.addEventListener('submit', e => e.preventDefault());

// ---------- moving between views ----------
// One shared player for the recorded narration, unlocked by the first tap so phones allow it to play.
const vo = window.sgVoice = new Audio();
addEventListener('click', () => { if (vo.src) return; vo.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='; vo.play().catch(() => {}); }, {once: true, capture: true});
const mkFrame = (box, src, title) => { vo.pause(); box.replaceChildren(); const f = document.createElement('iframe'); f.title = title; f.allow = 'fullscreen; autoplay'; f.src = src; box.append(f); };
let cur = 'home', keep = 0; label();
function show(id, push) {
  if (!BY[id]) id = 'home'; if (id !== cur) handsOff();
  closeBook(true); if (id === cur) return; if (cur === 'home') keep = home.scrollTop; cur = id;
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
  else if (b = q('[data-s]')) nextBook(+b.dataset.s);
  else if (b = q('[data-open]')) openBook(+b.dataset.open);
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
addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (!$('dlg').hidden) $('dlg').hidden = true; else if (!$('book').hidden) closeBook(); else if (!$('chat').hidden) closeChat(); else if (!$('fly').hidden) endFly(); else handsOff(); });
addEventListener('message', e => {
  const f = $('ff').firstChild; if (!f || e.source !== f.contentWindow || !e.data || e.data.sg !== 'end') return;
  if (list.length > 1) { if (at < list.length - 1) fly(list, at + 1, plant); else endFly(); }
});

// ---------- music ----------
const au = $('bgm'); au.volume = .3;
vo.addEventListener('play', () => { au.volume = .08; }); // music drops under the voice
for (const e of ['pause', 'ended']) vo.addEventListener(e, () => { au.volume = .3; });
let want = true; // always on when the page opens; the button turns it off for this visit
const ui = () => { const on = !au.paused; $('snd').setAttribute('aria-pressed', on); $('snd').setAttribute('aria-label', on ? 'Music is on. Turn it off' : 'Music is off. Turn it on'); $('snd').lastElementChild.textContent = on ? 'Music on' : 'Play music'; };
const tune = on => { want = on; if (on) au.play().catch(() => {}); else au.pause(); };
$('snd').onclick = () => tune(au.paused);
au.onplay = au.onpause = ui; ui();
// on from the start; a browser that blocks sound before a touch gets it with the first tap anywhere
const wakeUp = e => { if (!want || !au.paused || document.hidden) return; if (e && e.target.closest && e.target.closest('#snd')) return; au.play().catch(() => {}); };
{ // the opening screen: one tap lets the sound start. Skipped where the browser plays sound by itself
  const g = $('gate'), shut = () => { if (!g.isConnected || g.classList.contains('bye')) return; g.classList.add('bye'); setTimeout(() => g.remove(), 750); }; if (location.hash) g.remove(); else { au.addEventListener('playing', shut, {once: true}); g.onclick = () => { wakeUp(); shut(); }; } }
wakeUp(); for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wakeUp, {capture: true, passive: true});
document.addEventListener('visibilitychange', () => { if (document.hidden) au.pause(); else wakeUp(); }); // silent while the page is in the background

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

// ---------- first look: headings type themselves on, then the boxes dissolve in ----------
if (!calm.matches && 'IntersectionObserver' in window) {
  // Types the words into place. The rest of the line is there but hidden, so nothing on the page moves.
  const type = (el, ms, mark = () => {}) => new Promise(done => {
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), T = []; while (w.nextNode()) if (w.currentNode.data.trim()) T.push(w.currentNode);
    const parts = T.map(n => { const s = n.data, rest = document.createElement('span'); rest.className = 'rest'; rest.textContent = s; n.data = ''; n.after(rest); return {n, s, rest}; });
    const all = parts.reduce((a, p) => a + p.s.length, 0), caret = document.createElement('span'); caret.className = 'caret'; el.classList.remove('wait'); let t0 = 0, shown = 0, told = false;
    const step = now => {
      t0 = t0 || now; const k = Math.min(all, Math.floor((now - t0) / ms)); if (k !== shown || !caret.parentNode) { shown = k; let left = k; for (const p of parts) { const c = Math.min(p.s.length, left); left -= c; if (p.n.data.length !== c) { p.n.data = p.s.slice(0, c); p.rest.textContent = p.s.slice(c); } if (c && c < p.s.length || !left && c === p.s.length || !k) { p.n.after(caret); if (!left) break; } } }
      if (!told && k >= all * .5) { told = true; mark(); }
      if (k < all) return requestAnimationFrame(step);
      parts.forEach(p => { p.n.data = p.s; p.rest.remove(); }); setTimeout(() => { caret.remove(); done(); }, 450);
    }; requestAnimationFrame(step);
  });
  const pace = (el, ms, most) => Math.min(ms, most / Math.max(1, el.textContent.trim().length));
  // section, heading, boxes, text inside each box
  [['#do', 'h2', '#sect article', 'h3,p'], ['#wheel', 'h2', '.lead,#plan,#shelf,.low', ''], ['#people', 'h2', '.team,#who,.crew', ''], ['#words', 'blockquote', 'figcaption,#crewph img', ''], ['#drive', 'h2', '.dv dt,.dv dd,.dv figure', 'self'], ['#contact', 'h2', '.ct>div', '']].forEach(([s, h, b, txt]) => {
    const S = document.querySelector(s), head = S && S.querySelector(h); if (!head) return; const boxes = [...S.querySelectorAll(b)]; let go; const begun = new Promise(r => { go = r; }); let last = 0;
    head.classList.add('wait'); const own = x => txt === 'self' && !x.querySelector('img'); boxes.forEach(x => { if (own(x)) return x.classList.add('wait'); x.classList.add('fog'); if (!x.matches('img,#shelf') && !x.querySelector('img')) x.classList.add('soft'); if (txt && txt !== 'self') x.querySelectorAll(txt).forEach(t => t.classList.add('wait')); });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; const x = e.target; io.unobserve(x);
      if (x === head) return type(head, pace(head, 85, 2600), go);
      if (head.getBoundingClientRect().bottom < 60) go(); // jumped past the heading: do not wait for it
      begun.then(() => { const now = performance.now(), at = Math.max(now, last + (own(x) ? 420 : 260)); last = at; setTimeout(async () => {
        if (own(x)) return type(x, pace(x, 26, 2000));
        x.classList.add('melt'); const T = txt && txt !== 'self' ? [...x.querySelectorAll(txt)] : []; x.addEventListener('animationend', a => { if (a.target === x) x.classList.remove('fog', 'melt', 'soft'); });
        setTimeout(() => x.classList.remove('fog', 'melt', 'soft'), 2200); // never leave a box hidden
        await new Promise(r => setTimeout(r, 420)); for (const t of T) await type(t, pace(t, /H3|B/.test(t.tagName) ? 45 : 24, 1500));
      }, at - now); });
    }), {root: home, threshold: 0, rootMargin: '0px 0px -12% 0px'});
    io.observe(head); boxes.forEach(x => io.observe(x));
  });
}
}
