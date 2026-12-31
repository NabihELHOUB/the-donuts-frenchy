/* Le stand, de haut en bas : douze passages entre les sections, jamais deux fois le même.
   Chaque passage lit k, de 0 (il entre par le bas de l'écran) à 1 (il est passé). */
(() => {
  const { pic, par, calme } = window.Site, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = k => k * k * (3 - 2 * k), S = Math.sin, C = Math.cos;
  const alea = g => () => (g = (g * 16807) % 2147483647) / 2147483647, p = n => $(`[data-p="${n}"]`), etroit = () => innerWidth < 700;
  const entre = (el, a = 1, b = 0) => { const r = el.getBoundingClientRect(); return clamp((innerHeight * a - r.top) / (innerHeight * (a - b) || 1)); }; // haut du bloc : de a à b de l'écran
  const colle = el => { const r = el.getBoundingClientRect(); return clamp(-r.top / (r.height - innerHeight)); }; // bloc collant
  const P = {}, DESSUS = ['framboise', 'simpson', 'maxi', 'citron', 'nutella', 'kitkat', 'mordjene', 'snickers', 'shokobon', 'country'];

  // 1. Le défilé : les donuts passent de droite à gauche et tirent le beige derrière eux
  { const el = p('defile'), z = el.querySelector('.rangs'), tete = el.firstElementChild, r = alea(7), N = 5, M = 6, l = [], noms = [...DESSUS, 'marseillais'], pleins = ['nutella', 'country', 'snickers', 'shokobon', 'snickers']; tete.querySelector('.beige').remove();
    const bandes = Array.from({ length: N }, (_, y) => { const b = document.createElement('i'); b.className = 'beige'; b.style.top = `calc(${y * 100 / N}% - 1px)`; b.style.height = `calc(${100 / N}% + 2px)`; tete.prepend(b); return b; });
    for (let y = 0; y < N; y++) for (let x = 0; x < M; x++) { const i = window.Donut3D.el(x === 3 ? pleins[y] : noms[(y * 4 + x * 3) % noms.length]); z.append(i); l.push({ i, y, x, s: x === 3 ? 1.16 : .96 + r() * .16 }); }
    P.defile = () => { const k = colle(el), W = innerWidth, H = tete.clientHeight, h = H / N * 1.1, L = M * h * .92, x0 = W + h * .3 - k * (W + L + h * .9);
      for (const o of l) { const X = x0 + o.x * h * .92 + (o.y % 2) * h * .4, s = h * o.s; if (o.w !== s) { o.w = s; o.i.style.width = s * 1.1 + 'px'; } if (o.x === 3) bandes[o.y].style.transform = `translate3d(${clamp(X + s / 2, 0, W)}px,0,0)`; const vu = X > -s * 1.1 && X < W + s * .1; o.i.style.visibility = vu ? 'visible' : 'hidden'; if (vu) o.i.style.transform = `translate3d(${X - s * .05}px,${(o.y + .5) * H / N - s * .55}px,0) rotate(${(X / s) * 114.6}deg)`; } }; }

  // la carte : de vrais vermicelles posés sur le glaçage ; ils s'écartent du doigt et jaillissent quand on choisit
  { const c = $('[data-verm]'), sec = $('.carte'), x = c.getContext('2d'), r = alea(11), V = [], F = new Image(); F.src = pic('m/mat/vermicelles.webp'); let W, H, d, vu = false, px = -999, py = -999;
    const dim = () => { d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; c.width = W * d; c.height = H * d; const col = etroit() ? [0, .5, 1] : [0, .27, .5, .73, 1], n = etroit() ? 24 : 58; V.length = 0; for (let i = 0; i < n; i++) V.push({ x: (col[i % col.length] + (r() - .5) * (etroit() ? .1 : .07)) * W, y: r() * (H + 60), a: r() * 6.3, w: 0, z: .8 + r() * .35, c: r() * 16 | 0, vx: 0, vy: 0 }); }; dim(); let l0 = innerWidth; addEventListener('resize', () => { if (innerWidth !== l0) { l0 = innerWidth; dim(); } });
    addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; }, { passive: true }); addEventListener('pointerup', () => { px = -999; }, { passive: true });
    addEventListener('donut-pris', e => { if (calme) return; const b = e.detail.querySelector('.rond').getBoundingClientRect(), t = c.getBoundingClientRect().top; for (let i = 0; i < 34; i++) { const a = r() * 6.3, v = 220 + r() * 480; V.push({ x: b.left + b.width / 2, y: b.top + b.height / 2 - t, a: r() * 6, w: (r() - .5) * 14, z: .9 + r() * .5, c: r() * 16 | 0, vx: C(a) * v, vy: S(a) * v - 240, vie: 1.1 }); } });
    let t0 = 0; const boucle = t => { if (!vu) return; requestAnimationFrame(boucle); const dt = Math.min(.05, (t - t0) / 1000 || .016); t0 = t; const h = c.getBoundingClientRect().top, b = sec.getBoundingClientRect(), off = h - b.top, bas = b.bottom - h - 60, M = H + 60; x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); if (!F.naturalWidth) return;
      for (let i = V.length; i--;) { const v = V[i], L = 31 * v.z, G = L * .375; let y = v.y;
        if (v.vie !== undefined) { v.vie -= dt; if (v.vie <= 0) { V.splice(i, 1); continue; } v.vy += 900 * dt; } else { y = ((v.y - off) % M + M) % M - 30; if (y > bas) continue; const ex = v.x - px, ey = y + h - py, q = Math.hypot(ex, ey) || 1; if (q < 70) { v.vx += ex / q * 700 * dt; v.vy += ey / q * 700 * dt; v.w += ex * .02 * dt; } v.vx *= .86; v.vy *= .86; v.w *= .86; }
        v.x += v.vx * dt; v.y += v.vy * dt; v.a += v.w * dt; const vol = v.vie !== undefined; x.globalAlpha = vol ? Math.min(1, v.vie * 3) : 1;
        if (!vol) { x.save(); x.translate(v.x + 1.5, y + 3); x.rotate(v.a); x.fillStyle = '#7a4a2a40'; x.beginPath(); x.roundRect(-L * .47, -G * .36, L * .94, G * .72, G * .36); x.fill(); x.restore(); }
        x.save(); x.translate(v.x, y); x.rotate(v.a); x.drawImage(F, v.c * 160, 0, 160, 60, -L / 2, -G / 2, L, G); x.restore(); } };
    new IntersectionObserver(e => { const o = vu; vu = e[0].isIntersecting; if (vu && !o) requestAnimationFrame(boucle); }).observe(sec);
    const io = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('vu'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' }); $$('.grille li').forEach((li, i) => { li.style.setProperty('--d', (i % 4) * 70 + 'ms'); io.observe(li); }); }

  // 2. Le vrai glaçage déborde de la carte et coule sur le bois : chaque goutte s'allonge, son bout reste rond.
  //    G = pour chaque goutte de la photo : gauche, droite, début du bout, fin (en pixels de la photo, Y = bas de la nappe de glaçage)
  { const c = p('coulis'), x = c.getContext('2d'), G = [[0, 332, 493, 677], [332, 466, 799, 859], [466, 715, 493, 736], [715, 891, 538, 650], [891, 1127, 774, 988], [1127, 1321, 323, 463], [1321, 1432, 634, 698], [1432, 1680, 642, 851], [1680, 2000, 469, 606]], Y = 303, A = new Image(), O = new Image(), r = alea(23), D = [0, 1, 2, 3].map(() => G.map(() => [r() * .3, .5 + r() * .25])); let der = ''; A.src = pic('m/mat/coulure.webp'); O.src = pic('m/mat/coulure-ombre.webp');
    P.coulis = () => { if (!A.naturalWidth || !O.naturalWidth) return; const W = c.clientWidth, L = etroit() ? 760 : 1180, s = L / 2000, H = Math.ceil(992 * s) + 20, d = Math.min(2, devicePixelRatio || 1), k = calme ? 1 : entre(c, 1.02, -.12), cle = W + '|' + k.toFixed(4); if (cle === der) return; der = cle; if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); c.style.height = H + 'px'; }
      x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); const n = Math.ceil((W / L - 1) / 2);
      for (const [im, q, dx, dy] of [[O, .25, 9, 13], [A, 1, 0, 0]]) for (let t = -n; t <= n; t++) { const miroir = t & 1, g = W / 2 + (t - .5) * L; x.save(); x.translate(g + dx + (miroir ? L : 0), dy); x.scale(miroir ? -s : s, s);
        G.forEach(([a, b, tb, fin], i) => { const [re, du] = D[(t + 4) % 4][i], m = .05 + 1.0 * doux(clamp((k - re) / du)), y = Y + (tb - Y) * m; x.drawImage(im, a * q, Y * q, (b - a) * q, (tb - Y) * q, a, Y, b - a, y - Y + 1.5); x.drawImage(im, a * q, tb * q, (b - a) * q, (fin - tb) * q, a, y, b - a, fin - tb); });
        x.drawImage(im, 0, 0, 2000 * q, Y * q, 0, 0, 2000, Y + 1); x.restore(); } }; A.onload = O.onload = () => P.coulis(); }

  // 3. La nappe se déplie, pli après pli
  { const el = p('nappe'), l = [...el.children], mots = $$('.place h2,.place .intro'), sec = el.parentElement; let nb = ''; P.nappe = () => { const w = sec.clientWidth, h = sec.clientHeight, s = Math.max(w, h), z = w + '|' + h; if (z !== nb) { nb = z; sec.style.setProperty('--ns', s + 'px'); sec.style.setProperty('--nx', (w - s) / 2 + 'px'); } const k = entre(el, .95, .42); l.forEach((e, i) => { const q = doux(clamp(k * 3 - i)); e.style.transform = `rotateX(${(1 - q) * -92}deg)`; e.style.visibility = q > .01 ? 'visible' : 'hidden'; e.style.filter = `brightness(${.72 + q * .28})`; }); const o = doux(clamp(k * 3 - 2)); mots.forEach(m => m.style.opacity = o); }; }

  // 4. Les feuilles d'or se retournent et recouvrent la nappe
  { const el = p('or'), r = alea(5), l = [], n = etroit() ? 5 : 11, m = 7; for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const e = Math.abs(y - 3) / 3; if (r() < e * e * .8) continue; const i = new Image(); i.src = pic(`m/mat/or-${1 + (r() * 9 | 0)}.webp`); i.alt = ''; const s = (e < .1 ? 2.75 : e < .4 ? 2.3 : 1.6 - e * .7) * 100 / n; i.style.cssText = `width:${s}%;left:${(x + .5) / n * 100 - s / 2 + (r() - .5) * 5}%;top:${(y + .5) / m * 100}%`; el.append(i); l.push([i, y / m * .45 + r() * .25, r() * 360, r() < .5 ? 1 : -1, e]); }
    P.or = t => { const k = entre(el, 1.05, -.1); for (const [i, d, a, s, e] of l) { const q = doux(clamp((k - d * .55) / .22)); i.style.transform = `translate3d(0,-50%,0) rotate(${a}deg) rotate${s > 0 ? 'X' : 'Y'}(${(1 - q) * 88 + (e > .4 ? S(t * 1.3 + a) * 26 : 0)}deg)`; i.style.opacity = q > .02 ? 1 : 0; } }; }

  // Dubaï : on tourne autour du donut géant, au rythme du doigt
  { const el = p('dubai'), e = el.querySelector('.echoppe'), h = el.querySelector('h2'), c = el.firstElementChild, va = Films.suite(el.querySelector('canvas'), 'geant'); P.dubai = () => { const k = colle(el), a = entre(el, 1, 0); va(k); e.style.transform = `scale(${1.08 - a * .08})`; h.style.opacity = clamp(a * 3 - 1.6); const b = el.getBoundingClientRect().bottom / innerHeight; c.style.setProperty('--ha', 20 * (1 - a) + '%'); c.style.setProperty('--ba', 100 - 26 * clamp((1.25 - b) * 4) + '%'); }; }

  // 5. Les étagères glissent l'une après l'autre, avec leurs donuts
  { const el = p('planches'), n = 4; el.innerHTML = Array.from({ length: n }, (_, y) => `<div>${Array.from({ length: etroit() ? 5 : 11 }, (_, x) => window.Donut3D.html(DESSUS[(x * 3 + y * 2) % 10])).join('')}<img class="bois" src="${pic('m/ph/planche.webp')}" alt="" loading="lazy"></div>`).join(''); const l = [...el.children];
    P.planches = () => { const k = entre(el, 1, .02); l.forEach((e, i) => { const q = 1 - Math.pow(1 - clamp((k - i * .15) / .42), 3); e.style.transform = `translate3d(${(i % 2 ? 1 : -1) * (1 - q) * 104}%,0,0)`; }); }; }

  // le muret dans le stand : une seule image, tout avance ensemble, rien ne se décale
  { const el = p('mur'), e = el.querySelector('.echoppe'); P.mur = () => { e.style.transform = `scale(${1 + doux(colle(el)) * (etroit() ? .16 : .34)})`; }; }

  // 6. Le couvercle de la box s'ouvre
  { const el = p('couvercle'), c = el.firstElementChild; P.couvercle = () => { const k = doux(entre(el, .8, .02)); c.style.transform = `rotateX(${k * 112}deg)`; c.style.filter = `brightness(${1 - S(k * 3.1) * .22})`; }; }
  // de vrais donuts, vus de dessus, posés un peu partout
  { const el = p('poses'), r = alea(3), E = etroit() ? [[88, 3, 34], [4, 13.5, 30], [97, 22, 26], [3, 90, 36], [58, 97, 30], [97, 83, 34], [44, 2, 20]] : [[6, 12, 15], [90, 9, 17], [72, 22, 9], [97, 46, 12], [2, 48, 13], [93, 88, 16], [68, 95, 12], [36, 94, 10], [6, 90, 15], [50, 6, 9], [30, 15, 7]], l = E.map(([x, y, w], i) => { const e = window.Donut3D.el(DESSUS[(i * 3) % 10]); e.style.cssText = `left:${x}%;top:${y}%;width:${w}vw`; el.append(e); return [e, r() * 360, (r() - .5) * 90]; });
    P.poses = () => { const b = el.getBoundingClientRect(), k = (innerHeight - b.top) / (innerHeight + b.height); for (const [e, a, v] of l) e.style.transform = `translate(-50%,-50%) translate3d(0,${(k - .5) * v}px,0) rotate(${a + k * v * 1.6}deg)`; }; }

  // 7. La mer : le Marseillais flotte vraiment, la houle ne s'arrête pas
  { const el = p('cote'), e = el.querySelector('.echoppe'); Films.boucle(el.querySelector('video'), 'flotte'); P.cote = () => { const k = entre(el, 1, -.6); e.style.transform = `translate3d(0,${(k - .5) * 4}%,0) scale(1.03)`; }; }

  // 8. On survole le glaçage, on se place au-dessus du trou, et on passe à travers le donut
  { const el = p('trou'), [b, j, ti] = el.firstElementChild.children, [c1, c2] = b.querySelectorAll('canvas'), v1 = Films.suite(c1, 'glacage'), v2 = Films.suite(c2, 'plonge'); P.trou = () => { const k = colle(el), q = doux(clamp((k - .86) / .08)), n = clamp((k - .56) / .3);
      v1(calme ? 1 : clamp((k - .05) / .51)); v2(n); c2.style.visibility = n > 0 ? 'visible' : 'hidden'; b.style.opacity = calme ? 1 : doux(clamp(k / .09)); b.style.visibility = q >= 1 ? 'hidden' : 'visible';
      j.style.opacity = doux(clamp((k - .82) / .05)); ti.style.opacity = q; ti.style.transform = `translate3d(0,${(1 - q) * 30}px,0)`; }; }
  // les avis sont des tickets de commande qui se balancent sur la tringle
  { const z = $('[data-avis]'), l = [...z.children]; let x0 = 0, v = 0, a = 0, w = 0, vu = false; const b = () => { if (!vu) return; requestAnimationFrame(b); const x = z.scrollLeft; v += (x - x0) * .10; x0 = x; w += -a * .045; w *= .95; a += w + v * .5; v *= .7; a = clamp(a, -13, 13); l.forEach((e, i) => e.style.rotate = `${(a * (1 + (i % 3) * .12) + S(performance.now() / 1400 + i) * .7).toFixed(2)}deg`); }; if (!calme) new IntersectionObserver(e => { const o = vu; vu = e[0].isIntersecting; if (vu && !o) { x0 = z.scrollLeft; b(); } }).observe(z); }

  // 9. Le fil : les vraies photos de la boutique défilent, chaque colonne à son pas
  { const el = p('fil'), F = ['bapteme', 'sirene-dessus', 't-coeurs', 'noel', 't-montee', 'p-marseillais', 't-halloween', 'sirene', 't-merci', 'p-mariage', 't-shower', 'p-dubai'], n = etroit() ? 3 : 5; el.innerHTML = Array.from({ length: n }, (_, i) => `<div>${Array.from({ length: etroit() ? 8 : 5 }, (_, j) => `<img src="${pic(`img/${F[(i * 5 + j * 3 + (i > 2)) % 12]}.webp`)}" alt="" loading="lazy">`).join('')}</div>`).join(''); const l = [...el.children];
    P.fil = () => { const r = el.getBoundingClientRect(), k = clamp((innerHeight - r.top) / (innerHeight + r.height)); l.forEach((c, i) => c.style.transform = `translate3d(0,${(i % 2 ? k - .5 : .5 - k) * (26 + i * 5)}%,0)`); }; }
  // de vrais biscuits en cœur montent derrière les photos
  { const z = $('.coeurs'), r = alea(17); z.innerHTML = Array.from({ length: etroit() ? 7 : 13 }, (_, i) => `<img src="${pic(`m/mat/coeur-${1 + i % 9}.webp`)}" alt="" loading="lazy" style="left:${r() * 94}%;width:${44 + r() * 42}px;animation-duration:${13 + r() * 9}s;animation-delay:${-r() * 22}s">`).join(''); }

  // 10. Les vraies guirlandes s'allument, ampoule après ampoule
  { const el = p('guirlande'), a = el.querySelector('.allume'), e = el.firstElementChild; P.guirlande = t => { const k = doux(entre(el, .62, .02)), b = -14 + k * 128; a.style.webkitMask = a.style.mask = `linear-gradient(100deg,#000 ${b - 14}%,#0000 ${b}%)`; a.style.opacity = k < 1 ? 1 : .955 + S(t * 7) * S(t * 2.3) * .045; e.style.transform = `translate3d(0,${(1 - entre(el, 1, -.6)) * 5}%,0) scale(1.06)`; }; }

  // 11. La rue : on s'approche de l'ardoise
  { const el = p('rue'), e = el.firstElementChild; P.rue = () => { e.style.transform = `scale(${1.07 - doux(entre(el, 1, 0)) * .07})`; }; }

  // 12. On croque dans le donut, bouchée après bouchée
  { const el = p('croque'), e = el.querySelector('.echoppe'), va = Films.suite(el.querySelector('canvas'), 'croque'); P.croque = () => { const k = colle(el); va(clamp((k - .04) / .88)); e.style.setProperty('--cb', 100 - 22 * clamp((k - .8) * 6) + '%'); }; }
  // les ampoules du stand baissent
  { const el = p('ferme'), i = el.firstElementChild; P.ferme = () => { const r = el.getBoundingClientRect(), k = doux(clamp((innerHeight - r.top - r.height * .6) / (r.height * .7))); i.style.filter = `brightness(${1.1 - k * .6})`; }; }

  // les matières se chargent un peu avant d'arriver à l'écran
  { const o = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('pres'); o.unobserve(e.target); } }), { rootMargin: '180% 0px' }); $$('main > section, main > .fil').forEach(e => o.observe(e)); }

  // une seule boucle, qui ne touche que ce qui est à l'écran
  const vus = new Set(), io = new IntersectionObserver(l => { l.forEach(e => { const n = e.target.dataset.p; e.isIntersecting ? vus.add(n) : vus.delete(n); }); if (vus.size && !tourne) { tourne = true; requestAnimationFrame(pas); } }, { rootMargin: '25% 0px 25% 0px' }); let tourne = false;
  function pas(t) { if (!vus.size) { tourne = false; return; } requestAnimationFrame(pas); if (document.hidden) return; for (const n of vus) P[n](calme ? 1 : t / 1000); }
  for (const n of Object.keys(P)) { P[n](0); io.observe(p(n)); }
})();
