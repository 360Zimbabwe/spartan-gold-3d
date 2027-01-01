// A gleam runs left to right across each button in view, one after another, clockwise round the screen, so people see what can be pressed.
(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), css = document.createElement('style');
  css.textContent = `gl-m{position:absolute;inset:0;border-radius:inherit;overflow:hidden;pointer-events:none;display:block;z-index:1}gl-m::before{content:"";position:absolute;top:-20%;bottom:-20%;left:0;width:max(26px,46%);background:linear-gradient(90deg,transparent,var(--gl) 45%,var(--gl) 55%,transparent);transform:translateX(-130%) skewX(-20deg);animation:gl-m .95s cubic-bezier(.4,.1,.4,1) both}@keyframes gl-m{to{transform:translateX(calc(100% * 100 / 46 + 40%)) skewX(-20deg)}}select.gl-s{background-image:linear-gradient(100deg,transparent 38%,rgba(255,255,255,.7) 50%,transparent 62%)!important;background-size:280% 100%!important;background-repeat:no-repeat!important;animation:gl-s .95s linear both}@keyframes gl-s{from{background-position:120% 0}to{background-position:-20% 0}}`;
  document.head.append(css);
  const pale = e => { let n = e; while (n && n.nodeType === 1) { const m = getComputedStyle(n).backgroundColor.match(/[\d.]+/g); if (m && (m[3] === undefined || +m[3] > .5)) return .3 * m[0] + .59 * m[1] + .11 * m[2] > 195; n = n.parentElement; } return true; };
  const shine = e => {
    if (!e.isConnected) return; dispatchEvent(new Event('sgGleam')); if (e.matches('select')) { e.classList.remove('gl-s'); void e.offsetWidth; e.classList.add('gl-s'); return setTimeout(() => e.classList.remove('gl-s'), 1000); }
    if (e.querySelector(':scope>gl-m')) return; const on = e.matches('.pin,.ctry') && e.querySelector('span') || e; if (getComputedStyle(on).position === 'static') on.style.position = 'relative';
    const g = document.createElement('gl-m'); g.setAttribute('aria-hidden', 'true'); g.style.setProperty('--gl', pale(e) ? 'rgba(242,176,30,.75)' : 'rgba(255,255,255,.75)'); on.prepend(g); setTimeout(() => g.remove(), 1000);
  };
  const seen = () => { const w = innerWidth, h = innerHeight, out = [];
    for (const e of document.querySelectorAll('button,a[href],a[data-to],.seg span,select,[role=button]')) {
      if (e.disabled || !e.checkVisibility || !e.checkVisibility({opacityProperty: true, visibilityProperty: true})) continue; const t = e.matches('.pin,.ctry') && e.querySelector('span') || e, b = t.getBoundingClientRect(); if (b.width < 8 || b.height < 8) continue;
      const x = b.left + b.width / 2, y = b.top + b.height / 2; if (x < 4 || y < 4 || x > w - 4 || y > h - 4) continue; const top = document.elementFromPoint(x, y); if (!top || !(e.contains(top) || top.contains(e) && e.matches('.pin,.ctry') || e.matches('.seg span') && top.closest('label') === e.parentNode)) continue;
      out.push({e, a: (Math.atan2(x - w / 2, h / 2 - y) + Math.PI * 2) % (Math.PI * 2)}); // 0 is twelve o'clock, growing clockwise
    } return out.sort((p, q) => p.a - q.a); };
  let free = 0, timer = 0; const round = () => { const now = performance.now(); if (calm.matches || document.hidden || now < free) return; const L = seen(); if (!L.length) return; const gap = Math.min(230, 3000 / L.length); free = now + L.length * gap + 900; L.forEach((o, i) => setTimeout(shine, i * gap, o.e)); };
  addEventListener('scroll', e => { if (e.target.id === 'tanks') return; round(); clearTimeout(timer); timer = setTimeout(round, 260); }, {passive: true, capture: true}); // while scrolling, and once more where it stops
  setInterval(round, 7000); setTimeout(round, 2500); window.sgGleam = {round, seen};
})();
