/* ------------------------------------------------------------------
   Nice en train : carte web du projet
   Les données sont dans data/data.js (variable DATA), préparées en local.
   1. Constantes   2. Carte et couches   3. Graphiques   4. Onglets   5. Profil
------------------------------------------------------------------- */

/* ---------- 1. Constantes ---------- */
const SC = {
  S1: {nom: 'Réutiliser', detail: 'toute la vieille ligne', coul: '#257de0'},
  S2: {nom: 'Moderniser', detail: 'le rail là où il est droit', coul: '#f47230'},
  S3: {nom: 'Construire', detail: "tout neuf le long de l'A8", coul: '#a3195b'}
};
// Coûts unitaires en millions d'euros de 2026 par km (calcul expliqué dans l'onglet Méthode)
const COUT = {neufBas: 35, neufHaut: 54, rail: 15};
const AIR = {pax: 2704212, km: 675, avion: .125, train: .0035, kmTrain: 917, chantier: 5500};
const COURBES = {1: ['#b2182b', 'moins de 500 m : très serré'], 2: ['#ef8a62', '500 à 800 m : trop serré'], 3: ['#7fbfb5', '800 à 1 200 m : acceptable'], 4: ['#1b7a6f', 'plus de 1 200 m : presque droit']};
const VIT = [[90, '#b5dcd6', 'moins de 90'], [130, '#7cc3b8', '90 à 130'], [170, '#3fa295', '130 à 170'], [230, '#1b7a6f', '170 à 230'], [999, '#0a4039', 'plus de 230']];
const DENS = [[50, '#e9e9ec', 'moins de 50'], [250, '#c9c9d1', '50 à 250'], [1000, '#9a9aa8', '250 à 1 000'], [4000, '#65657a', '1 000 à 4 000'], [1e9, '#33334a', 'plus de 4 000']];
// Logements à moins de 300 m de « Moderniser », avant et après le déplacement de la voie neuve
const AVANT = [['Aix', 9495, 7892], ['Brignoles', 2418, 1391], ['Le Luc', 2276, 100], ['Les Milles', 1616, 275], ['Tourves', 1316, 116], ['Reste du tracé', 3421, 3318], ['<b>Total</b>', 20542, 13092]];
const LIEUX = {
  'Nice': [7.2616, 43.7047, 'tgv'], 'Les Arcs': [6.4825, 43.4557, 'tgv'], 'Aix Centre': [5.4451, 43.5227, 'tgv'], 'Aix TGV': [5.3173, 43.4551, 'tgv'],
  'Trets': [5.685, 43.447, 'ter'], 'Saint-Maximin': [5.862, 43.452, 'ter'], 'Brignoles': [6.0565, 43.4059, 'ter'], 'Le Luc': [6.3431, 43.3902, 'ter'],
  'Marseille': [5.3806, 43.3027, 'tgv'], 'Toulon': [5.9293, 43.1283, 'tgv'], 'Avignon Centre': [4.8058, 43.9418, 'ter']
};
const FREQ = {'Nice': 'Nice', 'Les Arcs': 'Les Arcs - Draguignan', 'Aix Centre': 'Aix-en-Provence', 'Aix TGV': 'Aix-en-Provence TGV', 'Le Luc': 'Le Luc - Le Cannet', 'Marseille': 'Marseille Saint-Charles', 'Toulon': 'Toulon', 'Avignon Centre': 'Avignon Centre'};
const nb = (v, d = 0) => v.toLocaleString('fr-FR', {minimumFractionDigits: d, maximumFractionDigits: d});
const hm = m => m < 60 ? Math.round(m) + ' min' : Math.floor(Math.round(m) / 60) + ' h ' + String(Math.round(m) % 60).padStart(2, '0');
const $ = s => document.querySelector(s);
const insec = t => t.replace(/ ([?!:;»%€])/g, '\u00a0$1').replace(/« /g, '«\u00a0');   // espaces insécables
const classe = (t, v) => t.find(c => v < c[0]);
let sc = 'S2', onglet = 'pourquoi', vueHab = 'logements', vueTr = 'traces';

/* ---------- 2. Carte et couches ---------- */
const ign = (couche, format, cls) => L.tileLayer('https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=' + couche + '&STYLE=normal&TILEMATRIXSET=PM&FORMAT=' + format + '&TILEMATRIX={z}&TILECOL={x}&TILEROW={y}', {maxZoom: 18, className: cls || '', attribution: '© IGN Géoplateforme, SNCF, INPN, Insee, contributeurs OpenStreetMap'});
const plan = ign('GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2', 'image/png', 'fond-plan'), ortho = ign('ORTHOIMAGERY.ORTHOPHOTOS', 'image/jpeg');
const carte = L.map('carte', {layers: [plan], zoomControl: false, zoomSnap: .25});
L.control.zoom({position: 'bottomright', zoomInTitle: 'Zoomer', zoomOutTitle: 'Dézoomer'}).addTo(carte);
L.control.scale({imperial: false, position: 'bottomright'}).addTo(carte);
['zones', 'pop', 'iso', 'lignes', 'traces', 'points'].forEach((n, i) => { carte.createPane(n).style.zIndex = 405 + i * 10; });
const svgPane = n => L.svg({pane: n}), R = Object.fromEntries(['zones', 'iso', 'lignes', 'traces', 'points'].map(n => [n, svgPane(n)]));
const couche = {};                                   // couches construites une seule fois
const zone = (d, style, type) => L.geoJSON(d, {pane: 'zones', renderer: R.zones, style, onEachFeature: (f, l) => l.bindPopup(`<b>${f.properties.nom || type}</b><br>${type}${f.properties.code ? '<br>Code INPN : ' + f.properties.code : ''}`)});
couche.pnr = zone(DATA.pnr, {color: '#2c6e31', weight: 2, dashArray: '7 5', fillOpacity: .03, fillColor: '#2c6e31'}, 'Parc naturel régional');
couche.znieff = zone(DATA.znieff, {color: '#7fae7a', weight: .8, fillColor: '#9cc795', fillOpacity: .38}, 'ZNIEFF de type 2 (inventaire, sans interdiction)');
couche.zsc = zone(DATA.zsc, {color: '#2c6e31', weight: 1, fillColor: 'url(#hachures)', fillOpacity: .75}, 'Natura 2000 « habitats » (ZSC)');
couche.zps = zone(DATA.zps, {color: '#174d1f', weight: 1.5, fillColor: '#2c6e31', fillOpacity: .42}, 'Natura 2000 « oiseaux » (ZPS)');
couche.a8 = L.geoJSON(DATA.a8, {pane: 'lignes', renderer: R.lignes, style: {color: '#8b8f96', weight: 3}, interactive: false});
couche.reseau = L.geoJSON(DATA.vitesses, {pane: 'lignes', renderer: R.lignes, style: {color: '#4b5563', weight: 2}, onEachFeature: (f, l) => l.bindPopup(`<b>Ligne ${f.properties.ligne}</b><br>Vitesse maximale : ${f.properties.vmax} km/h`)});
couche.reseauV = L.geoJSON(DATA.vitesses, {pane: 'lignes', renderer: R.lignes, style: f => ({color: classe(VIT, f.properties.vmax)[1], weight: 4}), onEachFeature: (f, l) => l.bindPopup(`<b>Ligne ${f.properties.ligne}</b><br>Vitesse maximale : ${f.properties.vmax} km/h`)});
couche.ancienne = L.geoJSON(DATA.ancienne, {pane: 'traces', renderer: R.traces, style: f => ({color: COURBES[f.properties.classe][0], weight: 7, lineCap: 'butt'}), onEachFeature: (f, l) => l.bindPopup(`<b>Ancienne ligne Carnoules–Gardanne</b><br>Rayon de courbe le plus serré : ${nb(f.properties.rayon)} m<br>Vitesse possible à cet endroit : ${Math.min(160, f.properties.vmax)} km/h environ<br>Longueur du tronçon : ${nb(f.properties.km, 1)} km`)});
couche.ancienneFine = L.geoJSON(DATA.ancienne, {pane: 'lignes', renderer: R.lignes, interactive: false, style: {color: '#4b5563', weight: 2, dashArray: '4 4'}});
couche.pn = L.geoJSON(DATA.pn, {pane: 'points', pointToLayer: (f, p) => L.circleMarker(p, {pane: 'points', renderer: R.points, radius: 3.5, color: '#fff', weight: 1, fillColor: '#1d2126', fillOpacity: 1}), onEachFeature: (f, l) => l.bindPopup(`<b>${f.properties.nom}</b><br>Passage à niveau, ligne ${f.properties.ligne}`)});
// Population : carreaux de 1 km, donc densité directement comparable
const canvas = L.canvas({pane: 'pop'});
couche.population = L.layerGroup(DATA.population.map(([x, y, n]) => L.rectangle([[y - .0045, x - .0062], [y + .0045, x + .0062]], {renderer: canvas, pane: 'pop', stroke: false, fillColor: classe(DENS, n)[1], fillOpacity: .78, interactive: false})));
couche.iso = L.geoJSON(DATA.isochrones, {pane: 'iso', renderer: R.iso, filter: f => /Tourves|Les Arcs/.test(f.properties.gare) && f.properties.min === 30, style: f => ({color: /Tourves/.test(f.properties.gare) ? '#b2182b' : '#1d2126', weight: 2.5, fillOpacity: .04, dashArray: /Tourves/.test(f.properties.gare) ? '6 5' : null}), onEachFeature: (f, l) => l.bindPopup(`<b>${f.properties.gare}</b><br>${nb(f.properties.pop)} habitants à moins de ${f.properties.min} min en voiture`)});
// Liaison aérienne Paris-Nice : simple arc, sans échelle de trajectoire réelle
couche.avion = L.polyline(Array.from({length: 41}, (_, i) => { const t = i / 40; return [48.72 + (43.66 - 48.72) * t + .55 * Math.sin(Math.PI * t), 2.38 + (7.21 - 2.38) * t + .75 * Math.sin(Math.PI * t)]; }), {pane: 'lignes', renderer: R.lignes, color: '#b2182b', weight: 3, dashArray: '2 8', lineCap: 'round'}).bindPopup('<b>Avion Paris–Nice</b><br>2 704 212 passagers en 2025 (DGAC)');

// Tracés : plein = voie neuve ; symbole de voie ferrée = rail existant réutilisé
function tracer(id, mode) {
  const g = L.layerGroup(), d = {type: 'FeatureCollection', features: DATA.scenarios.features.filter(f => f.properties.sc === id)}, c = SC[id].coul, opt = {pane: 'traces', renderer: R.traces};
  if (mode === 'fin') return g.addLayer(L.geoJSON(d, {...opt, interactive: false, style: {color: c, weight: 2.5, opacity: .75}}));
  const coul = f => mode === 'vitesse' ? classe(VIT, f.properties.vitesse)[1] : c;
  g.addLayer(L.geoJSON(d, {...opt, interactive: false, style: {color: '#fff', weight: 11, opacity: .95}}));
  g.addLayer(L.geoJSON(d, {...opt, style: f => ({color: coul(f), weight: f.properties.type === 'neuf' ? 6.5 : 6.5, lineCap: 'butt'}), onEachFeature: (f, l) => {
    const p = f.properties;
    l.bindPopup(`<b>${SC[id].nom}</b><br>${{neuf: 'Voie neuve', 'rail existant': 'Rail existant, modernisé', 'exploité': 'Ligne Marseille–Nice actuelle'}[p.type]}${p.ouvrage ? ' en ' + p.ouvrage + ' (estimation)' : ''}<br>Longueur : ${nb(p.km, 1)} km<br>Vitesse moyenne : ${p.vitesse} km/h`);
  }}));
  if (mode !== 'vitesse') {
    g.addLayer(L.geoJSON(d, {...opt, interactive: false, filter: f => f.properties.type !== 'neuf', style: {color: '#fff', weight: 3, dashArray: '9 9', lineCap: 'butt'}}));
    g.addLayer(L.geoJSON(d, {...opt, interactive: false, filter: f => f.properties.ouvrage === 'tunnel', style: {color: '#1d2126', weight: 6.5, dashArray: '3 4', lineCap: 'butt'}}));
  }
  return g;
}
// Logements : cercles de surface proportionnelle, regroupés par 2 km en vue large et par 500 m en vue rapprochée
const pres = () => carte.getZoom() >= 11.5;
const rayon = n => Math.max(2, Math.sqrt(n) * (pres() ? .8 : .42));
const grpLog = L.layerGroup();
function logements() {
  grpLog.clearLayers(); const o = {pane: 'points', renderer: R.points}, pas = pres() ? .5 : 2, g = {};
  DATA.logements.features.filter(f => f.properties.sc === sc).forEach(f => { const p = f.properties, [x, y] = f.geometry.coordinates, c = g[Math.floor(p.km / pas)] ??= {n: 0, m: 0, x: 0, y: 0}; c.n += p.l300; c.m += p.l100; c.x += x * p.l300; c.y += y * p.l300; });
  Object.values(g).sort((a, b) => b.n - a.n).forEach(c => {
    const q = [c.y / c.n, c.x / c.n];
    L.circleMarker(q, {...o, radius: rayon(c.n), color: '#fff', weight: 1.5, fillColor: '#59616b', fillOpacity: .62}).bindPopup(`<b>${nb(c.n)} logements à moins de 300 m</b><br>dont ${nb(c.m)} à moins de 100 m<br>sur ${pres() ? '500 m' : '2 km'} de tracé`).addTo(grpLog);
    if (c.m) L.circleMarker(q, {...o, radius: rayon(c.m), stroke: false, fillColor: '#1d2126', fillOpacity: .9, interactive: false}).addTo(grpLog);
  });
  return grpLog;
}
const villes = L.layerGroup();
function dessinerVilles() {
  villes.clearLayers();
  const z = carte.getZoom();
  for (const [n, [x, y, t]] of Object.entries(LIEUX)) {
    if (z < 8.5 && !['Nice', 'Marseille', 'Aix Centre', 'Avignon Centre'].includes(n)) continue;
    if (z < 7 && !['Nice', 'Marseille'].includes(n)) continue;
    const f = DATA.frequentation[FREQ[n]];
    const droite = n === 'Aix TGV' || n === 'Marseille' || n === 'Avignon Centre';
    villes.addLayer(L.circleMarker([y, x], {pane: 'points', renderer: R.points, radius: t === 'tgv' ? 6 : 5, color: '#1d2126', weight: 2.5, fillColor: t === 'tgv' ? '#1d2126' : '#fff', fillOpacity: 1})
      .bindPopup(`<b>${n}</b><br>${t === 'tgv' ? 'Gare TGV' : 'Arrêt TER'}${f ? '<br>' + nb(f) + ' voyageurs en 2025' : ['Trets', 'Saint-Maximin', 'Brignoles'].includes(n) ? "<br>Aucun train de voyageurs régulier aujourd'hui" : ''}`)
      .bindTooltip(n, {permanent: true, direction: droite ? 'left' : 'top', offset: droite ? [-8, 0] : [0, -7], className: 'etiq-t'}));
  }
  if (z < 7.5) villes.addLayer(L.circleMarker([48.845, 2.375], {pane: 'points', renderer: R.points, radius: 6, color: '#1d2126', fillColor: '#1d2126', fillOpacity: 1}).bindTooltip('Paris', {permanent: true, direction: 'left', offset: [-8, 0], className: 'etiq-t'}));
}
carte.on('zoomend', () => { dessinerVilles(); if (carte.hasLayer(grpLog)) { logements(); $('.legende .corps').innerHTML = LEG.habitants(); } });
const ctrl = L.control.layers({'Plan IGN': plan, 'Photo aérienne IGN': ortho}, {"Autoroute A8": couche.a8, 'Ancienne ligne (courbes)': couche.ancienne, 'Passages à niveau': couche.pn, 'Natura 2000 « oiseaux » (ZPS)': couche.zps, 'Natura 2000 « habitats » (ZSC)': couche.zsc, 'ZNIEFF 2': couche.znieff, 'Parcs naturels régionaux': couche.pnr, 'Population (1 km)': couche.population}).addTo(carte);

/* Légende : elle change avec l'onglet */
const leg = L.control({position: 'topleft'});
leg.onAdd = () => { const d = L.DomUtil.create('details', 'legende'); d.open = innerWidth > 820; d.innerHTML = '<summary>Légende</summary><div class="corps"></div>'; L.DomEvent.disableClickPropagation(d); return d; };
leg.addTo(carte);
const lg = (t, c, w = 5, o = '') => `<div><svg width="30" height="12"><line x1="0" y1="6" x2="30" y2="6" stroke="${c}" stroke-width="${w}" ${o}/></svg>${t}</div>`;
const rail = (t, c) => `<div><svg width="30" height="12"><line x1="0" y1="6" x2="30" y2="6" stroke="${c}" stroke-width="6.5"/><line x1="0" y1="6" x2="30" y2="6" stroke="#fff" stroke-width="3" stroke-dasharray="6 6"/></svg>${t}</div>`;
const carre = (t, f, s = 'none', o = 1) => `<div><svg width="30" height="14"><rect x="1" y="1" width="28" height="12" fill="${f}" fill-opacity="${o}" stroke="${s}"/></svg>${t}</div>`;
const legTrace = () => `<b>Tracé « ${SC[sc].nom} »</b>` + lg('Voie neuve', SC[sc].coul, 6.5) + rail('Rail existant réutilisé', SC[sc].coul) + lg('Tunnel (estimation)', '#1d2126', 6.5, 'stroke-dasharray="3 4"');
const LEG = {
  pourquoi: () => '<b>Paris–Nice</b>' + lg('Avion (2,7 millions de passagers)', '#b2182b', 3, 'stroke-dasharray="1 7" stroke-linecap="round"') + lg('Voies ferrées', '#4b5563', 2) + lg('Maillon proposé', SC[sc].coul, 5),
  traces: () => vueTr === 'courbes' ? '<b>Ancienne ligne, rayon des courbes</b>' + Object.values(COURBES).map(c => lg(c[1], c[0], 6)).join('') + lg(`Tracé « ${SC[sc].nom} »`, SC[sc].coul, 2.5) + lg('Autoroute A8', '#8b8f96', 3)
    : legTrace() + '<b>Autres lignes</b>' + Object.keys(SC).filter(k => k !== sc).map(k => lg(`Tracé « ${SC[k].nom} »`, SC[k].coul, 2.5)).join('') + lg('Voies ferrées actuelles', '#4b5563', 2) + lg('Ancienne ligne', '#4b5563', 2, 'stroke-dasharray="4 4"') + lg('Autoroute A8', '#8b8f96', 3),
  temps: () => '<b>Vitesse en km/h</b>' + VIT.map(v => lg(v[2], v[1], 5)).join(''),
  nature: () => '<b>Protection réglementaire</b>' + carre('Natura 2000 « oiseaux » (ZPS)', '#2c6e31', '#174d1f', .5) + carre('Natura 2000 « habitats » (ZSC)', 'url(#hachures)', '#2c6e31') + carre('Parc naturel régional', '#fff', '#2c6e31') + '<b>Simple inventaire</b>' + carre('ZNIEFF de type 2', '#9cc795', '#7fae7a', .6) + legTrace(),
  habitants: () => vueHab === 'logements' ? `<b>Logements près du tracé, par ${pres() ? '500 m' : '2 km'}</b>` + [3000, 500].map(n => n / (pres() ? 3 : 1)).map(n => Math.round(n / 50) * 50).map(n => `<div><svg width="62" height="${rayon(n) * 2 + 2}"><circle cx="31" cy="${rayon(n) + 1}" r="${rayon(n)}" fill="#59616b" fill-opacity=".5"/></svg>${nb(n)}</div>`).join('') + '<div><svg width="62" height="12"><circle cx="31" cy="6" r="6" fill="#1d2126"/></svg>à moins de 100 m</div>' + legTrace()
    : '<b>Habitants au km²</b>' + DENS.map(d => carre(d[2], d[1])).join('') + '<b>À 30 min en voiture</b>' + lg('des Arcs', '#1d2126', 2.5) + lg("d'une gare à Tourves", '#b2182b', 2.5, 'stroke-dasharray="6 5"'),
  couts: () => legTrace(), methode: () => legTrace()
};

/* ---------- 3. Graphiques (SVG écrit à la main) ---------- */
// Barres horizontales : lignes = [nom, valeur, couleur, texte]
function barres(lignes, {w = 376, max, gauche = 132} = {}) {
  max = max || Math.max(...lignes.map(l => l[1] || 0)); const h = 30, W = w - gauche - 74;
  return `<svg class="graph" viewBox="0 0 ${w} ${lignes.length * h + 2}" role="img">` + lignes.map(([n, v, c, t], i) => {
    const y = i * h, L1 = v ? Math.max(3, v / max * W) : 0;
    return `<g><title>${n} : ${t}</title><text x="0" y="${y + 19}" font-size="13">${n}</text>${v ? `<path d="M${gauche} ${y + 6}h${L1 - 4}a4 4 0 0 1 4 4v8a4 4 0 0 1-4 4h${-(L1 - 4)}z" fill="${c}"/>` : ''}<text x="${gauche + L1 + 7}" y="${y + 19}" font-size="13" font-weight="600">${t}</text></g>`;
  }).join('') + `<line x1="${gauche}" x2="${gauche}" y1="0" y2="${lignes.length * h}" stroke="#9aa2ab"/></svg>`;
}
const point = id => `<span class="pt" style="background:${SC[id].coul}"></span>`;
function coutDe(id) { const k = DATA.impacts[id].km.total; return {neuf: k.neuf, rail: k.rail, bas: (k.neuf * COUT.neufBas + k.rail * COUT.rail) / 1000, haut: (k.neuf * COUT.neufHaut + k.rail * COUT.rail) / 1000}; }
function fourchettes() {
  const w = 376, g = 92, max = 6, x = v => g + v / max * (w - g - 12);
  return `<svg class="graph" viewBox="0 0 ${w} 142" role="img" aria-label="Coût estimé par scénario">` + [0, 2, 4, 6].map(v => `<line x1="${x(v)}" x2="${x(v)}" y1="0" y2="114" stroke="#dfe3e7"/><text class="sec" x="${x(v)}" y="131" font-size="12" text-anchor="${v === 6 ? 'end' : 'middle'}">${v}${v === 6 ? ' Md€' : ''}</text>`).join('') + Object.keys(SC).map((id, i) => {
    const c = coutDe(id), y = 10 + i * 36;
    return `<g><title>${SC[id].nom} : ${nb(c.bas, 1)} à ${nb(c.haut, 1)} milliards d'euros</title><text x="0" y="${y + 14}" font-size="13">${SC[id].nom}</text><rect x="${x(c.bas)}" y="${y + 1}" width="${Math.max(5, x(c.haut) - x(c.bas))}" height="18" rx="4" fill="${SC[id].coul}"/><text x="${x(c.bas) - 6}" y="${y + 14}" font-size="13" font-weight="600" text-anchor="end">${nb(c.bas, 1)}</text>${c.haut < 5 ? `<text x="${x(c.haut) + 6}" y="${y + 14}" font-size="13" font-weight="600">${nb(c.haut, 1)}</text>` : `<text x="${x(c.haut) + 5}" y="${y + 14}" font-size="13" font-weight="600">${nb(c.haut, 1)}</text>`}</g>`;
  }).join('') + '</svg>';
}
const empile = (parts, tot) => { let x = 0; return `<svg class="graph" viewBox="0 0 376 30" role="img">` + parts.map(([t, v, c, b]) => { const w = v / tot * 376, r = `<g><title>${t} : ${nb(v, 1)} km</title><rect x="${x}" y="2" width="${w - 2}" height="24" fill="${c}"/><text x="${x + w / 2 - 1}" y="19" font-size="13" font-weight="600" text-anchor="middle" style="fill:${b ? '#fff' : '#1d2126'}">${nb(v, 1)}</text></g>`; x += w; return r; }).join('') + '</svg>'; };

/* ---------- 4. Onglets ---------- */
const T = (o, d) => DATA.temps[o + '|' + d];
const TRAJETS = {
  'Paris → Nice': () => [['actuel', T('Paris', 'Nice').actuel], ['S1', T('Paris', 'Nice').S1], ['S2', T('Paris', 'Nice').S2], ['S3', T('Paris', 'Nice').S3]],
  'Lyon Saint-Exupéry → Nice': () => ['actuel', 'S1', 'S2', 'S3'].map(k => [k, T('Lyon St-Exupéry', 'Nice')[k]]),
  'Aix Centre → Nice': () => [['voiture', 143], ['actuel', T('Aix Centre', 'Nice').actuel], ['S1', T('Aix Centre', 'Nice').S1], ['S2', T('Aix Centre', 'Nice').S2], ['S3', null]],
  'Aix Centre → Les Arcs (TER)': () => [['voiture', 84], ['actuel', T('Aix Centre', 'Les Arcs').actuel], ['ter', T('Aix Centre', 'Les Arcs').TER_classique]],
  'Aix Centre → Saint-Maximin (TER)': () => [['voiture', 43], ['actuel', null], ['ter', T('Aix Centre', 'Saint-Maximin').TER_classique]],
  'Aix Centre → Brignoles (TER)': () => [['voiture', 52], ['actuel', null], ['ter', T('Aix Centre', 'Brignoles').TER_classique]],
  'Avignon Centre → Les Arcs (TER)': () => [['voiture', 143], ['actuel', T('Avignon Centre', 'Les Arcs').actuel], ['ter', T('Avignon Centre', 'Les Arcs').TER_classique], ['terlgv', T('Avignon Centre', 'Les Arcs').TER_LGV]]
};
let trajet = 'Paris → Nice';
const graphTemps = () => barres(TRAJETS[trajet]().map(([k, v]) => {
  const n = {voiture: 'Voiture', actuel: "Train aujourd'hui", ter: 'TER, rail modernisé', terlgv: 'TER par la LGV'}[k] || SC[k].nom, c = {voiture: '#c3c8ce', actuel: '#59616b', ter: '#f47230', terlgv: '#f47230'}[k] || SC[k].coul;
  return [n, v, c, v ? hm(v) : k === 'S3' ? "ne dessert pas Aix" : 'aucun train'];
}));
const tab = (tetes, lignes) => `<table><thead><tr>${tetes.map((t, i) => `<th class="${t.endsWith('*') ? 'fort' : ''}">${t.replace('*', '')}</th>`).join('')}</tr></thead><tbody>${lignes.map(l => '<tr>' + l.map(c => `<td>${c}</td>`).join('') + '</tr>').join('')}</tbody></table>`;
const troisCol = (titre, lignes) => tab([titre, ...Object.keys(SC).map(k => SC[k].nom)], lignes.map(([n, f, d = 1]) => [n, ...Object.keys(SC).map(k => { const v = f(DATA.impacts[k], k); return typeof v === 'number' ? nb(v, d) : v; })]));
const som = o => o ? o.neuf + o.rail : 0;
const ONGLETS = {
  pourquoi: {titre: 'Pourquoi ?', html: () => `
    <h2>Entre Paris et Nice, 2,7 millions de voyageurs ont pris l'avion en 2025</h2>
    <p>C'est la première ligne aérienne intérieure au départ de Paris. En face, le meilleur train met 5 h 44 : il descend à Marseille, longe la côte par Toulon, puis remonte aux Arcs.</p>
    <div class="chiffres">
      <div><b>19 618</b><span>vols entre Paris et Nice en 2025, environ 54 par jour</span></div>
      <div><b>5 h 44</b><span>meilleur temps actuel en train direct</span></div>
      <div><b>${hm(T('Paris', 'Nice').S2)}</b><span>avec le tracé « Moderniser », arrêt à Aix Centre compris</span></div>
      <div><b>19 min</b><span>de voiture entre le centre d'Aix et sa gare TGV, hors bouchons</span></div>
    </div>
    <p><b>Notre proposition.</b> Quitter la LGV avant la gare d'Aix TGV, entrer dans la vraie ville d'Aix, puis rejoindre Les Arcs en réutilisant l'ancienne ligne Carnoules–Gardanne.</p>
    <p class="note">Carte réalisée au nom d'une association fictive d'habitants de la Côte d'Azur, « Azur en train ». Le point de vue est assumé : réduire l'avion, réutiliser le rail, faire vivre le centre du Var.</p>
    <details><summary>Ce que ce projet ne fait pas</summary><p>Ces trains directs ne passent plus par Marseille ni par Toulon, qui seraient donc moins bien desservies vers Nice. Au-delà des Arcs, rien ne change : il faut toujours environ 1 h 10 pour atteindre Nice.</p></details>`},
  traces: {titre: 'Tracés', html: () => `
    <div class="bascule"><button type="button" data-tr="traces" aria-pressed="${vueTr === 'traces'}">Les trois tracés</button><button type="button" data-tr="courbes" aria-pressed="${vueTr === 'courbes'}">Les courbes de l'ancienne ligne</button></div>
    <h2>La moitié de la vieille ligne est trop sinueuse, l'autre moitié est une chance</h2>
    <p>Sur les 78 km entre Gardanne et Carnoules, ${nb(DATA.courbes[1] + DATA.courbes[2], 1)} km ont des courbes de moins de 800 m de rayon. À cet endroit, un train rapide doit ralentir sous 140 km/h.</p>
    ${empile([['Moins de 500 m', DATA.courbes[1], COURBES[1][0], 1], ['500 à 800 m', DATA.courbes[2], COURBES[2][0]], ['800 à 1 200 m', DATA.courbes[3], COURBES[3][0]], ['Plus de 1 200 m', DATA.courbes[4], COURBES[4][0], 1]], 77.8)}
    <p class="note">Longueur en km par rayon de courbe, du plus serré au plus droit.</p>
    <h3>Ce qu'on garde, ce qu'on construit (km)</h3>
    ${troisCol('', [['Voie neuve', d => d.km.total.neuf], ['Rail existant modernisé', d => d.km.total.rail], ['Ligne actuelle vers Nice', d => d.exploite], ['Tunnels estimés', d => d.tunnel], ['Viaducs et hauts remblais', d => d.viaduc]])}
    <p><b>« Moderniser » rejoint la ligne Rognac–Aix</b>, qui entre directement en gare d'Aix Centre. Plus loin, il garde 25 km de l'ancienne ligne, là où elle est assez droite. Il retrouve la ligne de Nice avant Le Luc.</p>
    <details><summary>Pourquoi un rayon de 800 m ?</summary><p>J'ai testé quatre valeurs. Plus le rayon est petit, plus on réutilise, mais plus le train est lent.</p>${tab(['Rayon minimal', 'Ancienne ligne gardée', 'LGV–Les Arcs'], [['600 m', '27,1 km', '44,5 min'], ['<b>800 m</b>', '<b>25,3 km</b>', '<b>43,0 min</b>'], ['1 000 m', '21,7 km', '42,0 min'], ['1 300 m', '18,5 km', '41,9 min']])}<p>Temps sans arrêt à Aix. À partir de 800 m, chaque kilomètre de rail abandonné fait gagner très peu de temps.</p></details>
    <details><summary>Choix graphique</summary><p>Trait plein pour la voie neuve, symbole de voie ferrée pour le rail réutilisé : la forme montre la nature du tronçon, la couleur montre le scénario. Les courbes utilisent deux teintes opposées de part et d'autre du seuil de 800 m.</p></details>`},
  temps: {titre: 'Temps', html: () => `
    <h2>« Moderniser » fait gagner ${Math.round(T('Paris', 'Nice').actuel - T('Paris', 'Nice').S2)} minutes entre Paris et Nice</h2>
    <label for="trajet" class="note">Choisir un trajet</label>
    <select id="trajet">${Object.keys(TRAJETS).map(t => `<option ${t === trajet ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <div id="g-temps">${graphTemps()}</div>
    <p class="note">Temps calculés sur le réseau. Sans attente de correspondance ; voiture hors bouchons. Pour Paris–Nice, le calcul donne 5 h 40 et la SNCF affiche 5 h 44 : l'écart est faible.</p>
    <h3>Et les TER ?</h3>
    <p>Une ligne rapide peut accueillir des TER : il en circule déjà dans les Hauts-de-France et sur la virgule de Sablé, entre Nantes et Laval. Ici, un TER Avignon Centre – Aix – Saint-Maximin – Brignoles – Les Arcs deviendrait possible.</p>
    ${tab(['TER', 'Par Salon et Rognac', 'Par la LGV'], [['Avignon Centre – Aix Centre', hm(T('Avignon Centre', 'Aix Centre').TER_classique), hm(T('Avignon Centre', 'Aix Centre').TER_LGV)], ['Avignon Centre – Les Arcs', hm(T('Avignon Centre', 'Les Arcs').TER_classique), hm(T('Avignon Centre', 'Les Arcs').TER_LGV)]])}
    <p class="note">Passer par la LGV demande des trains à 200 km/h, équipés de la signalisation en cabine.</p>
    <details><summary>Comment les temps sont calculés</summary><p>Le réseau SNCF est transformé en graphe : chaque tronçon a une longueur et une vitesse. L'outil « chemin le plus rapide » de QGIS trouve le trajet. J'ai refait le calcul avec un second programme : écart maximal de ${nb(DATA.ecartQGIS, 1)} minute sur 70 trajets. Les vitesses sont réduites pour coller aux horaires réels.</p></details>`},
  nature: {titre: 'Nature', html: () => `
    <h2>Réutiliser le rail évite presque toute la zone Natura 2000</h2>
    <h3>Milieux traversés par la voie neuve (km)</h3>
    ${troisCol('', [['Natura 2000', d => d.km.zps.neuf], ['Forêt', d => d.km.foret.neuf], ['Terres agricoles', d => d.km.agricole.neuf], ['dont vignes', d => d.km.vigne.neuf], ['ZNIEFF 2', d => d.km.znieff2.neuf], ['Parc de la Sainte-Baume', d => d.km.pnr.neuf]])}
    ${barres(Object.keys(SC).map(k => [SC[k].nom, DATA.impacts[k].km.foret.neuf, SC[k].coul, nb(DATA.impacts[k].km.foret.neuf, 1) + ' km']), {max: 45})}
    <p class="note">Forêt traversée par la voie neuve. Un même kilomètre peut compter dans plusieurs lignes du tableau.</p>
    <p><b>Un compromis à connaître.</b> « Moderniser » s'écarte des villages : il traverse donc plus de ZNIEFF que « Construire ». Une ZNIEFF est un inventaire, pas une protection.</p>
    <p><b>Attention aux deux types de Natura 2000.</b> Aux Garrigues de Lançon, il n'y a pas de zone « habitats » (ZSC), mais il y a bien une zone « oiseaux » (ZPS, code FR9310069). « Construire » la traverse sur 6,3 km.</p>
    <details><summary>Choix graphique</summary><p>Plus la protection est forte, plus le dessin est marqué : aplat foncé et hachures pour Natura 2000, vert pâle pour l'inventaire ZNIEFF, simple contour pour le parc.</p></details>
    <details><summary>Limite</summary><p>Traverser une zone ne dit pas quelles espèces sont touchées. Il faudrait une étude de terrain sur quatre saisons.</p></details>`},
  habitants: {titre: 'Habitants', html: () => { const h = k => DATA.impacts[k].hab, g = DATA.popgares, t = Object.keys(g).find(k => /Tourves/.test(k)); return `
    <div class="bascule"><button type="button" data-vue="logements" aria-pressed="${vueHab === 'logements'}">Logements concernés</button><button type="button" data-vue="gare" aria-pressed="${vueHab === 'gare'}">Une gare de plus ?</button></div>` + (vueHab === 'logements' ? `
    <h2>Le rail réutilisé épargne la nature, mais passe plus près des maisons</h2>
    <h3>Logements autour du tracé</h3>
    ${troisCol('', [['À moins de 100 m', d => d.hab.neuf.l100 + d.hab['rail existant'].l100, 0], ['dont voie neuve', d => d.hab.neuf.l100, 0], ['À moins de 300 m', d => d.hab.neuf.l300 + d.hab['rail existant'].l300, 0], ['dont voie neuve', d => d.hab.neuf.l300, 0]])}
    <p>Les villes ont grandi autour de l'ancienne voie. Le point le plus sensible est la traversée d'Aix : elle compte pour 60 % des logements proches de « Moderniser ». Sur la carte, clique sur les grands cercles.</p>
    <details open><summary>Comment j'ai évité un tiers des logements</summary><p>La première version de « Moderniser » passait près de 20 542 logements. J'ai déplacé la voie neuve, presque sans toucher au rail réutilisé.</p>${tab(['À moins de 300 m', 'Avant', 'Maintenant'], AVANT.map(([n, a, b]) => [n, nb(a), nb(b)]))}<p>L'ordinateur cherche le chemin le moins gênant : il évite les maisons, les zones Natura 2000 et les fortes pentes.</p></details>
    <details><summary>Et pour sortir d'Aix ?</summary><p>J'ai comparé trois sorties. Logements à moins de 300 m sur tout le tracé, et temps de la LGV aux Arcs sans arrêt :</p>${tab(['Sortie d\'Aix', 'Logements', 'Temps'], [['Le long de l\'A8', '14 764', '42,7 min'], ['<b>Par le chemin le moins gênant</b>', '<b>13 092</b>', '<b>43,0 min</b>'], ['Par la ligne actuelle vers Gardanne', '13 968', '47,1 min']])}<p>Pour faire mieux, il faudrait un tunnel sous la ville ou ne plus s'arrêter à Aix Centre.</p></details>
    <p><b>Un logement compté n'est pas un logement détruit.</b> Il peut subir du bruit ou des travaux. Le nombre d'expropriations ne peut pas être connu sans plan détaillé.</p>
    <p class="note">À prévoir en priorité : murs antibruit, tranchées couvertes, suppression des passages à niveau (48 sur l'ancienne ligne, 8 entre Rognac et Aix).</p>
    <details><summary>Choix graphique</summary><p>Un nombre de logements est une quantité : il est montré par la surface d'un cercle. Chaque cercle regroupe 2 km de tracé, puis 500 m quand on zoome : la carte reste lisible à toutes les échelles.</p></details>` : `
    <h2>Une gare TGV entre Saint-Maximin et Brignoles serait trop peu utilisée</h2>
    <h3>Habitants à moins de 15 min en voiture</h3>
    ${barres([['Gare TGV à Tourves', g[t][15], '#b2182b', nb(g[t][15])], ['Les Arcs', g['Les Arcs – Draguignan'][15], '#59616b', nb(g['Les Arcs – Draguignan'][15])], ['Aix Centre', g['Aix Centre'][15], '#59616b', nb(g['Aix Centre'][15])]])}
    <h3>Habitants à moins de 30 min en voiture</h3>
    ${barres([['Gare TGV à Tourves', g[t][30], '#b2182b', nb(g[t][30])], ['Les Arcs', g['Les Arcs – Draguignan'][30], '#59616b', nb(g['Les Arcs – Draguignan'][30])], ['Aix Centre', g['Aix Centre'][30], '#59616b', nb(g['Aix Centre'][30])]])}
    <p>Elle serait en plein champ : le modèle « tout voiture » d'Aix TGV, que nous voulons quitter. Un arrêt ferait aussi perdre environ 5 minutes à tous les passagers du TGV.</p>
    <p><b>Notre choix : le TER dans les gares du centre-ville.</b> Saint-Maximin serait à ${hm(T('Aix Centre', 'Saint-Maximin').TER_classique)} d'Aix et Brignoles à ${hm(T('Aix Centre', 'Brignoles').TER_classique)}. Les habitants qui voient passer la ligne en profitent aussi.</p>
    <details><summary>Choix graphique</summary><p>Les carreaux Insee ont tous la même surface (1 km²). On peut donc les colorer du clair au foncé sans tromper l'œil.</p></details>`); }},
  couts: {titre: 'Coûts', html: () => { const c = coutDe('S2'), m = (c.bas + c.haut) / 2; return `
    <h2>« Moderniser » coûterait entre ${nb(c.bas, 1)} et ${nb(c.haut, 1)} milliards d'euros</h2>
    ${fourchettes()}
    ${tab(['', 'Voie neuve', 'Rail modernisé', 'Total Md€'], Object.keys(SC).map(k => { const x = coutDe(k); return [point(k) + SC[k].nom, nb(x.neuf, 1) + ' km', nb(x.rail, 1) + ' km', nb(x.bas, 1) + ' à ' + nb(x.haut, 1)]; }))}
    <p class="note">Hypothèses en euros de 2026 : ${COUT.neufBas} à ${COUT.neufHaut} M€ par km de voie neuve, ${COUT.rail} M€ par km de rail modernisé. Sans les trains ni les gares.</p>
    <h3>Qui pourrait payer ?</h3>
    <p>La Ligne nouvelle Provence Côte d'Azur a déjà une clé de partage. Appliquée au coût moyen de « Moderniser » (${nb(m, 1)} Md€) :</p>
    ${barres([['État (40 %)', m * .4, '#59616b', nb(m * .4, 1) + ' Md€'], ['Collectivités (40 %)', m * .4, '#59616b', nb(m * .4, 1) + ' Md€'], ['Europe (20 %)', m * .2, '#59616b', nb(m * .2, 1) + ' Md€']])}
    <p class="note">La part européenne est espérée, pas garantie. Pour les collectivités, il existe déjà une taxe sur les bureaux et une taxe d'équipement.</p>
    <h3>Combien d'années pour effacer le CO₂ du chantier ?</h3>
    <label for="report">Part des passagers aériens qui passent au train : <b id="v-report">30 %</b></label>
    <input id="report" type="range" min="5" max="70" step="5" value="30">
    <div id="g-co2"></div>
    <details><summary>Limites du calcul</summary><p>La part de 30 % est une hypothèse, pas une prévision. Le chantier est compté à 5 500 t de CO₂ par km de voie neuve (chiffre de l'association Sepanso). La modernisation du rail existant n'est pas comptée, faute de donnée. Le calcul ne porte que sur Paris–Nice : ajouter Lyon, Aix et les voitures raccourcirait la durée.</p></details>`; }},
  methode: {titre: 'Méthode', html: () => `
    <h2>Du web à l'ordinateur, puis de nouveau au web</h2>
    <p><b>1. Web.</b> Récupérer des données ouvertes et officielles.</p><p><b>2. Local.</b> Les nettoyer, calculer et tester dans QGIS.</p><p><b>3. Web.</b> Publier une carte que chacun peut explorer.</p>
    ${tab(['Donnée', 'Source', 'Date'], [['Lignes, vitesses, gares, passages à niveau', 'SNCF Open Data', '2025–2026'], ['Ancienne ligne, A8', 'OpenStreetMap', 'déc. 2026'], ['Natura 2000, ZNIEFF, parcs', 'INPN, via IGN', 'janv. 2027'], ['Bâtiments, forêts, relief', 'IGN (BD TOPO, BD Forêt, RGE ALTI)', 'janv. 2027'], ['Parcelles agricoles', 'RPG, via IGN', 'janv. 2027'], ['Population', 'Insee Filosofi, carreaux de 1 km', 'janv. 2027'], ['Temps en voiture', 'IGN Géoplateforme', 'janv. 2027'], ['Trafic aérien', 'DGAC, bulletin 2025', '2026'], ['Coûts de référence', 'RFF 2004, LGV Tours–Bordeaux', '2004, 2017']].map(l => [l[0], `<span style="display:block;text-align:left">${l[1]}</span>`, `<span style="white-space:nowrap">${l[2]}</span>`]))}
    <p class="note">Pour les données en ligne, la date est celle du téléchargement.</p>
    <details open><summary>Ce que j'ai calculé</summary><ul><li>Rayon des courbes de l'ancienne ligne, tous les 25 m.</li><li>Trois tracés qui suivent le rail ou l'A8, avec un rayon de courbe minimal.</li><li>Pour « Moderniser », chemin de moindre coût pour éloigner la voie neuve des maisons.</li><li>Vitesse du train : puissance, freinage et courbes, puis 5 % de marge.</li><li>Temps de trajet par analyse de réseau dans QGIS.</li><li>Croisement de chaque tracé avec la nature et les logements, tous les 100 m.</li></ul></details>
    <details><summary>Comment le coût est estimé</summary><p>Bas : LGV Tours–Bordeaux, 7,8 Md€ pour 302 km, soit 26 M€ par km, actualisé à 35. Haut : scénarios de RFF pour la LGV PACA en 2004, environ 30 M€ par km, actualisés à 54. Modernisation : environ 8,3 M€ par km en 2004, actualisés à 15. Actualisation avec l'index TP01 de l'Insee.</p></details>
    <details><summary>Limites</summary><ul><li>Les tracés sont des propositions de principe, pas des plans de travaux.</li><li>Tunnels et viaducs sont estimés à partir du relief.</li><li>La capacité n'est pas étudiée : il faudrait vérifier qu'il reste de la place pour ces trains entre Les Arcs et Nice.</li><li>Le nombre de voyageurs futurs n'est pas prévu.</li></ul></details>
    <details><summary>Télécharger les données</summary><ul>${['scenarios', 'ancienne', 'vitesses', 'logements', 'pn', 'zps', 'zsc', 'znieff', 'pnr', 'isochrones', 'a8'].map(f => `<li><a href="data/${f}.geojson" download>${f}.geojson</a></li>`).join('')}</ul></details>`}
};
function co2() {
  const p = +$('#report').value / 100, an = AIR.pax * p * (AIR.km * AIR.avion - AIR.kmTrain * AIR.train) / 1000;
  $('#v-report').textContent = Math.round(p * 100) + ' %';
  $('#g-co2').innerHTML = barres(['S2', 'S3'].map(k => { const a = DATA.impacts[k].km.total.neuf * AIR.chantier / an; return [SC[k].nom, a, SC[k].coul, a < 1 ? "moins d'un an" : nb(a, a < 10 ? 1 : 0) + ' ans']; }), {max: 48}) + `<p class="note">${nb(AIR.pax * p / 1000)} 000 voyageurs et environ ${nb(Math.round(an / 1000))} 000 tonnes de CO₂ évitées par an. « Réutiliser » n'est pas calculé : avec ${Math.round(T('Paris', 'Nice').actuel - T('Paris', 'Nice').S1)} minutes gagnées, il ne ferait presque changer personne.</p>`;
}

const FRANCE = [[43.1, 1.2], [49.1, 8.1]], ZONE = () => L.geoJSON({type: 'FeatureCollection', features: DATA.scenarios.features}).getBounds();
let dessins = [], cadre = '';
function afficher(recadrer) {
  dessins.forEach(l => carte.removeLayer(l));
  const autres = Object.keys(SC).filter(k => k !== sc), fins = autres.map(k => tracer(k, 'fin'));
  dessins = {
    pourquoi: () => [couche.reseau, couche.avion, tracer(sc, 'fin')],
    traces: () => vueTr === 'courbes' ? [couche.a8, couche.reseau, tracer(sc, 'fin'), couche.ancienne] : [couche.a8, couche.reseau, couche.ancienneFine, ...fins, tracer(sc)],
    temps: () => [couche.reseauV, couche.ancienneFine, tracer(sc, 'vitesse')],
    nature: () => [couche.pnr, couche.znieff, couche.zsc, couche.zps, ...fins, tracer(sc)],
    habitants: () => vueHab === 'logements' ? [...fins, tracer(sc), logements()] : [couche.population, couche.iso, tracer(sc)],
    couts: () => [couche.reseau, ...fins, tracer(sc)],
    methode: () => [couche.reseau, couche.ancienneFine, ...fins, tracer(sc)]
  }[onglet]();
  dessins.forEach(l => l.addTo(carte));
  villes.addTo(carte);
  const c = onglet === 'pourquoi' ? 'France' : onglet === 'traces' && vueTr === 'courbes' ? 'courbes' : 'zone';
  if (recadrer && c !== cadre) { c === 'France' ? carte.fitBounds(FRANCE) : carte.fitBounds(c === 'courbes' ? couche.ancienne.getBounds() : ZONE(), innerWidth > 820 ? {paddingTopLeft: [275, 30], paddingBottomRight: [60, 30]} : {padding: [12, 12]}); cadre = c; }
  dessinerVilles();
  $('.legende .corps').innerHTML = LEG[onglet]();
  $('#onglets').innerHTML = Object.entries(ONGLETS).map(([k, o]) => `<button type="button" role="tab" data-o="${k}" aria-selected="${k === onglet}">${o.titre}</button>`).join('');
  $('#choix').innerHTML = Object.entries(SC).map(([k, s]) => `<button type="button" role="radio" data-s="${k}" aria-checked="${k === sc}"><i style="background:${s.coul}"></i>${s.nom}<small>${s.detail}</small></button>`).join('');
  $('#contenu').innerHTML = insec(ONGLETS[onglet].html());
  if ($('#report')) { $('#report').oninput = co2; co2(); }
  if ($('#trajet')) $('#trajet').onchange = e => { trajet = e.target.value; $('#g-temps').innerHTML = graphTemps(); };
  profil();
}
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.o) { onglet = b.dataset.o; afficher(true); $('#contenu').scrollTop = 0; $(`[data-o=${onglet}]`).focus(); }
  if (b.dataset.s) { sc = b.dataset.s; const y = $('#contenu').scrollTop; afficher(false); $('#contenu').scrollTop = y; $(`[data-s=${sc}]`).focus(); }
  if (b.dataset.tr) { vueTr = b.dataset.tr; afficher(true); $(`[data-tr=${vueTr}]`).focus(); }
  if (b.dataset.vue) { vueHab = b.dataset.vue; afficher(false); $(`[data-vue=${vueHab}]`).focus(); }
});

/* ---------- 5. Profil : relief, vitesse et milieux, liés à la carte ---------- */
const curseur = L.circleMarker([0, 0], {pane: 'points', renderer: R.points, radius: 8, color: '#fff', weight: 3, fillColor: '#1d2126', fillOpacity: 1, interactive: false});
const BANDES = [['Forêt', 1, '#6f9f6a'], ['Vigne', 2, '#8a5aa8'], ['Natura 2000', 4, '#174d1f']];
function profil() {
  const d = DATA.profils[sc], s = $('#profil-svg'), w = s.clientWidth || 800, n = d.ll.length, g = 86, x = i => g + i / (n - 1) * (w - g - 12), H1 = 62, max = 450;
  const ya = a => 4 + H1 - a / max * H1, yv = v => 108 - v / 300 * 30, c = SC[sc].coul, km = (n - 1) * d.pas;
  $('#profil-titre').textContent = `${SC[sc].nom} : de la LGV aux Arcs, ${nb(km)} km`;
  if (!$('#profil-info').dataset.fixe) $('#profil-info').textContent = 'Passe la souris sur le profil pour situer un point sur la carte.';
  const aire = 'M' + x(0) + ' ' + ya(0) + d.alt.map((a, i) => 'L' + x(i).toFixed(1) + ' ' + ya(a).toFixed(1)).join('') + 'L' + x(n - 1) + ' ' + ya(0) + 'Z';
  const lig = (t, y) => 'M' + t.map((a, i) => x(i).toFixed(1) + ' ' + y(a).toFixed(1)).join('L');
  const plages = (m, y, col) => { let o = '', i = 0; while (i < n) { if (d.f[i] & m) { let j = i; while (j < n && d.f[j] & m) j++; o += `<rect x="${x(i).toFixed(1)}" y="${y}" width="${Math.max(1.5, x(Math.min(n - 1, j)) - x(i)).toFixed(1)}" height="8" fill="${col}"/>`; i = j; } else i++; } return o; };
  s.innerHTML = `<path d="${aire}" fill="#dfe3e7"/><path d="${lig(d.rail, ya)}" fill="none" stroke="${c}" stroke-width="2"/>
    <text class="sec" x="0" y="20" font-size="12">Relief (m)</text><text class="sec" x="${g - 6}" y="${ya(400) + 4}" font-size="11" text-anchor="end">400</text><text class="sec" x="${g - 6}" y="${ya(0) + 2}" font-size="11" text-anchor="end">0</text>
    <line x1="${g}" x2="${w - 12}" y1="108" y2="108" stroke="#dfe3e7"/><path d="${lig(d.v, yv)}" fill="none" stroke="#1d2126" stroke-width="1.5"/>
    <text class="sec" x="0" y="98" font-size="12">km/h</text><text class="sec" x="${g - 6}" y="${yv(300) + 4}" font-size="11" text-anchor="end">300</text><text class="sec" x="${g - 6}" y="111" font-size="11" text-anchor="end">0</text>
    ${BANDES.map(([t, m, col], k) => `<text class="sec" x="0" y="${124 + k * 11}" font-size="11">${t}</text>` + plages(m, 116 + k * 11, col)).join('')}
    <line id="trait" y1="0" y2="148" stroke="#1d2126" stroke-width="1" visibility="hidden"/><rect x="${g}" y="0" width="${Math.max(0, w - g)}" height="150" fill="transparent" id="zone-souris"/>`;
  const z = $('#zone-souris');
  z.onpointermove = e => {
    const i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - s.getBoundingClientRect().left - g) / (w - g - 12) * (n - 1)))), f = d.f[i];
    const t = $('#trait'); t.setAttribute('x1', x(i)); t.setAttribute('x2', x(i)); t.setAttribute('visibility', 'visible');
    curseur.setLatLng([d.ll[i][1], d.ll[i][0]]).addTo(carte);
    $('#profil-info').textContent = `Km ${nb(i * d.pas)} · altitude ${d.alt[i]} m · ${d.v[i]} km/h · ${f & 256 ? 'ligne actuelle' : f & 128 ? 'rail existant' : 'voie neuve'}${f & 32 ? ' en tunnel' : f & 64 ? ' en viaduc ou remblai' : ''}${f & 4 ? ' · Natura 2000' : ''}${f & 2 ? ' · vigne' : f & 1 ? ' · forêt' : ''}`;
  };
  z.onpointerleave = () => { $('#trait').setAttribute('visibility', 'hidden'); carte.removeLayer(curseur); };
}
$('#profil-bouton').onclick = () => { const c = document.body.classList.toggle('sans-profil'); $('#profil-bouton').textContent = c ? 'Afficher le profil' : 'Masquer'; $('#profil-bouton').setAttribute('aria-expanded', !c); carte.invalidateSize(); if (!c) profil(); };
window.addEventListener('resize', () => { carte.invalidateSize(); profil(); });

// Lien direct vers un onglet et un scénario, par exemple index.html#nature-S3
const lien = location.hash.slice(1).split('-'); if (ONGLETS[lien[0]]) onglet = lien[0]; if (SC[lien[1]]) sc = lien[1]; if (lien[2] === 'gare') vueHab = 'gare'; if (lien[2] === 'courbes') vueTr = 'courbes';
carte.fitBounds(FRANCE);
afficher(true);
