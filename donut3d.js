/* Les vraies photos de la boutique, remises en volume.
   Pour chaque donut : la photo de dessus, son contour mesuré (PROFILS) et le relief des décors (-h). */
(() => {
  const T = window.THREE, pic = p => window.IMG?.[p] || p;
  const VS = `attribute float side; varying float vS; varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vO;
  void main(){ vS=side; vUv=uv; vO=position; vN=normalize(normalMatrix*normal); vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; gl_Position=projectionMatrix*p; }`;
  const FS = `precision highp float; uniform sampler2D map; uniform float glow; varying float vS; varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vO;
  float h(vec3 p){ return fract(sin(dot(p,vec3(12.9898,78.233,37.719)))*43758.5453); }
  float n(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
  void main(){
    vec3 N=normalize(vN), V=normalize(-vP), L=normalize(vec3(-.45,.75,.8));
    float g=n(vO*7.)*.6+n(vO*22.)*.4;
    vec3 dore=mix(vec3(.80,.47,.15),vec3(.90,.61,.26),g), mie=mix(vec3(.96,.83,.56),vec3(.99,.90,.70),g);
    float bande=smoothstep(.16,.34,vS+g*.07)*(1.-smoothstep(.46,.66,vS+g*.07));
    vec3 pate=mix(dore,mie,bande*.85);
    vec3 c=mix(texture2D(map,vUv).rgb,pate,smoothstep(.02,.16,vS));
    float d=dot(N,L);
    c*=mix(.72+.36*max(d,0.)+.02,.5+.62*max(d*.7+.3,0.),smoothstep(0.,.2,vS));
    vec3 H=normalize(L+V); float s=pow(max(dot(N,H),0.),70.)*.32+pow(max(dot(N,H),0.),12.)*.07;
    c+=s*(1.-smoothstep(0.,.12,vS))*glow;
    gl_FragColor=vec4(c,1.);
  }`;
  const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = pic(s); });

  async function donut(nom) {
    const p = window.PROFILS[nom], [im, hi] = await Promise.all([load(`img/${nom}.webp`), load(`img/${nom}-h.webp`)]);
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(hi, 0, 0, 256, 256);
    const H = x.getImageData(0, 0, 256, 256).data, relief = (u, v) => H[(Math.min(255, Math.max(0, v * 256 | 0)) * 256 + Math.min(255, Math.max(0, u * 256 | 0))) * 4] / 255;
    const A = 192, B = 84, K = p.ro.length, m = p.ro.reduce((a, b) => a + b) / K, at = (t, a) => { const f = a / A * K, i = Math.floor(f) % K, k = f % 1; return t[i] * (1 - k) + t[(i + 1) % K] * k; };
    const pos = [], uv = [], side = [], idx = [], hz = .37;
    for (let a = 0; a < A; a++) {
      const th = a / A * 2 * Math.PI, ro = at(p.ro, a), ri = at(p.ri, a), mid = (ro + ri) / 2, half = (ro - ri) / 2;
      for (let b = 0; b < B; b++) {
        // plus de points au-dessus, là où sont les décors
        const q = b / B, f = q < .72 ? q / .72 * Math.PI : Math.PI + (q - .72) / .28 * Math.PI, cs = Math.cos(f), sn = Math.sin(f);
        const r = mid + half * cs, bas = Math.max(0, -sn), rr = bas ? mid + half * Math.sign(cs) * .965 : mid + half * cs * .985;
        const u = p.cx + rr * Math.cos(th), v = p.cy + rr * Math.sin(th) / p.ar;
        const up = sn > 0 ? relief(u, v) * .1 * Math.min(1, sn * 2.2) : 0, k = 1 - bas * bas * .1;
        pos.push(r * k / m * Math.cos(th), -r * k / m * Math.sin(th), Math.sign(sn) * Math.pow(Math.abs(sn), .86) * hz * (sn < 0 ? 1.15 : 1) + up);
        uv.push(u, 1 - v); side.push(bas);
        const a1 = (a + 1) % A, b1 = (b + 1) % B; idx.push(a * B + b, a * B + b1, a1 * B + b, a1 * B + b, a * B + b1, a1 * B + b1);
      }
    }
    const g = new T.BufferGeometry(); g.setIndex(idx); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('side', new T.Float32BufferAttribute(side, 1)); g.computeVertexNormals();
    const t = new T.Texture(im); t.needsUpdate = true; t.anisotropy = 8; t.minFilter = T.LinearMipmapLinearFilter;
    const mesh = new T.Mesh(g, new T.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: { map: { value: t }, glow: { value: 1 } }, side: T.DoubleSide }));
    const o = new T.Group(); o.add(mesh); o.corps = mesh; return o;
  }

  function scene(canvas) {
    const r = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    r.outputEncoding = T.LinearEncoding; const s = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 60); cam.position.z = 9;
    // ombre douce
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 12, 64, 64, 64); g.addColorStop(0, 'rgba(40,12,8,.42)'); g.addColorStop(.6, 'rgba(40,12,8,.16)'); g.addColorStop(1, 'rgba(40,12,8,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const ombreT = new T.CanvasTexture(c), ombre = () => { const m = new T.Mesh(new T.PlaneGeometry(3.1, 3.1), new T.MeshBasicMaterial({ map: ombreT, transparent: true, depthWrite: false })); m.renderOrder = -1; return m; };
    const taille = () => { const w = canvas.clientWidth, h = canvas.clientHeight; r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); const vh = 2 * Math.tan(14 * Math.PI / 180) * 9; return { w, h, vh, vw: vh * w / h }; };
    return { r, s, cam, ombre, taille };
  }
  window.Donut3D = { donut, scene };
})();
