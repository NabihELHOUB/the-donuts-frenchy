/* Les vraies photos de la boutique : aucun pixel redessiné, aucune lumière ajoutée.
   Un léger relief, tiré de la silhouette, les fait pencher ; elles roulent sur elles-mêmes. */
(() => {
  const T = window.THREE, lien = p => window.IMG?.[p] || p, memo = {};
  const image = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = lien(s); });
  const VS = 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }';
  const pixels = (im, n) => { const c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, n, n); return x.getImageData(0, 0, n, n).data; };
  async function charge(nom) {
    const [im, hi] = await Promise.all([image(`r/${nom}.webp`), image(`r/${nom}-h.webp`)]), N = 112, H = pixels(hi, 128), g = new T.PlaneGeometry(2, 2, N, N), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const u = Math.min(127, (p.getX(i) + 1) * 64 | 0), v = Math.min(127, (1 - p.getY(i)) * 64 | 0); p.setZ(i, H[(v * 128 + u) * 4] / 255 * .26 - .13); }
    const t = new T.Texture(im); t.anisotropy = 8; t.minFilter = T.LinearMipmapLinearFilter; t.premultiplyAlpha = true; t.needsUpdate = true;
    // l'ombre a la forme du donut, trou compris
    const a = pixels(im, 28), d = new Uint8Array(40 * 40 * 4); for (let y = 0; y < 28; y++) for (let x = 0; x < 28; x++) d[((39 - y - 6) * 40 + x + 6) * 4 + 3] = a[(y * 28 + x) * 4 + 3];
    for (let k = 0; k < 3; k++) { const s = d.slice(); for (let y = 1; y < 39; y++) for (let x = 1; x < 39; x++) { let q = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) q += s[((y + j) * 40 + x + i) * 4 + 3]; d[(y * 40 + x) * 4 + 3] = q / 9; } }
    const o = new T.DataTexture(d, 40, 40, T.RGBAFormat); o.magFilter = o.minFilter = T.LinearFilter; o.needsUpdate = true;
    return { g, t, o };
  }
  async function donut(nom) {
    const { g, t, o } = await (memo[nom] ||= charge(nom)), G = new T.Group();
    const m = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ vec4 c=texture2D(map,vUv); if(c.a<.004) discard; gl_FragColor=c; }', uniforms: { map: { value: t } }, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: false }));
    const s = new T.Mesh(new T.PlaneGeometry(2 * 40 / 28, 2 * 40 / 28), new T.ShaderMaterial({ vertexShader: VS, fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ float a=texture2D(map,vUv).a; gl_FragColor=vec4(.14,.04,.03,1.)*a*a*.34; }', uniforms: { map: { value: o } }, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, depthWrite: false }));
    m.frustumCulled = s.frustumCulled = false; s.renderOrder = -1; G.add(m); G.om = s; return G;
  }
  async function scene(canvas) {
    const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }); r.outputEncoding = T.LinearEncoding;
    const s = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60); cam.position.z = 9;
    const taille = (allege = 0) => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio || 1, [2, 1.5, 1.1][allege])); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const vh = 2 * Math.tan(14 * Math.PI / 180) * 9; return { w, h, vh, vw: vh * w / h }; };
    return { r, s, cam, taille };
  }
  window.Donut3D = { donut, scene };
})();
