/* Tous les donuts du site, en volume : dessus = la vraie photo de la boutique, tranche et dessous = la pâte dorée.
   scene()/donut() : le voyage. html()/el() : un donut n'importe où dans la page, dessiné par un seul moteur partagé. */
(() => {
  const T = window.THREE, S = Math.sin, lien = p => window.IMG?.[p] || p, calme = matchMedia('(prefers-reduced-motion: reduce)').matches, geo = {}, tex = {};
  // brillance du dessus, épaisseur (les photos prises de côté montrent déjà la leur)
  const F = { framboise: [.55, .37], citron: [.4, .36], maxi: [.4, .37], simpson: [.35, .37], mordjene: [.3, .37], snickers: [.4, .38], country: [.4, .36], nutella: [.45, .37], kitkat: [.25, .37], shokobon: [.35, .37], marseillais: [.4, .32], bueno: [.4, .3], 'bueno-white': [.2, .3], dubai: [.3, .28], gros: [.3, .28], mms: [.1, .28], speculoos: [0, .28], main: [.2, .2] };
  const SENS = -1, COTE = ['bueno', 'bueno-white', 'dubai', 'gros', 'mms', 'speculoos', 'marseillais', 'main'];
  const image = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = lien(s); });
  const pixels = (im, n) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n); return x.getImageData(0, 0, n, n).data; };

  const VS = 'varying vec2 vUv; varying vec3 vO, vN; void main(){ vUv=uv; vO=normal; vN=normalize(mat3(modelMatrix)*normal); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  const COM = 'uniform sampler2D map; uniform float brille; varying vec2 vUv; varying vec3 vO, vN; const vec3 L=vec3(-.32,.62,.716); ';
  // dessus : la photo garde sa lumière, on ne corrige que ce qui change quand le donut bouge
  const DESSUS = COM + `float lu(vec2 p){ return dot(texture2D(map,p).rgb,vec3(.3,.59,.11)); }
    void main(){ vec4 c=texture2D(map,vUv); if(c.a<.02) discard; float e=.004; vec2 g=vec2(lu(vUv+vec2(e,0.))-lu(vUv-vec2(e,0.)),lu(vUv+vec2(0.,e))-lu(vUv-vec2(0.,e)))*smoothstep(.93,1.,min(min(texture2D(map,vUv+vec2(.006,0.)).a,texture2D(map,vUv-vec2(.006,0.)).a),min(texture2D(map,vUv+vec2(0.,.006)).a,texture2D(map,vUv-vec2(0.,.006)).a)));
      vec3 n=normalize(vN), a=normalize(vO); float r=(.62+.38*max(dot(n,L),0.))/(.62+.38*max(dot(a,L),0.)); vec3 q=normalize(n-vec3(g*.55,0.)); vec3 h=normalize(L+vec3(0.,0.,1.));
      float s=pow(max(dot(q,h),0.),46.)-pow(max(dot(a,h),0.),46.)*.75; c.rgb*=clamp(r,.6,1.35); c.rgb+=c.a*brille*max(s,0.)*.5*smoothstep(.2,.65,a.z); gl_FragColor=c; }`;
  // dessous : pâte frite, dorée, avec sa bande claire à la tranche
  const DESSOUS = COM + `float al(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
    float br(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(al(i),al(i+vec2(1.,0.)),f.x),mix(al(i+vec2(0.,1.)),al(i+vec2(1.,1.)),f.x),f.y); }
    void main(){ float a=texture2D(map,vUv).a; if(a<.02) discard; vec3 n=normalize(vN); float z=clamp(-vO.z,0.,1.), m=br(vUv*9.)*.5+br(vUv*23.)*.3+br(vUv*70.)*.2, t=smoothstep(.12,.62,z+(m-.5)*.22);
      vec3 c=mix(vec3(.965,.80,.52),vec3(.80,.47,.17),t); c=mix(c,vec3(.62,.32,.10),smoothstep(.75,1.,z)*(.35+.5*m)); c*=.965+.07*br(vUv*120.);
      float d=dot(n,L), l=.50+.36*max(d,0.)+.22*(d*.5+.5); c*=l; c+=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),18.)*.05; gl_FragColor=vec4(c*a,a); }`;

  const volume = (nom, N) => geo[nom + N] ||= image(`d/${nom}-h.webp`).then(hi => {
    const H = pixels(hi, 256), e = (F[nom] || [0, .36])[1], lit = (u, v, c = 0) => { u = Math.min(254.9, Math.max(0, u)); v = Math.min(254.9, Math.max(0, v)); const x = u | 0, y = v | 0, a = u - x, b = v - y, h = (i, j) => H[((y + j) * 256 + x + i) * 4 + c]; return ((h(0, 0) * (1 - a) + h(1, 0) * a) * (1 - b) + (h(0, 1) * (1 - a) + h(1, 1) * a) * b) / 255; };
    const fais = k => { const g = new T.PlaneGeometry(2, 2, N, N), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, lit((p.getX(i) + 1) * 127.5, (1 - p.getY(i)) * 127.5, k < 0 ? 1 : 0) * e * k); g.computeVertexNormals(); if (k < 0) { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i)); } return g; };
    // la tranche : une bande cousue le long du contour, trou compris
    const P = [], Q = [], U = [], I = []; for (const b of window.BORDS?.[nom] || []) { const n = b.length / 2, o = P.length / 3; for (let i = 0; i <= n; i++) { const X = j => b[((i + j + n) % n) * 2] / 512 - 1, Y = j => 1 - b[((i + j + n) % n) * 2 + 1] / 512, x = X(0), y = Y(0), tx = X(1) - X(-1), ty = Y(1) - Y(-1), l = Math.hypot(tx, ty) || 1, u = (x + 1) * 127.5, v = (1 - y) * 127.5; for (const c of [0, 1]) { P.push(x, y, lit(u, v, c) * e * (c ? -.86 : 1)); Q.push(-ty / l * SENS, tx / l * SENS, c ? -.12 : 0); U.push((x + 1) / 2, (y + 1) / 2); } if (i < n) { const k = o + i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(Q, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); g.setIndex(I);
    return [fais(1), fais(-.86), g];
  });
  // la matière : assez de points pour l'écran, jusqu'à 4096
  const DISPO = window.DONUTS4K || [], taille = (nom, px) => px > 1950 && DISPO.includes(nom) ? 4 : px > 930 ? 2 : 1;
  const matiere = (nom, c) => tex[nom + c] ||= image(`d/${nom}-${c}.webp`).then(im => { const t = new T.Texture(im); t.anisotropy = 8; t.minFilter = T.LinearMipmapLinearFilter; t.premultiplyAlpha = true; t.needsUpdate = true; return { t, im }; });
  const peau = (frag, t, b, face) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: frag, uniforms: { map: { value: t }, brille: { value: b } }, side: face, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  const corps = ([a, b, z], t, nom) => { const G = new T.Group(), u = (F[nom] || [.3])[0], d = new T.Mesh(b, peau(DESSOUS, t, u, T.DoubleSide)), h = new T.Mesh(a, peau(DESSUS, t, u, T.DoubleSide)); d.frustumCulled = h.frustumCulled = false; const y = new T.Mesh(z, d.material); y.frustumCulled = false; y.renderOrder = -.5; h.renderOrder = 1; G.add(d, y, h); return G; };

  // une ombre douce à la forme du donut, trou compris
  const ombre = im => {
    const a = pixels(im, 28), d = new Uint8Array(40 * 40 * 4); for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) d[((39 - y - 6) * 40 + x + 6) * 4 + 3] = a[(y * 28 + x) * 4 + 3];
    for (let k = 0; k < 3; k++) { const s = d.slice(); for (let y = 1; y < 39; y++) for (let x = 1; x < 39; x++) { let q = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) q += s[((y + j) * 40 + x + i) * 4 + 3]; d[(y * 40 + x) * 4 + 3] = q / 9; } }
    const o = new T.DataTexture(d, 40, 40, T.RGBAFormat); o.magFilter = o.minFilter = T.LinearFilter; o.needsUpdate = true;
    const s = new T.Mesh(new T.PlaneGeometry(2 * 40 / 28, 2 * 40 / 28), new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ float a=texture2D(map,vUv).a; gl_FragColor=vec4(.14,.04,.03,1.)*a*a*.34; }', uniforms: { map: { value: o } }, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: false }));
    s.frustumCulled = false; s.renderOrder = -1; return s;
  };

  /* le voyage : grand format, avec son ombre */
  async function donut(nom, px = 1000) {
    const [g, { t, im }] = await Promise.all([volume(nom, 150), matiere(nom, taille(nom, px))]), G = corps(g, t, nom);
    G.om = ombre(im); return G;
  }
  async function scene(canvas) {
    const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); r.outputEncoding = T.LinearEncoding;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60); cam.position.z = 9;
    const taille = (allege = 0) => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio || 1, [3, 2, 1.25][allege])); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const vh = 2 * Math.tan(14 * Math.PI / 180) * 9; return { w, h, vh, vw: vh * w / h }; };
    return { r, s, cam, taille };
  }

  /* partout ailleurs : des <canvas class="d3" data-d="nom">, servis par un seul moteur */
  const html = (nom, plus = '') => `<canvas class="d3" data-d="${nom}" width="8" height="8" aria-hidden="true" ${plus}></canvas>`;
  const el = nom => { const c = document.createElement('canvas'); c.className = 'd3'; c.dataset.d = nom; c.width = c.height = 8; c.setAttribute('aria-hidden', 'true'); return c; };
  let budget = 1.6e6, tp = 0, moy = 16, R, Sc, Ca, mort = false, tourne = false, rang = 0, sx = 0, sy = 0; const vus = new Set(), modeles = {}, C = 2048, MAX = 2.4e6, TOUR = new WeakMap(), etat = new WeakMap();
  const moteur = () => { if (R || mort) return !mort; try { R = new T.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: false }); } catch { mort = true; return false; } R.outputEncoding = T.LinearEncoding; R.setPixelRatio(1); R.setSize(C, C, false); R.autoClear = false; Sc = new T.Scene(); Ca = new T.PerspectiveCamera(14.6, 1, .1, 40); Ca.position.z = 9.1; return true; };
  const modele = (nom, c) => { const k = nom + c; if (!modeles[k]) { modeles[k] = 1; Promise.all([volume(nom, 72), matiere(nom, c)]).then(([g, { t, im }]) => { const D = corps(g, t, nom), G = new T.Group(), o = ombre(im); o.scale.setScalar(.98); o.position.set(.03, -.13, -.5); G.add(o, D); G.D = D; G.visible = false; Sc.add(G); if (R.initTexture) R.initTexture(t); modeles[k] = G; reveil(); }).catch(() => delete modeles[k]); } return modeles[k].isObject3D ? modeles[k] : null; };
  const plat = c => { if (c.fait) return; c.fait = 1; image(`d/${c.dataset.d}-1.webp`).then(i => { c.width = c.height = 512; c.getContext('2d').drawImage(i, 0, 0, 512, 512); c.classList.add('la'); }); };
  function pas(now) {
    if (!vus.size) { tourne = false; return; } requestAnimationFrame(pas); if (document.hidden) return;
    const dt = now - tp; tp = now; if (dt < 200) { moy += (dt - moy) * .08; if (moy > 19) budget = Math.max(3e5, budget * .97); else if (moy < 17.4) budget = Math.min(MAX, budget * 1.01); }
    const l = [...vus], t = now / 1000, dpr = Math.min(devicePixelRatio || 1, 3), W = innerWidth, H = innerHeight, lot = []; let x = 0, y = 0, h = 0, aire = 0, n = 0;
    // chacun son tour : les petits donuts nombreux sont redessinés une image sur deux ou trois
    for (; n < l.length && lot.length < 18 && aire < budget; n++) { const c = l[(rang + n) % l.length]; if (c.style.visibility === 'hidden') continue; const w0 = c.offsetWidth; if (!w0) continue; const b = c.getBoundingClientRect(); if (b.bottom < -20 || b.top > H + 20 || b.right < -20 || b.left > W + 20) continue;
      if (c.fait > 6 && c.px === w0 && (calme || w0 < 64 && now - c.fois < 90)) continue; const px = Math.min(C, Math.round(w0 * dpr * (w0 > 150 ? 1.1 : 1))), m = modele(c.dataset.d, taille(c.dataset.d, px)); if (!m) continue;
      if (x + px > C) { x = 0; y += h; h = 0; } if (y + px > C) break; h = Math.max(h, px); lot.push([c, m, x, y, px, b, w0]); x += px; aire += px * px; }
    rang = l.length ? (rang + Math.max(1, n)) % l.length : 0; if (!lot.length) return;
    R.setScissorTest(true);
    for (const [c, m, X, Y, px, b] of lot) { let e = etat.get(c); if (!e) etat.set(c, e = { f: Math.random() * 6.28, v: .7 + Math.random() * .5 });
      const dx = (b.left + b.width / 2) / W - .5, dy = (b.top + b.height / 2) / H - .5, a = +c.dataset.a || 1, d = TOUR.get(c); let tour = 0; if (d) { const k = (now - d) / 950; if (k >= 1) TOUR.delete(c); else tour = COTE.includes(c.dataset.d) ? S(k * 9.42) * (1 - k) * .55 : (1 - Math.pow(1 - Math.max(0, k), 3)) * 6.2832; }
      const vif = calme ? 0 : 1; m.D.rotation.set((dy * .62 + S(t * e.v + e.f) * .11 * vif + sy * .3) * a, (dx * .55 + S(t * e.v * .8 + e.f * 2) * .16 * vif + sx * .4) * a + tour, 0); m.visible = true;
      R.setViewport(X, C - Y - px, px, px); R.setScissor(X, C - Y - px, px, px); R.clear(); R.render(Sc, Ca); m.visible = false; }
    for (const [c, , X, Y, px, , w0] of lot) { if (c.width !== px) c.width = c.height = px; const g = c.cx ||= c.getContext('2d'); g.globalCompositeOperation = 'copy'; g.drawImage(R.domElement, X, Y, px, px, 0, 0, px, px); c.px = w0; c.fois = now; c.fait = (c.fait || 0) + 1; if (!c.la) { c.la = 1; c.classList.add('la'); } }
  }
  const reveil = () => { if (!tourne && vus.size && !mort) { tourne = true; requestAnimationFrame(pas); } };
  const io = new IntersectionObserver(l => { for (const e of l) { if (e.isIntersecting && e.target.isConnected) { if (!moteur()) { plat(e.target); continue; } vus.add(e.target); } else vus.delete(e.target); } reveil(); }, { rootMargin: '12% 12% 12% 12%' });
  const suis = n => { if (n.nodeType !== 1) return; if (n.matches('canvas.d3')) io.observe(n); n.querySelectorAll('canvas.d3').forEach(c => io.observe(c)); }, lache = n => { if (n.nodeType !== 1) return; for (const c of n.matches('canvas.d3') ? [n] : n.querySelectorAll('canvas.d3')) if (!c.isConnected) { io.unobserve(c); vus.delete(c); } };
  new MutationObserver(l => l.forEach(m => { m.removedNodes.forEach(lache); m.addedNodes.forEach(suis); })).observe(document.documentElement, { childList: true, subtree: true }); suis(document.documentElement);
  if (!calme) addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { sx = e.clientX / innerWidth - .5; sy = e.clientY / innerHeight - .5; } }, { passive: true });
  // un donut choisi fait un tour complet sur lui-même
  const tour = c => { if (c && !calme) { TOUR.set(c, performance.now()); } };
  addEventListener('donut-pris', e => tour(e.detail.querySelector('canvas.d3')));
  window.Donut3D = { donut, scene, html, el, tour };
})();
