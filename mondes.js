/* Un vrai décor photo derrière chaque donut, jamais devant. Chaque décor arrive à sa façon, sans trait.
   p = où l'on est dans le voyage (0 = accueil, 1 = premier donut…), t = secondes */
(() => {
  const pic = p => window.IMG?.[p] || p, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = k => k * k * (3 - 2 * k), S = Math.sin;
  const debout = matchMedia('(max-aspect-ratio:9/10)'), src = n => pic(`m/ph/${n}${debout.matches ? '-tel' : ''}.webp`);
  // toutes les grandes photos de la page : version debout ou couchée selon l'écran
  const pose = () => document.querySelectorAll('img[data-photo]').forEach(i => { if (!i.dataset.perso) i.src = src(i.dataset.photo); });
  pose(); debout.addEventListener('change', pose);
  const NOMS = ['accueil', 'framboise', 'maxi', 'ville', 'mordjene', 'snickers'], L = [];
  let mx = 0, my = 0, sx = 0, sy = 0; addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } }, { passive: true });
  function monte(a) {
    a.innerHTML = NOMS.map((n, i) => `<div class="monde m${i}"><img data-photo="${n}" alt=""></div>`).join(''); pose();
    [...a.children].forEach(A => L.push({ A, i: A.firstElementChild }));
    // en local seulement : une image déposée dans v2/perso/ remplace la ville (jamais publiée)
    if (!window.IMG && /^(localhost|127\.0\.0\.1|)$/.test(location.hostname)) (async () => { for (const x of ['jpg', 'png', 'webp', 'jpeg']) { const n = new Image(); n.src = `perso/simpson.${x}`; try { await n.decode(); L[3].i.dataset.perso = 1; L[3].i.src = n.src; return; } catch {} } })();
  }
  const D = (sens, k) => { const a = k * 145 - 45; return `linear-gradient(${sens},#000 ${a.toFixed(1)}%,#0000 ${(a + 45).toFixed(1)}%)`; };
  const ARRIVE = [null, k => `radial-gradient(circle at ${debout.matches ? '50% 68%' : '73.5% 66%'},#000 ${(k * 150 - 50).toFixed(1)}%,#0000 ${(k * 150).toFixed(1)}%)`, k => D('to top', k), k => D('to left', k), k => D('125deg', k), k => D('to bottom', k)];
  let pose0 = 0; // l'accueil part exactement du cadrage du film, puis respire très doucement ; en descendant, on avance dans le trou du donut
  function accueil(m, p, t) {
    const vu = !document.documentElement.classList.contains('ouvre'); if (!vu) { m.i.style.transform = 'none'; return; } pose0 ||= t; const a = t - pose0, r = Math.min(1, a / 2), k = clamp(p) ** 1.5, tel = debout.matches;
    m.i.style.transformOrigin = tel ? '50% 68%' : '73.5% 66%'; m.i.style.transform = `translate3d(${(-sx * 1.2 * r).toFixed(3)}%,0,0) scale(${(1 + (1 - Math.cos(a * .35)) * .009 + Math.abs(sx) * .025 * r + k * 1.1).toFixed(4)})`;
  }
  function decor(p, t) {
    const N = L.length; let bas = 0, act = -1, ka = 0; sx += (mx - sx) * .06; sy += (my - sy) * .06;
    for (let i = 1; i < N; i++) { const k = clamp((p - (i - .74)) / .5); if (k >= 1) bas = i; else if (k > 0) { act = i; ka = k; } }
    L.forEach((m, i) => { const v = i === bas || i === act; if (m.v !== v) { m.v = v; m.A.style.visibility = v ? 'visible' : 'hidden'; } if (!v) return;
      const c = i === act ? ARRIVE[i](doux(ka)) : 'none'; if (m.c !== c) { m.c = c; m.A.style.webkitMaskImage = m.A.style.maskImage = c; }
      if (!i) return accueil(m, p, t); const d = clamp(p - i, -1, 1); m.i.style.transform = `translate3d(${(-sx * 1.6 + S(t * .16 + i) * .5).toFixed(3)}%,${(-sy * 1.4 - d * 2.2).toFixed(3)}%,0) scale(${(1.1 + d * .035).toFixed(4)})`; });
  }
  window.Mondes = { monte, decor };
})();
