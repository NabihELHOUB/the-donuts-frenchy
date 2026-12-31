/* Les scènes filmées. « suite » : les images d'un travelling, avancées par le doigt (donc jamais « une vidéo qui tourne »).
   Un fichier f/<nom>.bin = nombre d'images, tailles, puis les images WebP. Seules les voisines de l'image montrée restent décodées. */
(() => {
  const debout = matchMedia('(max-aspect-ratio:9/10)'), calme = matchMedia('(prefers-reduced-motion:reduce)').matches, url = f => window.IMG?.[f] || f, nom = n => n + (debout.matches ? '-tel' : '');
  function suite(cv, base) {
    const x = cv.getContext('2d', { alpha: false }), V = 5; let B = null, prets = new Map(), encours = new Set(), vue = -1, but = 0, cur = -1, version = 0, charge = false;
    async function charger() {
      if (charge || calme) return; charge = true; const v = ++version;
      try { const b = await (await fetch(url(`f/${nom(base)}.bin`))).arrayBuffer(), t = new Uint32Array(b, 0, 1)[0], l = new Uint32Array(b, 4, t); if (v !== version) return; let o = 4 + 4 * t; B = Array.from(l, n => { const r = new Blob([new Uint8Array(b, o, n)], { type: 'image/webp' }); o += n; return r; }); demande(); } catch { charge = false; }
    }
    function demande() {
      if (!B) return; const c = Math.round(but), v = version;
      for (const [i, m] of prets) if (Math.abs(i - c) > V + 2) { m.close?.(); prets.delete(i); }
      for (let d = 0; d <= V; d++) for (const i of d ? [c + d, c - d] : [c]) { if (i < 0 || i >= B.length || prets.has(i) || encours.has(i) || encours.size > 3) continue; encours.add(i); createImageBitmap(B[i]).then(m => { encours.delete(i); if (v !== version || Math.abs(i - but) > V + 3) return m.close?.(); prets.set(i, m); peins(); demande(); }, () => encours.delete(i)); }
    }
    function peins() { let m = -1; for (const i of prets.keys()) if (m < 0 || Math.abs(i - but) < Math.abs(m - but)) m = i; if (m < 0 || m === vue) return; const b = prets.get(m); if (cv.width !== b.width || cv.height !== b.height) { cv.width = b.width; cv.height = b.height; } x.drawImage(b, 0, 0); vue = m; cv.classList.add('pret'); }
    debout.addEventListener('change', () => { version++; for (const m of prets.values()) m.close?.(); prets.clear(); encours.clear(); B = null; vue = -1; charge = false; cv.classList.remove('pret'); charger(); });
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); charger(); } }, { rootMargin: '250% 0px' }).observe(cv);
    return k => { if (!B) return; const g = k * (B.length - 1); cur = cur < 0 ? g : cur + (g - cur) * .2; if (Math.abs(g - cur) < .05) cur = g; but = cur; peins(); demande(); };
  }
  // la version 4K dès que l'écran a assez de points (téléphones récents compris), sauf en économie de données
  const grand = () => !window.IMG && !navigator.connection?.saveData && Math.max(innerWidth, innerHeight) * (devicePixelRatio || 1) > 1950;
  // une vidéo en boucle qui ne tourne que quand on la voit ; l'image fixe dessous sert de secours
  function boucle(v, base) {
    v.muted = true; v.playsInline = true; if (calme) return v.remove(); let pose = false, vu = false; const joue = () => vu && pose ? v.play().catch(() => {}) : v.pause(), met = () => { v.src = url(`f/${nom(base)}${grand() ? '-4k' : ''}.mp4`); pose = true; joue(); }; addEventListener('touchend', () => { if (vu && pose && v.paused) joue(); }, { passive: true }); v.addEventListener('playing', () => v.classList.add('pret'));
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); met(); } }, { rootMargin: '200% 0px' }).observe(v);
    new IntersectionObserver(e => { vu = e.at(-1).isIntersecting; if (pose) joue(); }, { rootMargin: '10% 0px' }).observe(v);
    debout.addEventListener('change', () => { if (pose) { v.classList.remove('pret'); met(); } });
  }
  window.Films = { grand, suite, boucle, url, nom, debout };
})();
