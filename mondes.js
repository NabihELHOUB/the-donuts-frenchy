/* Les cinq mondes : un décor par parfum, et une façon différente d'arriver dans chacun.
   p = où l'on est dans le voyage (0 = accueil, 1 = premier donut…), t = secondes */
(() => {
  const pic = p => window.IMG?.[p] || p, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), doux = k => k * k * (3 - 2 * k), S = Math.sin, fr = v => v - Math.floor(v);
  const I = (n, c, s = '') => `<img src="${pic(`m/${n}.webp`)}" class="${c}" style="${s}" alt="">`;
  // objets qui tombent en boucle : [image, x %, taille, vitesse, départ, tour]
  const pluie = l => l.map(([n, x, w, v, d, r]) => ({ h: I(n, 'chute', `left:${x}%;width:${w}`), f: (d0, t, H) => { const k = fr(d + t * v + d0 * .55), y = k * (H + 260) - 200; return `translate3d(${S(k * 7 + d * 9) * 14}px,${y}px,0) rotate(${(d * 360 + t * r + d0 * 160)}deg)`; } }));

  const MONDES = [
    { // accueil : la vallée vue du stand
      fond: '#f7a8b8',
      derriere: [
        { h: I('nuage', 'nua n1'), f: (d, t) => `translate3d(${S(t * .13) * 5 - d * 40}vw,0,0)` },
        { h: I('nuage', 'nua n2'), f: (d, t) => `translate3d(${S(t * .1 + 2) * 6 + d * 50}vw,0,0)` },
        { h: I('monts-rose', 'horizon'), f: d => `translate3d(0,${d * 22}%,0)` }],
      devant: [{ h: I('auvent', 'auvent'), f: d => `translate3d(0,${-Math.max(0, d) * 260}%,0)` }] },
    { // framboise : le framboisier
      fond: '#7fd2cc',
      derriere: pluie([['framboise-1', 8, '19vmin', .085, .1, 24], ['framboise-2', 72, '15vmin', .11, .55, -30], ['framboise-2', 34, '11vmin', .07, .8, 18], ['framboise-1', 86, '12vmin', .095, .3, 22], ['framboise-1', 54, '9vmin', .06, .05, -16]]),
      devant: [
        { h: I('framboise-branche', 'coin g'), f: (d, t) => `translate3d(${-Math.abs(d) * 46}%,${-Math.abs(d) * 12}%,0) rotate(${S(t * .9) * 1.5}deg)` },
        { h: I('framboise-branche', 'coin d'), f: (d, t) => `translate3d(${Math.abs(d) * 46}%,${-Math.abs(d) * 12}%,0) rotate(${S(t * .8 + 2) * 1.5}deg)` },
        { h: I('framboise-tas', 'tas'), f: d => `translate3d(-50%,${clamp(-d * 150, -34, 110)}%,0)` }] },
    { // Kinder Maxi : la ville de carrés, au bord du lait
      fond: '#ffcf1f',
      derriere: pluie([['carre-1', 12, '15vmin', .09, .2, 40], ['carre-2', 70, '18vmin', .075, .7, -34], ['barre', 40, '34vmin', .055, .45, 14], ['carre-2', 88, '11vmin', .1, .95, 50], ['carre-1', 30, '10vmin', .065, .02, -44]]),
      devant: [
        { h: '<div class="moitie g"><img src="' + pic('m/choco-tas.webp') + '" alt=""></div>', f: d => `translate3d(0,${clamp(Math.abs(d) * 175 - 4, 0, 115)}%,0)` },
        { h: '<div class="moitie d"><img src="' + pic('m/choco-tas.webp') + '" alt=""></div>', f: d => `translate3d(0,${clamp(Math.abs(d) * 215 - 4, 0, 115)}%,0)` },
        { h: I('lait', 'mer-lait'), f: (d, t) => `translate3d(calc(-50% + ${S(t * .55) * 22}px),${S(t * 1.1) * 3 + clamp(d * 60, -30, 60)}%,0)` }] },
    { // Simpson : une petite ville de dessin animé, à nous
      fond: '#8fd3f4',
      derriere: [
        { h: I('nuage', 'nua s1'), f: (d, t) => `translate3d(${fr(t * .012 + .2) * 150 - 40}vw,0,0)` },
        { h: I('nuage', 'nua s2'), f: (d, t) => `translate3d(${fr(t * .018 + .7) * 150 - 40}vw,0,0)` },
        { h: I('nuage', 'nua s3'), f: (d, t) => `translate3d(${fr(t * .009 + .45) * 150 - 40}vw,0,0)` },
        { h: I('ville', 'ville'), f: d => `translate3d(calc(-50% - ${d * 34}%),${Math.max(0, Math.abs(d) - .3) * 60}%,0)` }],
      devant: [{ h: I('auto', 'auto'), f: (d, t) => `translate3d(${clamp(d * 1.5 + .42, -.6, 1.5) * 100}vw,${-Math.abs(S(t * 7)) * 5}px,0) rotate(${S(t * 7) * .9}deg)` }] },
    { // El Mordjene : les pots et la pâte étalée
      fond: '#dda35f',
      derriere: [{ h: I('pate', 'pate'), f: d => `translate3d(0,${d * -5}%,0) scale(1.14)` },
        { h: I('spatule', 'spatule'), f: (d, t) => `translate3d(${clamp(-d * 150, -110, 110)}%,${S(t * 1.2) * 5}%,0) rotate(${S(t * .8) * 5 - 8}deg)` }],
      devant: [
        ...[['pot-ferme', 'p1', 1.1], ['pot-ouvert', 'p2', .7], ['pot-ferme', 'p3', 1.4], ['pot-ouvert', 'p4', .9], ['pot-ferme', 'p5', 1.2]].map(([n, c, v], i) => ({ h: I(n, 'pot ' + c), f: (d, t) => `translate3d(0,${clamp(Math.abs(d) * 230 * v - 12 * v, 0, 140)}%,0) rotate(${S(t * 1.1 + i * 2) * 1.6 + clamp(d * 24, -9, 9)}deg)` }))] },
    { // Snickers : caramel et cacahuètes
      fond: '#f7a8b8',
      derriere: pluie([['cacahuete-1', 10, '11vmin', .13, .1, 60], ['snack', 58, '46vmin', .06, .62, 16], ['cacahuete-2', 80, '13vmin', .11, .35, -50], ['cacahuete-1', 38, '9vmin', .09, .8, 70], ['snack', -8, '38vmin', .05, .15, -12], ['cacahuete-2', 24, '12vmin', .12, .5, -60], ['cacahuete-1', 90, '8vmin', .1, .9, 44]]),
      devant: [
        { h: I('caramel', 'coule'), f: (d, t) => `translate3d(-50%,${clamp(Math.abs(d) * -150, -110, 0)}%,0) scaleY(${1 + S(t * .7) * .035})` },
        { h: I('cacahuete-tas', 'tas'), f: d => `translate3d(-50%,${clamp(Math.abs(d) * 190 - 6, 0, 115)}%,0)` }] },
  ];

  // grand écran : une fois la page prête, chaque décor passe en 4K, sans clignoter
  const grand = () => { if (window.IMG || innerWidth * Math.min(devicePixelRatio || 1, 3) < 2100) return; const l = [arr, dev].flatMap(z => [...z.querySelectorAll('img')]); (async () => { for (const i of l) { const s = i.src.replace(/\/m\/([a-z0-9-]+\.webp)$/, '/m/4k/$1'), n = new Image(); n.src = s; try { await n.decode(); i.src = s; } catch {} } })(); };
  addEventListener('load', () => setTimeout(grand, 5000));

  let arr, dev, W = 0, H = 0; const L = [];
  function monte(a, b) {
    arr = a; dev = b;
    MONDES.forEach((m, i) => {
      const A = document.createElement('div'), B = document.createElement('div'); A.className = 'monde m' + i; B.className = 'monde m' + i; A.style.background = m.fond;
      A.innerHTML = m.derriere.map(x => x.h).join(''); B.innerHTML = m.devant.map(x => x.h).join('') ; a.append(A); b.append(B);
      const f = [...m.derriere.map((x, j) => [A.children[j], x.f]), ...m.devant.map((x, j) => [B.children[j], x.f])]; L.push({ A, B, f });
    });
    // ce qui mène chaque arrivée : lait qui monte, nuages qui passent, spatule qui étale, caramel qui tombe
    const bord = document.createElement('div'); bord.className = 'bords';
    bord.innerHTML = I('lait', 'b-lait') + '<div class="b-nuages">' + Array.from({ length: 12 }, (_, i) => I('nuage', '', `top:${i * 8.6 - 7}%;left:${(i % 2) * -10}vmin;width:${52 + (i % 3) * 12}vmin`)).join('') + '</div>' + I('spatule', 'b-spatule') + I('caramel', 'b-caramel'); b.append(bord); L.bord = [...bord.children];
    taille(); addEventListener('resize', taille);
  }
  const taille = () => { W = arr.clientWidth; H = arr.clientHeight; };
  const pts = l => `polygon(${l.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
  /* la forme qui ouvre le monde n° i, k de 0 à 1 */
  const ARRIVE = [null,
    (k, t) => { const R = Math.hypot(W, H) * 1.12 * k, cx = W / 2, cy = H * 1.02, l = []; for (let a = 0; a < 120; a++) { const q = a / 120 * 6.2832, r = R * (1 + .13 * S(q * 7 + 1) * (1 - k) + .08 * S(q * 11 + t) * (1 - k)); l.push([cx + r * Math.cos(q), cy + r * S(q)]); } return pts(l); },
    k => { const y = (1 - k) * (H * 1.3) - H * .12; L.bord[0].style.transform = `translate3d(calc(-50% + ${(k - .5) * 90}px),${y - H * .10}px,0)`; return `inset(${clamp(y, 0, H)}px 0 0 0)`; },
    k => { const x = (1 - k) * (W * 1.0 + H * .9) - H * .45; L.bord[1].style.transform = `translate3d(${x - H * .22}px,0,0)`; return `inset(0 0 0 ${clamp(x, 0, W)}px)`; },
    k => { const n = 4, q = k * n, b = Math.min(n - 1, q | 0), u = doux(q - b), h = H / n, y = b * h, droite = b % 2 === 0, x = droite ? u * (W + h) - h / 2 : W - u * (W + h) + h / 2, l = [[0, 0], [W, 0]], arc = []; for (let a = 0; a <= 10; a++) { const g = a / 10 * Math.PI; arc.push([x + (droite ? 1 : -1) * S(g) * h * .42, y + h * a / 10]); }
      L.bord[2].style.transform = `translate3d(${x - W * .1}px,${y + h * .3}px,0) rotate(${droite ? 62 : 118}deg)`;
      if (droite) l.push([W, y], ...arc, [0, y + h]); else l.push([W, y + h], ...arc.reverse(), [0, y]); return pts(l); },
    k => { const y = k * (H * 1.32) - H * .02; L.bord[3].style.transform = `translate3d(-50%,${y - H * .30}px,0)`; return `inset(0 0 ${clamp(H - y, 0, H)}px 0)`; }];
  function decor(p, t) {
    const N = MONDES.length; let bas = 0, act = -1, ka = 0;
    for (let i = 1; i < N; i++) { const k = clamp((p - (i - .72)) / .46); if (k >= 1) bas = i; else if (k > 0) { act = i; ka = k; } }
    L.bord.forEach((b, j) => { const v = act === j + 2; b.style.visibility = v ? 'visible' : 'hidden'; });
    L.forEach((m, i) => { const v = i === bas || i === act, s = v ? 'visible' : 'hidden'; if (m.v !== s) { m.v = s; m.A.style.visibility = m.B.style.visibility = s; m.A.style.contentVisibility = m.B.style.contentVisibility = v ? 'visible' : 'hidden'; } if (!v) return;
      const c = i === act ? ARRIVE[i](doux(ka), t) : 'none'; if (m.c !== c) { m.c = c; m.A.style.clipPath = c; m.B.style.clipPath = c; m.A.style.webkitClipPath = m.B.style.webkitClipPath = c; }
      const d = p - i; for (const [e, f] of m.f) e.style.transform = f(d, t, H); });
  }
  window.Mondes = { monte, decor };
})();
