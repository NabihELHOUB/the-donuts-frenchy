/* Les donuts de la boutique, modélisés d'après ses photos (outils/mac/modeles3d.py) :
   pâte, glaçage en couche et garnitures sont de vraies pièces, éclairées par une vraie pièce avec sa fenêtre. */
(() => {
  const T = window.THREE, lien = p => window.IMG?.[p] || p;
  const image = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = lien(s); });
  const BRUIT = `varying vec3 vO;
  float h1(vec3 p){ p=fract(p*.3183099+.1); p*=17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float n1(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z); }
  `;
  // grain de chaque matière : petits plis de la pâte, ondulation du glaçage
  const RELIEF = {
    pate: 'float rel(vec3 p){ float a=n1(p*vec3(13.,13.,21.)),b=n1(p*vec3(34.,34.,52.)),c=n1(p*88.); return a*.0045+b*.0012; }',
    glace: 'float rel(vec3 p){ return n1(p*5.5)*.010+n1(p*17.)*.0011; }',
    kinder: 'float rel(vec3 p){ return n1(p*30.)*.0004; }',
    carre: 'float rel(vec3 p){ return n1(p*9.)*.004+n1(p*30.)*.0006; }',
    sucre: 'float rel(vec3 p){ return n1(p*60.)*.0008; }',
  };
  const REGLAGES = { pate: { roughness: .6, envMapIntensity: .85 }, glace: { roughness: .17, envMapIntensity: .85, clearcoat: .55, clearcoatRoughness: .06 }, carre: { roughness: .36, envMapIntensity: .8 }, kinder: { roughness: .4, envMapIntensity: .8 }, sucre: { roughness: .34, envMapIntensity: .85 } };
  const PROPRE = { mordjene: { roughness: .36, clearcoat: .12, clearcoatRoughness: .3 }, maxi: { roughness: .2 }, bueno: { roughness: .2 } };
  function matiere(nom, m, tex) {
    const k = new T.MeshPhysicalMaterial({ ...REGLAGES[m], ...(m === 'glace' ? PROPRE[nom] : 0), map: tex || null, vertexColors: !tex || m === 'kinder' });
    k.onBeforeCompile = s => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + BRUIT + RELIEF[m])
        .replace('#include <map_fragment>', '#include <map_fragment>\n' + (m === 'kinder' ? 'diffuseColor.rgb*=2.17;' : m === 'pate' ? 'float tac=n1(vO*vec3(7.,7.,11.))*.6+n1(vO*vec3(24.,24.,38.))*.4; diffuseColor.rgb*=mix(vec3(.90,.84,.72),vec3(1.06,1.07,1.07),smoothstep(.2,.75,tac));' : ''))
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          { float e=.004,r0=rel(vO); vec3 g=vec3(rel(vO+vec3(e,0,0))-r0,rel(vO+vec3(0,e,0))-r0,rel(vO+vec3(0,0,e))-r0)/e; vec3 gv=normalMatrix*g; normal=normalize(normal-(gv-normal*dot(gv,normal))); }`)
        // la lumière passe un peu dans la pâte et le glaçage : ombres chaudes, jamais grises
        .replace('#include <output_fragment>', `{ float ty=dot(outgoingLight,vec3(.3,.6,.1)); vec3 ch=diffuseColor.rgb/max(.05,dot(diffuseColor.rgb,vec3(.3,.6,.1))); outgoingLight+=ch*diffuseColor.rgb*${m === 'pate' ? '.10' : m === 'glace' ? '.05' : '.03'}*(1.-smoothstep(0.,.5,ty)); }
          #include <output_fragment>`)
        // les hautes lumières s'arrondissent au lieu de brûler, comme sur une photo
        .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=mix(gl_FragColor.rgb,.7+.3*(1.-exp(-(gl_FragColor.rgb-.7)/.3)),step(.7,gl_FragColor.rgb));');
      s.vertexShader = s.vertexShader.replace('varying vec3 vO;', 'varying vec3 vO; uniform mat3 nMat;').replace('uniform mat3 nMat;', '');
      s.fragmentShader = s.fragmentShader.replace('varying vec3 vO;', 'varying vec3 vO; uniform mat3 normalMatrix;');
      s.uniforms.normalMatrix = { value: k.userData.nm };
    };
    k.userData.nm = new T.Matrix3(); k.customProgramCacheKey = () => m; return k;
  }
  const pieces = {}, donut = async nom => { const o = new T.Group(); for (const [g, m, tex] of await (pieces[nom] ||= charge(nom))) { const e = new T.Mesh(g, matiere(nom, m, tex)); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; e.onBeforeRender = function () { this.material.userData.nm.copy(this.normalMatrix); }; o.add(e); } return o; };
  async function charge(nom) {
    const l = [], [b, im] = await Promise.all([fetch(lien(`m3/${nom}.bin`)).then(r => r.arrayBuffer()), image(`m3/${nom}.webp`)]), kin = nom === 'maxi' ? await image('m3/kinder.webp') : null;
    const n = new DataView(b).getUint32(0, true), tete = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))) , plein = x => x + (4 - x % 4) % 4;
    const texture = i => { const t = new T.Texture(i); t.encoding = T.sRGBEncoding; t.anisotropy = 8; t.wrapS = T.RepeatWrapping; t.needsUpdate = true; return t; }, tex = texture(im), texK = kin && texture(kin);
    for (const d of tete) {
      let k = 4 + n + d.o; const g = new T.BufferGeometry(), lire = (A, c) => { const a = new A(b, k, c); k += plein(a.byteLength); return a; };
      const p = lire(Int16Array, d.v * 3), pos = new Float32Array(p.length); for (let i = 0; i < p.length; i++) pos[i] = p[i] / 32767 * 2;
      g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('normal', new T.BufferAttribute(lire(Int8Array, d.v * 3), 3, true)); if (d.uv) g.setAttribute('uv', new T.BufferAttribute(lire(Uint16Array, d.v * 2), 2, true));
      if (d.c) { const c = lire(Uint8Array, d.v * 3), f = new Float32Array(c.length); for (let i = 0; i < c.length; i++) f[i] = Math.pow(c[i] / 255, 2.2); g.setAttribute('color', new T.BufferAttribute(f, 3)); }
      const x = []; let q = 0; for (const [a, l, fois] of d.g) for (let f = 0; f < fois; f++, q += a * l) for (let i = 0; i < a - 1; i++) for (let j = 0; j < l - 1; j++) { const u = q + i * l + j, w = u + l; x.push(u, w, w + 1, u, w + 1, u + 1); }
      g.setIndex(new T.BufferAttribute(d.v > 65535 ? new Uint32Array(x) : new Uint16Array(x), 1));
l.push([g, d.mat, d.mat === 'kinder' ? texK : d.c ? null : tex]);
    }
    return l;
  }
  /* la pièce : image en échelle logarithmique, pour garder la fenêtre bien plus lumineuse que les murs */
  async function lumiere(r) {
    const im = await image('m3/lumiere.webp'), c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, w, h).data, f = new Uint16Array(w * h * 4), L = Array.from({ length: 256 }, (_, i) => T.DataUtils.toHalfFloat(Math.max(0, 2 ** (i / 255 * 12 - 6) - 2 ** -6))), un = T.DataUtils.toHalfFloat(1);
    for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) { const a = (y * w + i) * 4, z = ((h - 1 - y) * w + i) * 4; f[z] = L[d[a]]; f[z + 1] = L[d[a + 1]]; f[z + 2] = L[d[a + 2]]; f[z + 3] = un; }
    const t = new T.DataTexture(f, w, h, T.RGBAFormat, T.HalfFloatType); t.mapping = T.EquirectangularReflectionMapping; t.minFilter = t.magFilter = T.LinearFilter; t.needsUpdate = true;
    const p = new T.PMREMGenerator(r), e = p.fromEquirectangular(t).texture; t.dispose(); p.dispose(); return e;
  }
  async function scene(canvas) {
    const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60); cam.position.z = 9; s.environment = await lumiere(r);
    const jour = new T.DirectionalLight('#fff1de', .95); jour.position.set(-3.4, 4.6, 5.2); jour.castShadow = true; jour.shadow.mapSize.set(2048, 2048); jour.shadow.bias = -.0006; jour.shadow.normalBias = .012; jour.shadow.radius = 5;
    Object.assign(jour.shadow.camera, { near: .5, far: 18 }); s.add(jour, jour.target);
    // ombre douce posée sur le fond de couleur
    const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'), g = x.createRadialGradient(256, 256, 0, 256, 256, 256); for (let i = 0; i <= 24; i++) { const u = i / 24; g.addColorStop(u, `rgba(40,12,8,${(.5 * (1 - u * u) ** 2).toFixed(4)})`); } x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    const ombreT = new T.CanvasTexture(c), ombre = () => { const m = new T.Mesh(new T.PlaneGeometry(3.1, 3.1), new T.MeshBasicMaterial({ map: ombreT, transparent: true, depthWrite: false })); m.renderOrder = -1; return m; };
    const taille = (allege = 0) => { if (allege > 1) jour.castShadow = false; const w = canvas.clientWidth, h = canvas.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio || 1, [2, 1.4, 1.1][allege])); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const vh = 2 * Math.tan(14 * Math.PI / 180) * 9, vw = vh * w / h;
      const k = jour.shadow.camera, m = Math.max(Math.min(vw, 9), vh) / 2 + .3; k.left = k.bottom = -m; k.right = k.top = m; k.updateProjectionMatrix(); return { w, h, vh, vw }; };
    return { r, s, cam, ombre, taille, jour };
  }
  window.Donut3D = { donut, scene };
})();
