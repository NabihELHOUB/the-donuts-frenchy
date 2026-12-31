{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], pic = p => window.IMG?.[p] || p;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, k) => a + (b - a) * k, doux = k => k * k * (3 - 2 * k);
  const TEL = '+33658981242', esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* ce que la boutique vend, avec ses photos */
  const CARTE = [
    ['framboise', 'Framboise', 'Fourré au curd framboise', '#63c5c1'],
    ['dubai', 'Dubaï', 'Cœur pistache et kadaïf, feuilles d’or', '#a9cf6b'],
    ['bueno', 'Bueno', 'Nappage chocolat, morceau de Bueno', '#f7a8b8'],
    ['simpson', 'Simpson', 'Glaçage rose et vermicelles', '#ffcf1f'],
    ['snickers', 'Snickers', 'Cacahuètes et caramel beurre salé', '#63c5c1'],
    ['marseillais', 'Marseillais', 'Bleu et blanc, couleurs de Marseille', '#f7a8b8'],
    ['maxi', 'Kinder Maxi', 'Ses cinq carrés de chocolat', '#ffcf1f'],
    ['citron', 'Citron', 'Fourré au lemon curd', '#8fc6ee'],
    ['speculoos', 'Speculoos', 'Miettes et biscuit entier', '#a9cf6b'],
    ['shokobon', 'Shokobon', 'Trois œufs et leurs éclats', '#f0956d'],
    ['mordjene', 'El Mordjene', 'Étalé à la spatule', '#f7a8b8'],
    ['kitkat', 'Kit Kat', 'Nappage chocolat blanc', '#63c5c1'],
    ['mms', 'M&M’s', 'Couvert d’éclats colorés', '#8fc6ee'],
    ['bueno-white', 'Bueno White', 'Sa barre plantée au milieu', '#ffcf1f'],
    ['country', 'Country', 'Nappage Nutella, barre Country', '#a9cf6b'],
    ['nutella', 'Nutella', 'Avec son biscuit', '#f0956d'],
  ].map(([k, n, t, f]) => ({ k, n, t, f }));
  const d3 = window.Donut3D.html;
  /* les cinq qui passent en 3D au défilement : clé, mot géant, phrase, fond */
  const STARS = [
    ['framboise', 'framboise', 'Le glaçage brille, le cœur est au curd framboise', '#63c5c1'],
    ['maxi', 'maxi', 'Cinq carrés de Kinder sur le chocolat', '#ffcf1f'],
    ['simpson', 'simpson', 'Glaçage rose et pluie de vermicelles', '#8fc6ee'],
    ['mordjene', 'mordjene', 'La pâte à tartiner, étalée à la spatule', '#f0956d'],
    ['snickers', 'snickers', 'Cacahuètes entières et caramel beurre salé', '#f7a8b8'],
  ];
  const T = window.TARIFS, tous = CARTE, par = Object.fromEntries(tous.map(d => [d.k, d])), euro = v => v.toLocaleString('fr-FR', { minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }) + '\u00a0€';
  // l'heure de Cluses, pas celle du visiteur
  const ici = new Date(new Date().toLocaleString('en-US', { timeZone: 'Europe/Paris' }));
  $('[data-piece]').textContent = euro(T.piece); $('[data-releve]').textContent = T.releve;

  /* horaires du menu d'octobre 2026 : [ouverture, fermeture], 0 = dimanche */
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], H = { 1: [12, 17.5], 2: [12, 17.5], 4: [12, 17.5], 5: [12, 17.5], 6: [10.5, 18] };
  const FERIES = ['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25', '2027-3-29', '2027-5-6', '2027-5-17'], ferie = d => { const m = `${d.getMonth() + 1}-${d.getDate()}`; return FERIES.includes(m) || FERIES.includes(`${d.getFullYear()}-${m}`); };
  const h = v => `${v | 0} h${v % 1 ? ' 30' : ''}`;
  { const j = ici.getDay(), t = ici.getHours() + ici.getMinutes() / 60, o = H[j], ouvert = o && t >= o[0] && t < o[1];
    $$('.appel [data-point]').forEach(p => p.classList.toggle('oui', !!(j && t >= 9 && t < 19)));
    $('.etat [data-point]').classList.toggle('oui', !!ouvert && !ferie(ici));
    let s; if (ferie(ici)) s = 'Jour férié : vérifiez sur Instagram avant de venir'; else if (ouvert) s = `Boutique ouverte jusqu’à ${h(o[1])}`;
    else { let k = 0; if (!(o && t < o[0])) do k++; while (!H[(j + k) % 7]); const n = (j + k) % 7; s = `Boutique fermée, elle rouvre ${k === 0 ? 'aujourd’hui' : k === 1 ? 'demain' : JOURS[n]} à ${h(H[n][0])}`; const d = new Date(ici); d.setDate(d.getDate() + k); if (ferie(d)) s = 'Boutique fermée. Demain est férié : vérifiez sur Instagram'; }
    $('[data-statut-long]').textContent = s;
    $('[data-heures]').innerHTML = [1, 2, 3, 4, 5, 6, 0].map(d => `<tr class="${d === j ? 'auj' : ''}"><th scope="row">${JOURS[d]}</th><td>${H[d] ? `${h(H[d][0])} à ${h(H[d][1])}` : 'fermé'}</td></tr>`).join(''); }

  /* prix, plats, thèmes */
  $('[data-tarifs]').innerHTML = [[1, T.piece], ...Object.entries(T.box)].map(([n, p]) => `<li><button type="button" data-n="${n}"><span class="nb">${n}</span><span class="quoi">${n == 1 ? 'donut' : 'donuts'}${n > 1 ? `<small>soit ${euro(Math.round(p / n * 100) / 100)} l’un</small>` : ''}</span><b>${euro(p)}</b></button></li>`).join('');
  $('[data-plats]').innerHTML = [['gaufre', 'Bubble waffle', '6 €', 'Nappage, topping et 2 boules de glace. En cornet ou à plat.'], ['brookie', 'Brookie', '3,50 €', 'Moitié brownie, moitié cookie.'], ['pancakes', 'Mini pancakes', 'dès 7 €', '15 pour 7 €, 25 pour 10 €. Boisson comprise. Version Dubaï à 9 € et 12 €.'], ['milkshake', 'Milkshake', 'dès 4,50 €', 'Huit goûts, dont le Full Pistache en photo, à 5,50 €.']]
    .map(([i, n, p, d]) => `<figure><img src="${pic(`img/g-${i}.webp`)}" alt="${n} de la boutique" width="720" height="900" loading="lazy"><b class="etiquette">${p}</b><figcaption><h3>${n}</h3><p>${d}</p></figcaption></figure>`).join('');
  $('[data-themes]').innerHTML = [['sirene', 'Sirène'], ['t-montee', 'Pièce montée, 18 ans'], ['t-coeurs', 'Saint-Valentin'], ['t-shower', 'Baby shower'], ['t-halloween', 'Halloween'], ['t-merci', 'Un message, un merci']]
    .map(([i, n]) => `<figure><img src="${pic(`img/${i}.webp`)}" alt="${n} : commande réalisée par la boutique" loading="lazy"><figcaption>${n}</figcaption></figure>`).join('');

  /* carte */
  $('[data-grille]').innerHTML = CARTE.map(d => `<li><button type="button" data-k="${d.k}" style="--f:${d.f}" aria-label="Ajouter ${esc(d.n)} à ma box"><span class="rond">${d3(d.k)}</span><b>${esc(d.n)}</b><small>${d.t}</small><span class="combien"></span></button></li>`).join('');

  /* box */
  const box = { n: 6, d: [] };
  const caisse = $('[data-caisse]'), long = v => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d); };
  const date = (v, an) => long(v).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', ...(an && { year: 'numeric' }) });
  const message = () => { const c = {}; box.d.forEach(k => c[k] = (c[k] || 0) + 1); const p = $('[data-prenom]').value.trim(), r = $('[data-retrait]').value;
    return `Bonjour, je voudrais commander une box de ${box.n} donuts à ${euro(T.box[box.n])} : ${Object.entries(c).map(([k, n]) => `${n} ${par[k].n}`).join(', ')}.${r ? ` Retrait souhaité le ${date(r)}.` : ''} Est-ce possible ? Merci${p ? `, ${p}` : ''}`; };
  function peindre(neuf) {
    $$('[data-formats] button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === box.n));
    const b = $('[data-boite]'); b.style.setProperty('--col', box.n === 4 ? 2 : box.n === 6 ? 3 : 4);
    b.innerHTML = Array.from({ length: box.n }, (_, i) => box.d[i] ? `<button type="button" data-i="${i}" class="${neuf && i === box.d.length - 1 ? 'neuf' : ''}" aria-label="Retirer ${esc(par[box.d[i]].n)}">${d3(box.d[i])}</button>` : '<span></span>').join('');
    const r = box.n - box.d.length; $('[data-reste]').textContent = r ? `Encore ${r} donut${r > 1 ? 's' : ''} à choisir` : 'Votre box est pleine';
    $$('[data-etal] button').forEach(x => x.disabled = !r);
    $$('[data-grille] button').forEach(x => { const c = box.d.filter(k => k === x.dataset.k).length, s = x.querySelector('.combien'); if (c) s.textContent = c; s.classList.toggle('oui', c > 0); });
    $('[data-prix]').innerHTML = `<span>Total</span> <b>${euro(T.box[box.n])}</b>`;
    $('[data-mini]').innerHTML = (box.d.length ? box.d.slice(-3) : ['framboise', 'simpson', 'citron']).map(k => d3(k)).join('');
    $('[data-barre]').textContent = !box.d.length ? 'Composer ma box' : r ? `Ma box, ${box.d.length} sur ${box.n}` : 'Commander ma box';
    $('[data-sms]').href = `sms:${TEL}?&body=${encodeURIComponent(message())}`; $('[data-retour]').textContent = '';
  }
  const ouvrir = () => { if (!caisse.open) caisse.showModal(); };
  const ajoute = k => { if (box.d.length >= box.n) { if (box.n < 12) box.n = box.n === 4 ? 6 : 12; else return ouvrir(); } box.d.push(k); peindre(true); if (navigator.vibrate) try { navigator.vibrate(12); } catch {} if (box.d.length === box.n) setTimeout(ouvrir, 550); };
  $('[data-formats]').innerHTML = [4, 6, 12].map(n => `<button type="button" data-n="${n}">Box de ${n}<small>${euro(T.box[n])}</small></button>`).join('');
  $('[data-etal]').innerHTML = tous.map(d => `<button type="button" data-k="${d.k}">${d3(d.k)}${esc(d.n)}</button>`).join('');
  const clic = (s, f) => $(s).addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) f(b); });
  clic('[data-grille]', b => { b.classList.remove('saute'); void b.offsetWidth; b.classList.add('saute'); dispatchEvent(new CustomEvent('donut-pris', { detail: b })); ajoute(b.dataset.k); });
  clic('[data-etal]', b => { if (box.d.length < box.n) { box.d.push(b.dataset.k); peindre(true); } });
  clic('[data-boite]', b => { box.d.splice(+b.dataset.i, 1); peindre(); });
  clic('[data-formats]', b => { box.n = +b.dataset.n; box.d.length = Math.min(box.d.length, box.n); peindre(); });
  $('[data-ouvrir]').onclick = $('[data-ouvrir2]').onclick = ouvrir; $$('[data-ajoute]').forEach(b => b.onclick = () => ajoute(b.dataset.ajoute));
  clic('[data-tarifs]', b => { const n = +b.dataset.n; if (n === 1) return $('#carte').scrollIntoView(); if (box.d.length <= n) box.n = n; peindre(); ouvrir(); });
  caisse.addEventListener('click', e => { if (e.target === caisse) caisse.close(); });
  $('[data-prenom]').oninput = $('[data-retrait]').onchange = () => { peindre(); const v = $('[data-retrait]').value; if (v) $('[data-retour]').textContent = ferme(v); };
  { const j = [ici.getFullYear(), String(ici.getMonth() + 1).padStart(2, '0'), String(ici.getDate()).padStart(2, '0')].join('-'); $('[data-retrait]').min = $('#jour-mur').min = j; }
  const ferme = v => { const d = long(v); return !H[d.getDay()] ? `La boutique est fermée le ${JOURS[d.getDay()]}, choisissez un autre jour.` : ferie(d) ? 'C’est un jour férié : choisissez un autre jour, ou demandez à la boutique.' : ''; };
  const manque = () => { const r = box.n - box.d.length, v = $('[data-retrait]').value; return r ? `Il reste ${r} place${r > 1 ? 's' : ''} dans la box.` : v ? ferme(v) : ''; };
  async function copier(m, el) { try { await navigator.clipboard.writeText(m); el.innerHTML = 'Message copié. <a href="https://ig.me/m/the_donuts_frenchy" target="_blank" rel="noopener">Ouvrir Instagram et le coller</a>'; } catch { el.textContent = 'À recopier dans Instagram : ' + m; } el.scrollIntoView({ block: 'nearest' }); }
  $('[data-sms]').onclick = e => { const m = manque(); if (m) { e.preventDefault(); $('[data-retour]').textContent = m; } };
  $('[data-insta]').onclick = () => { const m = manque(); m ? $('[data-retour]').textContent = m : copier(message(), $('[data-retour]')); };

  /* muret */
  const AMB = { melange: ['Mélangé', ['framboise', 'snickers', 'mordjene', 'marseillais', 'nutella', 'simpson', 'kitkat', 'maxi', 'citron']], couleurs: ['Couleurs', ['framboise', 'citron', 'simpson', 'marseillais']], chocolats: ['Tout chocolat', ['nutella', 'maxi', 'shokobon', 'country', 'snickers', 'bueno']] };
  const mur = { n: 40, a: 'melange' }, RANGS = { 24: [4, 6], 40: [5, 8], 50: [5, 10] };
  $('[data-tailles]').innerHTML = Object.keys(RANGS).map(n => `<button type="button" data-n="${n}">${n}</button>`).join('');
  $('[data-ambiances]').innerHTML = Object.entries(AMB).map(([k, v]) => `<button type="button" data-a="${k}">${v[0]}</button>`).join('');
  const demande = () => `Bonjour, je voudrais un devis pour un muret de ${mur.n} donuts, ambiance « ${AMB[mur.a][0]} », avec le panneau « ${$('#texte').value.trim() || 'à définir'} »${$('#jour-mur').value ? `, pour le ${date($('#jour-mur').value, 1)}` : ''}. Merci`;
  function batir() {
    const [r, c] = RANGS[mur.n], l = AMB[mur.a][1]; $('[data-panneau]').textContent = $('#texte').value.trim() || 'Votre texte ici';
    $('[data-etageres]').innerHTML = Array.from({ length: r }, (_, y) => `<div class="etage" style="--n:${c}">${Array.from({ length: c }, (_, x) => d3(l[(x * (l.length === 9 ? 4 : 1) + y * 2) % l.length])).join('')}</div>`).join('');
    $$('[data-tailles] button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === mur.n)); $$('[data-ambiances] button').forEach(b => b.setAttribute('aria-pressed', b.dataset.a === mur.a));
    $('[data-prix-mur]').textContent = `Location du support : ${euro(T.support)}. Donuts sur devis.`;
  }
  clic('[data-tailles]', b => { mur.n = +b.dataset.n; batir(); }); clic('[data-ambiances]', b => { mur.a = b.dataset.a; batir(); });
  $('#texte').oninput = () => $('[data-panneau]').textContent = $('#texte').value.trim() || 'Votre texte ici';
  $('[data-form-mur]').onsubmit = e => { e.preventDefault(); copier(demande(), $('[data-retour-mur]')); };

  /* avis, recopiés de Google */
  $('[data-avis]').innerHTML = [
    ['C’est un nuage en bouche , délicieux', 'Sousou, juin 2025', 'simpson', 1],
    ['Les meilleurs donuts que j’ai manger jusqu’à présent ! Ils sont légers, pas gras, aéré et gourmand , et sans parler de leurs nappages généreux.', 'A K, juin 2026'],
    ['Attention, lieu dangereux : on devient vite accro aux donuts… et à la gentillesse de la gérante !', 'Dahlia, juin 2026', 'snickers', 1],
    ['J’en ai commandé 24 pour l’anniversaire de mon fils le soir même il y en avait plus ( je précise qu’il y avait que cinq invités….) !', 'Sarah, juillet 2025', 'speculoos'],
    ['Les donuts sont beaux, tellement légers et digestes… tous mes invités étaient bluffés.', 'Elise, avril 2026'],
    ['J’ai laissé la vendeuse choisir mes donuts (je voulais me laisser surprendre) et j’ai été bluffé par son choix', 'Emmanuel, octobre 2025', 'citron'],
    ['J’ai pris des donuts au Bueno, aux M&M’s, au Chocobon et à l’El Mordjene, et c’était vraiment excellent !', 'Club Mignardises, mai 2026', 'mms'],
    ['Je ne remets pas des photos, on les as mangés trop vite!', 'Laetitia, novembre 2025', 'bueno', 1],
    ['Jamais déçue, elle s’est s’adapter à toutes mes demandes. Et sa joie de vivre à la marseillaise me fait revenir à chaque fois', 'Mélissa, juin 2026'],
  ].map(([t, q, d, f]) => `<figure class="${f ? 'fort ' : ''}${d ? 'avec' : ''}"><blockquote>${esc(t)}</blockquote><figcaption>${q}</figcaption>${d ? d3(d) : ''}</figure>`).join('');

  /* ses dernières publications */
  $('[data-posts]').innerHTML = [
    ['DgA9H3qkUiZ', 'bapteme', 'Un baptême sous la magie de Noël…', '21 novembre', 76],
    ['Dfks0ZQkTWd', 'noel', 'La magie de Noël arrive chez The Donut’s Frenchy !', '10 novembre', 188],
    ['DgDpGh-RoY8', 'rappel', 'Petit rappel : commandes du lundi au samedi, de 9h à 19h', '22 novembre', 24],
    ['DfNX4vEkXIQ', 'sirene-dessus', 'Un océan de gourmandises', '1er novembre', 57],
    ['DdHjjSOoLkO', 'p-marseillais', 'Le Marseillais', '10 septembre', 0],
  ].map(([c, i, t, d, l]) => `<a href="https://www.instagram.com/p/${c}/" target="_blank" rel="noopener"><img src="${pic(`img/${i}.webp`)}" alt="" loading="lazy"><p>${t}</p><small>${d} 2026</small></a>`).join('');

  /* le voyage en 3D */
  const voyage = $('[data-voyage]'), scn = $('[data-scene]'), N = STARS.length;
  $('[data-mots]').innerHTML = STARS.map(([, m]) => `<span style="--l:${m.length}">${m}</span>`).join('');
  $('[data-etapes]').innerHTML = STARS.map(([k, , p]) => `<div class="etape" data-etape><div class="plat">${d3(k)}</div><div class="fiche"><div><p>${par[k].n} <span class="tarif">${euro(T.piece)}</span></p><p>${p}.</p></div><button type="button" data-k="${k}" aria-label="Ajouter ${par[k].n} à ma box">+</button></div></div>`).join('');
  $('[data-etapes]').onclick = e => { const b = e.target.closest('button'); if (b) ajoute(b.dataset.k); };
  $('[data-rail]').innerHTML = '<i></i>'.repeat(N + 1);
  const etapes = $$('[data-etape]'), mots = $$('[data-mots] span'), points = $$('[data-rail] i');
  Mondes.monte($('[data-mondes]'), $('[data-devant]'));
  /* les vrais donuts posés sur les étagères du stand, à l'ouverture et tout en bas */
  $$('[data-rayons]').forEach(z => z.innerHTML = [[42.6, 11.5, ['citron', 'maxi', 'simpson', 'mordjene']], [55.9, 13, ['nutella', 'framboise', 'country', 'marseillais']], [70.6, 16, ['simpson', 'snickers', 'citron', 'framboise']]].map(([y, w, l], j) => l.map((k, i) => d3(k, `style="left:${15 + (i + .5) * 17.5}%;top:${y}%;width:${w}%;--i:${j * 4 + i}"`)).join('')).join(''));
  { const l = AMB.melange[1]; $('[data-muret]').innerHTML = Array.from({ length: 5 }, (_, y) => `<div class="etage" style="--n:8">${Array.from({ length: 8 }, (_, x) => d3(l[(x * 4 + y * 2) % 9])).join('')}</div>`).join(''); }
  let lent = .016, allege = 0, D = null, st = null, dim = null, pos = 0, rx = 0, ry = 0, vx = 0, tx = 0, ty = 0, tire = null, tour = 0, entree = 0, t0 = 0;
  const cible = () => clamp((scrollY - voyage.offsetTop) / (voyage.offsetHeight - innerHeight)) * N;
  function decor(p, t) {
    Mondes.decor(p, t);
    etapes.forEach((e, j) => { const o = clamp(1.6 - Math.abs(p - j) * 4.4); e.style.opacity = o; e.style.visibility = o ? 'visible' : 'hidden'; });
    mots.forEach((m, j) => { const d = p - (j + 1); m.style.opacity = clamp(1.7 - Math.abs(d) * 3); m.style.transform = `translate3d(${-d * 60}%,0,0)`; });
    points.forEach((x, j) => x.classList.toggle('ici', Math.round(p) === j));
  }
  /* ouverture : le stand s'allume, le rideau monte, les donuts arrivent, on entre */
  const racine = document.documentElement, entr = $('[data-entree]'), etal = entr.querySelector('.stand'), face = etal.querySelector('.face'), rideau = etal.querySelector('.volet'), halo = etal.querySelector('.halo');
  let intro = racine.classList.contains('ouvre'), it = -1; const debut = performance.now(), DUREE = 3700;
  const finIntro = () => { if (!intro) return; intro = false; if (it < 0) entree = 0; try { sessionStorage.vu = 1; } catch {} racine.classList.replace('ouvre', 'arrive'); entr.remove(); $('[data-passer]').remove(); };
  if (!intro) { entr.remove(); $('[data-passer]').remove(); } else { $('[data-passer]').onclick = finIntro; setTimeout(() => { if (it < 0) finIntro(); }, 9000);
    Promise.all([...entr.querySelectorAll('img')].map(i => i.decode?.().catch(() => {}))).then(() => { if (!intro) return; it = performance.now(); racine.classList.add('leve'); }); }
  const palier = (k, a, b) => doux(clamp((k - a) / (b - a)));
  function ouverture(now) {
    if (it < 0) return; const t = (now - it) / 1000;
    // l'enseigne : deux ratés puis la lumière
    halo.style.opacity = t < .55 ? 0 : t < .62 ? .9 : t < .72 ? .1 : t < .8 ? .8 : t < .9 ? .25 : 1;
    const l = palier(t, .95, 1.95); rideau.style.transform = `translate3d(0,${-l * 101 + (l > 0 && l < 1 ? Math.sin(t * 60) * .25 : 0)}%,0)`;
    const g = clamp((t - 2.45) / 1.2), z = 1 + Math.pow(g, 2.6) * 5.2; etal.style.transform = `translate3d(0,${(1 - palier(t, 0, .5)) * 7}%,0) scale(${z})`; face.style.transform = `scale(${1 + Math.pow(g, 1.7) * .9})`; entr.style.opacity = clamp((1 - g) / .22);
    if (now - it >= DUREE) finIntro();
  }
  function image(now) {
    requestAnimationFrame(image); const r = voyage.getBoundingClientRect(); if (r.bottom < 0 || document.hidden) return;
    const dt = Math.min(.05, (now - t0) / 1000 || .016); t0 = now; if (D && D.n[N - 1] && !intro) { lent = lent * .96 + dt * .04; if (lent > .024 && allege < 2) { allege++; lent = .016; dim = st.taille(allege); } } const c = cible(); pos = calme ? c : lerp(pos, c, 1 - Math.exp(-dt * 9)); decor(pos, calme ? 3 : now / 1000);
    if (intro) ouverture(now); if (!D) return; entree = intro && (it < 0 || now - it < 3150) ? 0 : Math.min(1, entree + dt / 1.1); const e = calme ? 1 : 1 - Math.pow(1 - entree, 4), t = calme ? 0 : now / 1000;
    if (!tire) { vx *= Math.exp(-dt * 2.4); tour += vx * dt; const ret = Math.round(tour / (2 * Math.PI)) * 2 * Math.PI; if (Math.abs(vx) < 1.2) tour = lerp(tour, ret, 1 - Math.exp(-dt * 3)); }
    rx = lerp(rx, tx, .07); ry = lerp(ry, ty, .07);
    const { vw, vh } = dim, large = vw > vh, R = large ? vh * .33 : Math.min(vw * .43, vh * .195);
    const place = (o, x, y, s, a, b, g) => { o.visible = Math.abs(x) < vw / 2 + s * 1.6 && Math.abs(y) < vh / 2 + s * 1.6; o.position.set(x, y, s < R * .7 ? -1.2 : 0); o.scale.setScalar(s); o.rotation.set(a, b, g); o.om.visible = o.visible; o.om.rotation.z = g; o.om.position.set(x + s * .1, y - s * .26, -s * .9); o.om.scale.setScalar(s); };
    // accueil : le Bueno et sa barre, le Dubaï, le Framboise
    const H = large ? [[.23, .02, 1.12, .2], [.40, .34, .6, -.5], [.03, -.35, .52, .6]] : [[.07, -.058, .9, .2], [-.4, -.2, .36, -.5], [.45, .1, .4, .6]];
    H.forEach(([x, y, s, g], j) => { const o = D.h[j], f = pos, w = Math.sin(t * .9 + j * 2) * .05; if (!o) return;
      place(o, vw * x + f * vw * (.5 + j * .35) * (j === 1 && !large ? -1 : 1), vh * (y + w * .25) + f * vh * (.9 + j * .3) + (1 - e) * vh * (1 + j * .3), R * s, rx * .8 + w * 1.5, .1 * (j % 2 ? -1 : 1) + ry * .8 + w, g * .45 - (j ? 0 : tour) - f * 2.6 + (1 - e) * 2.2); if (intro && !entree) o.visible = o.om.visible = false; });
    D.n.forEach((o, j) => { if (!o) return; const d = pos - (j + 1), s = Math.sign(d) * Math.pow(Math.abs(d), 1.25);
      place(o, large ? vw * .235 - s * vw * .95 : -s * vw * 1.25, vh * (large ? 0 : .015) + Math.abs(s) * vh * .12 * (d > 0 ? 1 : -1), R * 1.06, rx + Math.sin(t * .8) * .07, .16 * Math.sin(t * .55) + ry + clamp(s * .5 + .3, 0, .6) - .3 + (Math.abs(d) < .5 ? tour : 0), s * 3.1); });
    st.r.render(st.s, st.cam);
  }
  (async () => {
    requestAnimationFrame(image);
    try { st = await window.Donut3D.scene($('[data-canvas]')); } catch { document.documentElement.classList.add('no3d'); return; }
    const o = () => { dim = st.taille(allege); }; o(); addEventListener('resize', o); D = { h: [], n: [] };
    const besoin = l => { const { vw, vh, h } = dim, R = vw > vh ? vh * .33 : Math.min(vw * .43, vh * .195); return R * 2.12 / vh * h * Math.min(devicePixelRatio || 1, 3) * (l === D.h && !(vw > vh) ? .9 : 1); };
    const met = (l, i, k) => window.Donut3D.donut(k, besoin(l)).then(g => { st.s.add(g, g.om); g.position.z = 40; g.updateMatrixWorld(); st.r.render(st.s, st.cam); /* envoyé à la carte graphique avant d'être vu */ g.visible = g.om.visible = false; l[i] = g; });
    await Promise.all(['bueno', 'dubai', 'framboise'].map((k, i) => met(D.h, i, k))); entree = 0; st.r.compile(st.s, st.cam);
    for (const [i, n] of STARS.entries()) await met(D.n, i, n[0]);
    // le doigt fait tourner, la souris penche
    scn.addEventListener('pointerdown', e => { if (e.target.closest('button,a')) return; tire = { x: e.clientX, t: performance.now() }; });
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { ty = (e.clientX / innerWidth - .5) * .7; tx = (e.clientY / innerHeight - .5) * .5; } if (tire) { const dx = e.clientX - tire.x, dt = Math.max(8, performance.now() - tire.t) / 1000; tour += dx * .011; vx = clamp(dx * .011 / dt, -9, 9); tire = { x: e.clientX, t: performance.now() }; } }, { passive: true });
    for (const n of ['pointerup', 'pointercancel']) addEventListener(n, () => tire = null);
  })();

  /* l'en-tête s'efface quand on descend */
  let avant = 0; addEventListener('scroll', () => { const y = scrollY; if (Math.abs(y - avant) < 8) return; $('.haut').classList.toggle('cache', y > avant && y > voyage.offsetHeight); avant = y; }, { passive: true });
  peindre(); batir();
  window.Site = { pic, par, calme };
}
