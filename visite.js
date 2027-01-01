/* ------------------------------------------------------------------
   Visite guidée à l'ouverture du site.
   Chaque étape = un texte court, des couches et une zone à montrer.
   Elle utilise les couches, les graphiques et les données de carte.js.
   Lien direct vers une étape : index.html#visite-5
------------------------------------------------------------------- */
const PAS = DATA.profils.S2.pas;
const surTrace = (de, a, id = 'S2') => DATA.profils[id].ll.slice(Math.round(de / PAS), Math.round(a / PAS) + 1).map(([x, y]) => [y, x]);
const lieu = n => [LIEUX[n][1], LIEUX[n][0]];
const log300 = k => { const h = DATA.impacts[k].hab; return h.neuf.l300 + h['rail existant'].l300; };
const paris = k => hm(T('Paris', 'Nice')[k]);
const legS2 = () => lg('Voie neuve', SC.S2.coul, 6.5) + rail('Ancien rail modernisé', SC.S2.coul);
const gros = (v, t) => `<p class="gros"><b>${v}</b><span>${t}</span></p>`;

// halo : [position, rayon en pixels, étiquette]   train : [km de départ, km d'arrivée] sur « Moderniser »
const ETAPES = [
  {titre: "Nice en train, sans passer par l'aéroport",
    html: () => "<p>La ligne à grande vitesse s'arrête avant la Côte d'Azur. Cette visite montre pourquoi, puis ce que nous proposons.</p>",
    couches: () => [couche.reseau], vue: () => FRANCE},

  {chap: 'Les enjeux', titre: "Paris–Nice : l'avion garde l'avantage",
    html: () => gros(paris('actuel'), 'en train entre Paris et Nice, sans changement') + "<p>Le trajet est long. Beaucoup de voyageurs préfèrent donc l'avion.</p>",
    leg: () => lg('Avion', '#b2182b', 3, 'stroke-dasharray="1 7" stroke-linecap="round"') + lg('Voies ferrées', '#4b5563', 2),
    couches: () => [couche.reseau, couche.avion], vue: () => FRANCE},

  {chap: 'Les enjeux', titre: "Après Marseille, la ligne rapide s'arrête",
    html: () => '<p>Ensuite, le train rejoint Nice par la ligne de la côte. Elle est ancienne et sinueuse : il ne dépasse pas 160 km/h, et roule souvent moins vite.</p>',
    leg: () => '<b>Vitesse maximale en km/h</b>' + VIT.map(v => lg(v[2], v[1], 5)).join(''),
    couches: () => [couche.reseauV], vue: () => [[43.02, 5.2], [43.75, 7.35]]},

  {chap: 'Les enjeux', titre: "Aix a une gare TGV, mais loin de la ville",
    html: () => `<p>La gare d'Aix TGV est à ${Math.round(carte.distance(lieu('Aix TGV'), lieu('Aix Centre')) / 1000)} km du centre d'Aix, à vol d'oiseau. Il faut encore prendre une voiture ou un car.</p>`,
    photo: true, couches: () => [], vue: () => [[43.4475, 5.305], [43.4625, 5.33]], halo: () => [lieu('Aix TGV'), 46]},

  {chap: "L'idée", titre: 'Une ancienne ligne existe déjà',
    html: () => "<p>Entre Gardanne et Carnoules, 78 km de voie ferrée traversent l'arrière-pays. Aucun train de voyageurs régulier n'y passe aujourd'hui. Notre idée : s'en servir pour aller vers Nice.</p>",
    leg: () => lg('Ancienne ligne', '#f47230', 6) + lg('Voies ferrées actuelles', '#4b5563', 2),
    couches: () => [couche.reseau, L.geoJSON(DATA.ancienne, {pane: 'traces', renderer: R.traces, interactive: false, style: {color: '#f47230', weight: 6}})], vue: () => couche.ancienne.getBounds()},

  {chap: "L'idée", titre: 'Une moitié est trop sinueuse',
    html: () => `<p>Ici, entre Trets et Saint-Maximin, les virages sont trop serrés pour un train rapide. C'est le cas sur ${nb(DATA.courbes[1] + DATA.courbes[2], 1)} km. Le reste est assez droit pour être gardé.</p>`,
    leg: () => '<b>Rayon des courbes</b>' + Object.values(COURBES).map(c => lg(c[1], c[0], 6)).join(''),
    couches: () => [couche.ancienne], vue: () => [[43.425, 5.69], [43.485, 5.89]]},

  {chap: "L'idée", titre: 'Trois façons de faire',
    html: () => Object.keys(SC).map(k => `<p class="sc">${point(k)}<b>${SC[k].nom}</b> : ${{S1: 'garder toute la vieille ligne', S2: 'garder le rail droit, refaire le reste', S3: "tout construire le long de l'A8"}[k]}. Paris–Nice en ${paris(k)}.</p>`).join('') + '<p>Nous choisissons « Moderniser » : suivons ce tracé.</p>',
    couches: () => [couche.a8, couche.reseau, ...['S1', 'S3', 'S2'].map(k => tracer(k, 'fin').eachLayer(l => l.setStyle({weight: 5, opacity: 1})))], vue: () => ZONE()},

  {chap: 'Le tracé', titre: "1. Entrer dans la vraie ville d'Aix",
    html: () => "<p>Le train quitte la ligne à grande vitesse avant Aix TGV. Il rejoint la voie existante, puis s'arrête à la gare du centre-ville.</p>",
    leg: legS2, couches: () => [couche.reseau, tracer('S2')], vue: () => surTrace(0, 13), train: [0, 12], halo: () => [lieu('Aix Centre'), 26]},

  {chap: 'Le tracé', titre: "2. D'Aix à Brignoles, réutiliser le rail",
    html: () => `<p>Vers Trets, Saint-Maximin et Brignoles, on modernise l'ancienne ligne là où elle est droite. Ailleurs, une voie neuve évite les virages.</p><p>Des TER pourraient s'arrêter dans ces villes : Brignoles serait à ${hm(T('Aix Centre', 'Brignoles').TER_classique)} d'Aix.</p>`,
    leg: legS2, couches: () => [couche.reseau, couche.ancienneFine, tracer('S2')], vue: () => surTrace(12, 69), train: [12, 69]},

  {chap: 'Le tracé', titre: '3. Une voie neuve jusqu\'au Luc',
    html: () => "<p>Après Brignoles, l'ancienne ligne part trop au sud. Une voie neuve va donc tout droit vers Le Luc.</p>",
    leg: () => legS2() + lg('Ancienne ligne', '#4b5563', 2, 'stroke-dasharray="4 4"'), couches: () => [couche.a8, couche.reseau, couche.ancienneFine, tracer('S2')], vue: () => surTrace(65, 95).concat([[43.3, 6.2]]), train: [67, 93]},

  {chap: 'Le tracé', titre: '4. Du Luc aux Arcs, on ne touche à rien',
    html: () => '<p>La ligne actuelle convient. Le train la rejoint avant la gare du Luc et continue vers Les Arcs, puis Nice, sans travaux.</p>',
    leg: () => lg('Ligne actuelle, sans travaux', GRIS, 4) + lg('Voie neuve', SC.S2.coul, 6.5), couches: () => [couche.reseau, tracer('S2')], vue: () => surTrace(90, 110), train: [93, 110]},

  {chap: 'Les effets', titre: 'La nature : éviter les Garrigues de Lançon',
    html: () => `<p>Cette zone Natura 2000 protège les oiseaux. « Construire » la traverse sur ${nb(DATA.impacts.S3.km.zps.neuf, 1)} km. « Moderniser » l'évite presque entièrement.</p>`,
    leg: () => carre('Natura 2000 « oiseaux »', '#2c6e31', '#174d1f', .5) + lg('« Construire »', SC.S3.coul, 6.5) + lg('« Moderniser »', SC.S2.coul, 6.5),
    couches: () => [couche.zps, tracer('S3'), tracer('S2')], vue: () => [[43.5, 5.2], [43.62, 5.42]], nom: [[43.6, 5.25], 'Garrigues de Lançon']},

  {chap: 'Les effets', titre: 'Les habitants : le point sensible est Aix',
    html: () => `<p>« Moderniser » passe à moins de 300 m de ${nb(log300('S2'))} logements, contre ${nb(log300('S3'))} pour « Construire ». Plus de la moitié sont à Aix.</p><p>Un logement compté n'est pas un logement détruit : le risque principal est le bruit.</p>`,
    leg: () => '<div><svg width="30" height="16"><circle cx="15" cy="8" r="7" fill="#59616b" fill-opacity=".6"/></svg>Logements à moins de 300 m</div><div><svg width="30" height="12"><circle cx="15" cy="6" r="5" fill="#1d2126"/></svg>dont à moins de 100 m</div>',
    couches: () => [tracer('S2'), logements()], vue: () => [[43.49, 5.37], [43.545, 5.5]]},

  {chap: 'Les effets', titre: `« Moderniser » : ${Math.round(T('Paris', 'Nice').actuel - T('Paris', 'Nice').S2)} minutes de moins`,
    html: () => '<p><b>Paris–Nice en train</b></p>' + barres(['actuel', 'S1', 'S2', 'S3'].map(k => [k === 'actuel' ? "Aujourd'hui" : SC[k].nom, T('Paris', 'Nice')[k], k === 'actuel' ? '#59616b' : SC[k].coul, paris(k)])) + "<p><b>Coût estimé, en milliards d'euros</b></p>" + fourchettes(),
    couches: () => [couche.reseau, tracer('S2', 'fin').eachLayer(l => l.setStyle({weight: 5, opacity: 1}))], vue: () => [[43.02, 5.0], [44.0, 7.35]]},

  {fin: true, titre: 'À vous d\'explorer', html: () => '<p>Voici la carte complète. Chaque volet ouvre un thème :</p><div class="volets">' + Object.entries({projet: 'la proposition en une phrase', traces: 'les trois tracés et les courbes', temps: 'les durées, trajet par trajet', nature: 'forêts, vignes et zones protégées', habitants: 'logements proches et gares', couts: 'le prix, le financement, le CO₂', methode: 'les sources et les calculs'}).map(([k, t]) => `<button type="button" data-o="${k}"><b>${ONGLETS[k].titre}</b><span>${t}</span></button>`).join('') + '</div>'}
];

const boite = document.createElement('section');
boite.id = 'visite'; boite.hidden = true; boite.setAttribute('aria-label', 'Visite guidée');
document.body.append(boite);
const doux = !matchMedia('(prefers-reduced-motion: reduce)').matches;
const grand = () => innerWidth > 820;
let etape = -1, halo = null, image = 0;
const train = L.circleMarker([0, 0], {pane: 'points', renderer: R.points, radius: 9, color: '#fff', weight: 3, fillColor: '#1d2126', fillOpacity: 1, interactive: false});

// Le point noir avance le long du tracé, une fois la carte arrivée sur la zone
function rouler([de, a]) {
  const pts = surTrace(de, a), duree = 6000; let debut = 0;
  train.setLatLng(doux ? pts[0] : pts.at(-1)).addTo(carte);
  if (!doux) return;
  const avance = t => {
    debut ||= t; const q = Math.min(1, (t - debut) / duree) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), r = q - i;
    train.setLatLng([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r]);
    if (t - debut < duree) image = requestAnimationFrame(avance);
  };
  image = requestAnimationFrame(avance);
}
function nettoyer() {
  cancelAnimationFrame(image); carte.stop(); carte.off('moveend', arrivee);
  carte.removeLayer(train); if (halo) carte.removeLayer(halo); halo = null;
  if (carte.hasLayer(ortho)) { carte.removeLayer(ortho); plan.addTo(carte); }
}
function arrivee() { const e = ETAPES[etape]; if (e?.train) rouler(e.train); }
function cadrer(anime) {
  const e = ETAPES[etape], o = grand() ? {paddingTopLeft: [470, 50], paddingBottomRight: [60, 50]} : {paddingTopLeft: [24, 34], paddingBottomRight: [24, 50]};
  if (!e?.vue) return;
  carte.off('moveend', arrivee).once('moveend', arrivee);
  anime ? carte.flyToBounds(e.vue(), {...o, duration: 1.8}) : carte.fitBounds(e.vue(), {...o, animate: false});
}
function aller(i) {
  const premiere = etape < 0, e = ETAPES[i]; etape = i; nettoyer();
  sc = 'S2'; document.body.classList.toggle('visite', !e.fin); document.body.classList.toggle('visite-fin', !!e.fin);
  const n = ETAPES.length;
  boite.innerHTML = `<div class="avance" role="progressbar" aria-label="Avancement" aria-valuemin="1" aria-valuemax="${n}" aria-valuenow="${i + 1}"><i style="width:${(i + 1) / n * 100}%"></i></div>
    <div class="texte">${e.chap ? `<p class="chap">${e.chap}</p>` : ''}<h2 tabindex="-1">${insec(e.titre)}</h2>${insec(e.html())}${e.leg ? `<div class="cle">${insec(e.leg())}</div>` : ''}</div>
    <div class="pied">${i ? '<button type="button" data-v="-1">Retour</button>' : ''}${e.fin ? '<button type="button" data-v="x" class="plein">Explorer la carte</button>' : `<button type="button" data-v="x" class="lien">Passer la visite</button><button type="button" data-v="1" class="plein">${i ? 'Suivant' : 'Commencer'}</button>`}</div>`;
  boite.hidden = false;
  carte.invalidateSize({animate: false});
  if (e.fin) { onglet = 'traces'; vueTr = 'traces'; cadre = ''; afficher(true); }
  else {
    dessins.forEach(l => carte.removeLayer(l)); dessins = e.couches(); dessins.forEach(l => l.addTo(carte)); villes.addTo(carte);
    if (e.photo) { carte.removeLayer(plan); ortho.addTo(carte); }
    if (e.halo) { const [p, r] = e.halo(); halo = L.circleMarker(p, {pane: 'points', renderer: R.points, radius: r, color: '#b2182b', weight: 4, fill: false, interactive: false, className: 'halo'}).addTo(carte); }
    if (e.nom) { halo = L.tooltip({permanent: true, direction: 'center', className: 'etiq-t'}).setLatLng(e.nom[0]).setContent(e.nom[1]).addTo(carte); }
    cadrer(doux && !premiere);
  }
  if (!premiere) boite.querySelector('h2').focus({preventScroll: true});
}
function quitter(recadrer = true) {
  const fin = ETAPES[etape]?.fin; etape = -1; nettoyer(); boite.hidden = true;
  document.body.classList.remove('visite', 'visite-fin');
  carte.invalidateSize({animate: false});
  if (!fin) { onglet = 'traces'; cadre = ''; if (recadrer) afficher(true); }
}
boite.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.o) return quitter(false);              // carte.js ouvre ensuite le volet demandé
  b.dataset.v === 'x' ? quitter() : aller(etape + +b.dataset.v);
});
document.addEventListener('keydown', e => {
  if (etape < 0 || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('#carte')) return;
  if (e.key === 'Escape') quitter();
  if (e.key === 'ArrowRight' && etape < ETAPES.length - 1) aller(etape + 1);
  if (e.key === 'ArrowLeft' && etape > 0) aller(etape - 1);
});
window.addEventListener('resize', () => { if (etape >= 0 && !ETAPES[etape].fin) { cancelAnimationFrame(image); cadrer(false); } });
$('#revoir').onclick = () => { vueHab = 'logements'; scrollTo(0, 0); aller(0); };

// La visite s'ouvre toute seule, sauf si le lien vise déjà un volet (par exemple #nature-S3)
if (document.body.classList.contains('visite')) aller(Math.max(0, Math.min(ETAPES.length, +lien[1] || 1) - 1));
