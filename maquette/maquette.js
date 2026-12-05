// Set : maquette. Icônes (Lucide, ISC), dessins des écrans et platines jouables (Web Audio).
const I = {
  route: '<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>',
  book: '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  disc: '<circle cx="12" cy="12" r="10"/><path d="M6 12c0-1.7.7-3.2 1.8-4.2"/><circle cx="12" cy="12" r="2"/><path d="M18 12c0 1.7-.7 3.2-1.8 4.2"/>',
  wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  notebook: '<path d="M2 6h4"/><path d="M2 10h4"/><path d="M2 14h4"/><path d="M2 18h4"/><rect width="16" height="20" x="4" y="2" rx="2"/><path d="M16 2v20"/>',
  reglages: '<path d="M20 7h-9"/><path d="M14 17H5"/><circle cx="17" cy="17" r="3"/><circle cx="7" cy="7" r="3"/>',
  demi: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor" stroke="none"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
  pause: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>', 'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  circle: '<circle cx="12" cy="12" r="10"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  minus: '<path d="M5 12h14"/>',
  headphones: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
  rotate: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  eye: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
  list: '<path d="M10 12h11"/><path d="M10 18h11"/><path d="M10 6h11"/><path d="M4 10h2"/><path d="M4 6h1v4"/><path d="M6 18H4c0-1 2-2 2-3s-1-1.5-2-1"/>',
  keyboard: '<path d="M10 8h.01"/><path d="M12 12h.01"/><path d="M14 8h.01"/><path d="M16 12h.01"/><path d="M18 8h.01"/><path d="M6 8h.01"/><path d="M7 16h10"/><path d="M8 12h.01"/><rect width="20" height="16" x="2" y="4" rx="2"/>',
  link: '<path d="M9 17H7A5 5 0 0 1 7 7h2"/><path d="M15 7h2a5 5 0 1 1 0 10h-2"/><line x1="8" x2="16" y1="12" y2="12"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
};
const icone = (nom, cls = '') => `<svg class="i ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[nom] ?? ''}</svg>`;
function poserIcones(racine = document) {
  racine.querySelectorAll('i[data-i]').forEach((el) => {
    el.outerHTML = `<svg class="${['i', ...el.classList].join(' ')}" viewBox="0 0 24 24" aria-hidden="true" style="${el.getAttribute('style') ?? ''}">${I[el.dataset.i] ?? ''}</svg>`;
  });
}
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const fr = (n, d = 2) => n.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const NS = 'http://www.w3.org/2000/svg';

/* ---------- Thème de la galerie ---------- */
document.getElementById('set-theme').addEventListener('click', (e) => {
  const html = document.documentElement;
  const sombre = html.dataset.theme === 'dark';
  html.dataset.theme = sombre ? 'light' : 'dark';
  e.currentTarget.innerHTML = sombre ? `${icone('moon')}Voir en sombre` : `${icone('sun')}Voir en clair`;
});

/* ---------- Schéma du phrasé (leçon) ---------- */
(() => {
  const g = document.querySelector('.schema');
  const w = 20.5, x0 = 22;
  let h = '';
  const voie = (y, lettre, debut, n, couleur) => {
    h += `<rect x="0" y="${y + 2}" width="16" height="16" rx="4" fill="${couleur}"/><text x="8" y="${y + 10.5}" text-anchor="middle" dominant-baseline="central" style="font:600 10px var(--font-sans);fill:var(--background)">${lettre}</text>`;
    for (let i = 0; i < n; i++) {
      const m = debut + i, ph = i % 8 === 0;
      h += `<rect x="${x0 + m * w}" y="${y}" width="${w - 2}" height="20" rx="3" style="fill:${ph ? 'var(--primary-soft)' : 'var(--muted)'};stroke:${ph ? 'var(--primary)' : 'none'}"/>`;
    }
  };
  voie(4, 'A', 0, 16, 'var(--platine-a)');
  voie(36, 'B', 8, 8, 'var(--platine-b)');
  h += `<text x="${x0 + 4}" y="74" style="font:500 10px var(--font-sans);fill:var(--muted-foreground)">Phrase 1 de A</text>`;
  h += `<text x="${x0 + 8 * w + 4}" y="74" style="font:500 10px var(--font-sans);fill:var(--muted-foreground)">Phrase 2 de A = phrase 1 de B</text>`;
  h += `<line x1="${x0 + 8 * w - 1}" x2="${x0 + 8 * w - 1}" y1="0" y2="62" style="stroke:var(--primary);stroke-width:2"/>`;
  h += `<text x="${x0}" y="88" style="font:400 9.5px var(--font-sans);fill:var(--muted-foreground)">Une case = une mesure ; cerclée = début de phrase.</text>`;
  g.innerHTML = h;
})();

/* ---------- Petits graphiques ---------- */
function barres(svg, valeurs, { max, seuils = [], hauteur = 90, etiquettes = [] }) {
  const n = valeurs.length, larg = 320, pas = larg / n, bas = hauteur - 16;
  let h = '';
  for (const [v, nom] of seuils) {
    const y = bas - (v / max) * (bas - 6);
    h += `<line x1="0" x2="${larg}" y1="${y}" y2="${y}" style="stroke:var(--border);stroke-dasharray:3 3"/><text x="${larg}" y="${y - 3}" text-anchor="end" style="font:500 9px var(--font-sans);fill:var(--muted-foreground)">${nom}</text>`;
  }
  valeurs.forEach((v, i) => {
    const hh = Math.max(2, (v / max) * (bas - 6));
    const dernier = i === n - 1;
    h += `<rect x="${i * pas + pas * 0.22}" y="${bas - hh}" width="${pas * 0.56}" height="${hh}" rx="3" style="fill:${dernier ? 'var(--primary)' : 'color-mix(in oklab, var(--foreground) 22%, var(--card))'}"/>`;
    h += `<text x="${i * pas + pas / 2}" y="${hauteur - 3}" text-anchor="middle" style="font:500 9px var(--font-sans);fill:var(--muted-foreground)">${etiquettes[i] ?? v}</text>`;
  });
  svg.innerHTML = h;
}
barres(document.querySelector('.essais'), [41, 33, 29, 22, 24, 15, 11, 8], { max: 45, hauteur: 110, seuils: [[10, 'calé'], [25, 'presque']] });
barres(document.querySelector('.semaines'), [20, 35, 0, 45, 60, 50, 85, 74], { max: 90, etiquettes: ['S−7', 'S−6', 'S−5', 'S−4', 'S−3', 'S−2', 'S−1', 'Cette'] });

/* Courbe du set */
(() => {
  const svg = document.querySelector('.courbe');
  const tempo = [122, 123, 124, 125, 126], energie = [4, 5, 5, 6, 9];
  const x = (i) => 14 + i * 82;
  const yT = (v) => 60 - ((v - 121) / 6) * 50, yE = (v) => 60 - (v / 10) * 50;
  const ligne = (vals, f) => vals.map((v, i) => `${x(i)},${f(v)}`).join(' ');
  svg.innerHTML = `<polyline points="${ligne(tempo, yT)}" fill="none" style="stroke:var(--primary);stroke-width:2"/>`
    + `<polyline points="${ligne(energie, yE)}" fill="none" style="stroke:var(--platine-b);stroke-width:2;stroke-dasharray:4 3"/>`
    + tempo.map((v, i) => `<circle cx="${x(i)}" cy="${yT(v)}" r="3" style="fill:var(--primary)"/>`).join('')
    + `<text x="0" y="69" style="font:500 9.5px var(--font-sans);fill:var(--muted-foreground)">— tempo (122 à 126)   - - énergie (4 à 9)</text>`;
})();

/* Grille d’auto-évaluation */
(() => {
  const el = document.querySelector('.criteres');
  const c = [['Calage', 4], ['Phrasé', 3], ['Niveaux', 3], ['Basses et égaliseur', 2], ['Sélection et harmonie', 3], ['Énergie et déroulé', 3]];
  el.innerHTML = c.map(([nom, n]) => `<span>${nom}</span><span style="display:grid;grid-template-columns:repeat(4,1fr);gap:3px">${[1, 2, 3, 4].map((k) => `<span style="height:6px;border-radius:3px;background:${k <= n ? (n <= 2 ? 'var(--warning)' : 'var(--primary)') : 'var(--muted)'}"></span>`).join('')}</span><span class="chiffres attenue">${n} sur 4</span>`).join('');
})();

/* ---------- Roue harmonique ---------- */
(() => {
  const svg = document.querySelector('.roue');
  const classique = { A: ['', 'la♭m', 'mi♭m', 'si♭m', 'fam', 'dom', 'solm', 'rém', 'lam', 'mim', 'sim', 'fa♯m', 'ré♭m'], B: ['', 'si', 'fa♯', 'ré♭', 'la♭', 'mi♭', 'si♭', 'fa', 'do', 'sol', 'ré', 'la', 'mi'] };
  const choisie = '8A', compatibles = ['7A', '9A', '8B'];
  const arc = (r1, r2, a1, a2) => {
    const p = (r, a) => [Math.cos(a) * r, Math.sin(a) * r].map((v) => v.toFixed(2)).join(' ');
    return `M${p(r2, a1)} A${r2} ${r2} 0 0 1 ${p(r2, a2)} L${p(r1, a2)} A${r1} ${r1} 0 0 0 ${p(r1, a1)} Z`;
  };
  let h = '';
  for (let n = 1; n <= 12; n++) {
    const centre = (n * 30 - 90) * Math.PI / 180, a1 = centre - Math.PI / 12, a2 = centre + Math.PI / 12;
    for (const [lettre, r1, r2] of [['B', 70, 106], ['A', 36, 70]]) {
      const id = n + lettre;
      const cl = id === choisie ? 'case case--choisie' : compatibles.includes(id) ? 'case case--compatible' : 'case';
      const rm = (r1 + r2) / 2;
      h += `<path class="${cl}" d="${arc(r1, r2, a1, a2)}"/><text x="${(Math.cos(centre) * rm).toFixed(1)}" y="${(Math.sin(centre) * rm - 4).toFixed(1)}">${id}</text>`;
      h += `<text x="${(Math.cos(centre) * rm).toFixed(1)}" y="${(Math.sin(centre) * rm + 7).toFixed(1)}" style="font-weight:400;font-size:7.5px;${id === choisie ? 'fill:var(--primary-foreground)' : 'fill:var(--muted-foreground)'}">${classique[lettre][n]}</text>`;
    }
  }
  h += '<circle r="34" style="fill:var(--card)"/><text y="-5" style="font-size:9px;fill:var(--muted-foreground);font-weight:500">intérieur</text><text y="7" style="font-size:9px;fill:var(--muted-foreground);font-weight:500">mineur (A)</text>';
  svg.innerHTML = h;
})();

/* ---------- Moteur des platines (maquette) ---------- */
const PISTES = {
  a: { nom: '05 · House · 124 · 8A', bpm: 124, cle: '8A', basse: 55, accord: [220, 261.63, 329.63], motifBasse: [2, 6, 10, 14], couleur: '--platine-a' },
  b: { nom: '11 · Tech house · 126,5 · 9A', bpm: 126.5, cle: '9A', basse: 82.41, accord: [329.63, 392, 493.88], motifBasse: [0, 3, 6, 8, 11, 14], couleur: '--platine-b' },
};
const etat = {};
for (const p of ['a', 'b']) etat[p] = { pitch: 0, nudge: 0, keylock: false, lecture: false, ancreT: 0, ancreP: 0, pas: 0, cue: 0, hot: [0, null, null, null], boucle: null, gain: 0, eq: [0, 0, 0], filtre: 0, fader: 1, ecoute: false };
let ctx = null, master, bruit, xfade = 0.5;
const noeuds = {};

const tempo = (p) => PISTES[p].bpm * (1 + etat[p].pitch / 100) * (1 + etat[p].nudge / 100);
const maintenant = () => (ctx ? ctx.currentTime : 0);
function position(p, t = maintenant()) {
  const d = etat[p];
  let pos = d.lecture ? d.ancreP + Math.max(0, t - d.ancreT) * tempo(p) / 60 : d.ancreP;
  if (d.boucle && pos >= d.boucle[1]) pos = d.boucle[0] + ((pos - d.boucle[0]) % (d.boucle[1] - d.boucle[0]));
  return pos;
}
function reancrer(p) { const t = maintenant(); etat[p].ancreP = position(p, t); etat[p].ancreT = t; etat[p].pas = Math.ceil(etat[p].ancreP * 4 - 1e-6); }

function initAudio() {
  if (ctx) return;
  ctx = new AudioContext();
  const lim = ctx.createDynamicsCompressor();
  Object.assign(lim, {});
  lim.threshold.value = -2; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12;
  master = ctx.createGain(); master.gain.value = 0.7;
  master.connect(lim).connect(ctx.destination);
  bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const ch = bruit.getChannelData(0);
  for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1;
  for (const p of ['a', 'b']) {
    const n = {};
    n.entree = ctx.createGain();
    n.bas = ctx.createBiquadFilter(); n.bas.type = 'lowshelf'; n.bas.frequency.value = 220;
    n.mid = ctx.createBiquadFilter(); n.mid.type = 'peaking'; n.mid.frequency.value = 1200; n.mid.Q.value = 0.6;
    n.haut = ctx.createBiquadFilter(); n.haut.type = 'highshelf'; n.haut.frequency.value = 4500;
    n.filtre = ctx.createBiquadFilter(); n.filtre.type = 'allpass';
    n.vu = ctx.createAnalyser(); n.vu.fftSize = 1024;
    n.fader = ctx.createGain(); n.xf = ctx.createGain();
    n.entree.connect(n.bas).connect(n.mid).connect(n.haut).connect(n.filtre);
    n.filtre.connect(n.vu); n.filtre.connect(n.fader).connect(n.xf).connect(master);
    noeuds[p] = n;
    appliquerMixage(p);
  }
  appliquerCrossfader();
  setInterval(ordonnanceur, 25);
}
const dB = (v) => Math.pow(10, v / 20);
function appliquerMixage(p) {
  if (!ctx) return;
  const d = etat[p], n = noeuds[p];
  n.entree.gain.value = dB(d.gain);
  const eqdb = (v) => (v <= -26 ? -40 : v);
  n.bas.gain.value = eqdb(d.eq[2]); n.mid.gain.value = eqdb(d.eq[1]); n.haut.gain.value = eqdb(d.eq[0]);
  if (Math.abs(d.filtre) < 0.04) { n.filtre.type = 'allpass'; }
  else if (d.filtre < 0) { n.filtre.type = 'lowpass'; n.filtre.frequency.value = 20000 * Math.pow(0.012, -d.filtre); n.filtre.Q.value = 1; }
  else { n.filtre.type = 'highpass'; n.filtre.frequency.value = 20 * Math.pow(250, d.filtre); n.filtre.Q.value = 1; }
  n.fader.gain.value = d.fader * d.fader;
}
function appliquerCrossfader() {
  if (!ctx) return;
  noeuds.a.xf.gain.value = Math.cos(xfade * Math.PI / 2);
  noeuds.b.xf.gain.value = Math.sin(xfade * Math.PI / 2);
}

function env(g, t, debut, duree) { g.gain.setValueAtTime(debut, t); g.gain.exponentialRampToValueAtTime(0.0008, t + duree); }
function jouerBruit(p, t, { type, freq, q = 0.8, vol, duree }) {
  const s = ctx.createBufferSource(); s.buffer = bruit; s.playbackRate.value = taux(p);
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain(); env(g, t, vol, duree);
  s.connect(f).connect(g).connect(noeuds[p].entree); s.start(t, Math.random() * 0.5); s.stop(t + duree + 0.05);
}
function jouerOsc(p, t, { type, freq, vol, duree, coupure, glisse }) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq * taux(p), t);
  if (glisse) o.frequency.exponentialRampToValueAtTime(glisse * taux(p), t + 0.11);
  const g = ctx.createGain(); env(g, t, vol, duree);
  let sortie = o;
  if (coupure) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = coupure; f.Q.value = 4; o.connect(f); sortie = f; }
  sortie.connect(g).connect(noeuds[p].entree); o.start(t); o.stop(t + duree + 0.05);
}
const taux = (p) => (etat[p].keylock ? 1 : (1 + etat[p].pitch / 100) * (1 + etat[p].nudge / 100));
function jouerPas(p, s, t) {
  const k = ((s % 16) + 16) % 16, mesure = Math.floor(s / 16), piste = PISTES[p];
  if (k % 4 === 0) jouerOsc(p, t, { type: 'sine', freq: 150, glisse: 46, vol: 0.95, duree: 0.42 });
  if (k === 4 || k === 12) jouerBruit(p, t, { type: 'bandpass', freq: 1500, vol: 0.5, duree: 0.16 });
  if (k % 4 === 2) jouerBruit(p, t, { type: 'highpass', freq: 7500, vol: 0.22, duree: p === 'a' ? 0.2 : 0.06 });
  if (p === 'b' && k % 2 === 1) jouerBruit(p, t, { type: 'highpass', freq: 9000, vol: 0.08, duree: 0.03 });
  if (piste.motifBasse.includes(k)) jouerOsc(p, t, { type: 'sawtooth', freq: piste.basse * (p === 'b' && k === 11 ? 1.5 : 1), vol: 0.32, duree: 0.17, coupure: 380 });
  if (p === 'a' && (k === 3 || k === 10) && mesure % 2 === 1) piste.accord.forEach((f) => jouerOsc(p, t, { type: 'sawtooth', freq: f, vol: 0.05, duree: 0.24, coupure: 1600 }));
  if (p === 'b' && k % 4 === 3 && mesure % 4 >= 2) jouerOsc(p, t, { type: 'square', freq: piste.accord[(k >> 2) % 3] * 2, vol: 0.035, duree: 0.12, coupure: 2600 });
  if (s % 128 === 0) jouerBruit(p, t, { type: 'highpass', freq: 4500, vol: 0.28, duree: 1.6 });
}
function ordonnanceur() {
  const t0 = ctx.currentTime;
  for (const p of ['a', 'b']) {
    const d = etat[p];
    if (!d.lecture) continue;
    for (let garde = 0; garde < 64; garde++) {
      let pasBeat = d.pas / 4;
      if (d.boucle && pasBeat >= d.boucle[1]) { d.ancreP -= d.boucle[1] - d.boucle[0]; d.pas -= (d.boucle[1] - d.boucle[0]) * 4; pasBeat = d.pas / 4; }
      const t = d.ancreT + (pasBeat - d.ancreP) * 60 / tempo(p);
      if (t > t0 + 0.12) break;
      if (t >= t0 - 0.02) jouerPas(p, d.pas, Math.max(t, t0));
      d.pas++;
    }
  }
}

/* ---------- Interface des platines de bureau ---------- */
const SECTIONS = [['Intro', 0, 128], ['Groove', 128, 256], ['Break', 256, 320], ['Drop', 320, 512], ['Outro', 512, 640]];
function rotatif(nom, { min, max, val = 0, neutre = 0, texte, onChange }) {
  const el = document.createElement('div');
  el.className = 'voie';
  el.innerHTML = `<div class="rotatif" tabindex="0" role="slider" aria-label="${nom}" aria-valuemin="${min}" aria-valuemax="${max}"></div><span class="voie__nom">${nom.replace(/ [AB]$/, '')}</span>`;
  const r = el.firstChild;
  let v = val;
  const maj = () => {
    r.style.setProperty('--r', `${v <= neutre ? -135 * (neutre - v) / (neutre - min || 1) : 135 * (v - neutre) / (max - neutre || 1)}deg`);
    r.setAttribute('aria-valuenow', String(v)); r.setAttribute('aria-valuetext', texte(v));
    r.classList.toggle('rotatif--coupe', v <= min + 1e-6 && min < 0);
    onChange(v);
  };
  const regler = (nv) => { v = Math.min(max, Math.max(min, nv)); maj(); };
  let y0 = null, v0 = 0;
  r.addEventListener('pointerdown', (e) => { y0 = e.clientY; v0 = v; r.setPointerCapture(e.pointerId); });
  r.addEventListener('pointermove', (e) => { if (y0 !== null) regler(v0 + ((y0 - e.clientY) / 120) * (max - min)); });
  r.addEventListener('pointerup', () => { y0 = null; });
  r.addEventListener('dblclick', () => regler(neutre));
  r.addEventListener('keydown', (e) => { const pas = (max - min) / 40; if (e.key === 'ArrowUp' || e.key === 'ArrowRight') { regler(v + pas); e.preventDefault(); } if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') { regler(v - pas); e.preventDefault(); } });
  maj();
  return el;
}

function construirePlatine(p) {
  const sec = document.querySelector(`.platine[data-p="${p}"]`);
  const L = p.toUpperCase(), piste = PISTES[p];
  sec.innerHTML = `
    <div class="entete-platine"><span class="lettre lettre--${p}">${L}</span><div style="flex:1;min-width:0"><p class="tres-petit attenue">${piste.nom}</p><p class="bpm" data-bpm>${fr(piste.bpm)}</p></div><div style="text-align:right"><p class="petit chiffres attenue" data-pitchtxt>0,00 %</p><p class="tres-petit attenue" data-cle>${piste.cle}</p></div></div>
    <div><p class="tres-petit attenue chiffres" data-pos>Phrase 1 · mesure 1 · temps 1</p><div class="compteur" style="margin-top:6px" data-compteur><span></span><span></span><span></span><span></span></div></div>
    <div class="survol" aria-label="Vue d’ensemble du morceau">${SECTIONS.map(([nom, deb, fin]) => `<span style="flex:${fin - deb}" class="${nom === 'Break' ? 'creux' : nom === 'Drop' ? 'fort' : ''}">${nom}</span>`).join('')}<i data-tete></i></div>
    <div class="pads">${[1, 2, 3, 4].map((k) => `<button class="pad ${k === 1 ? 'pad--pose' : ''}" data-hot="${k - 1}">${k}</button>`).join('')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px"><button class="ui-btn ui-btn--outline ui-btn--sm" data-sync>${icone('link', 'i--sm')}Sync</button><button class="ui-btn ui-btn--outline ui-btn--sm" data-keylock aria-pressed="false">${icone('lock', 'i--sm')}Key lock</button><button class="ui-btn ui-btn--outline ui-btn--sm" data-boucle aria-pressed="false">${icone('repeat', 'i--sm')}4 temps</button></div>
    <div><div class="ligne-flex entre tres-petit"><label for="pitch-${p}" class="attenue">Pitch ±8 %</label><button class="ui-btn ui-btn--ghost ui-btn--sm" data-zero style="height:24px;min-height:24px;padding:0 6px">0</button></div><input class="horizontal" id="pitch-${p}" type="range" min="-8" max="8" step="0.02" value="0"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button class="ui-btn ui-btn--outline" data-nudge="-1">${icone('minus')}Freiner</button><button class="ui-btn ui-btn--outline" data-nudge="1">${icone('plus')}Accélérer</button></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:auto"><button class="ui-btn ui-btn--secondary ui-btn--lg" data-cuebtn>Cue</button><button class="ui-btn ui-btn--lg" data-play>${icone('play')}Lecture</button></div>`;
  const d = etat[p];
  const q = (s) => sec.querySelector(s);
  const pitch = q('input[type=range]');
  const majPitch = () => { reancrer(p); d.pitch = Number(pitch.value); q('[data-pitchtxt]').textContent = `${Math.abs(d.pitch) < 0.005 ? '' : d.pitch > 0 ? '+' : '−'}${fr(Math.abs(d.pitch))} %`; };
  pitch.addEventListener('input', majPitch);
  q('[data-zero]').addEventListener('click', () => { pitch.value = '0'; majPitch(); });
  q('[data-play]').addEventListener('click', () => basculerLecture(p));
  q('[data-cuebtn]').addEventListener('click', () => { initAudio(); if (d.lecture) { d.lecture = false; } d.ancreP = d.cue; d.ancreT = maintenant(); d.pas = Math.ceil(d.cue * 4); majBoutons(p); });
  sec.querySelectorAll('[data-hot]').forEach((b) => b.addEventListener('click', () => {
    initAudio(); const k = Number(b.dataset.hot);
    if (d.hot[k] === null) { d.hot[k] = Math.round(position(p)); b.classList.add('pad--pose'); }
    else { d.ancreP = d.hot[k]; d.ancreT = maintenant() + 0.01; d.pas = Math.ceil(d.hot[k] * 4); }
  }));
  sec.querySelectorAll('[data-nudge]').forEach((b) => {
    const dir = Number(b.dataset.nudge);
    const on = () => { initAudio(); reancrer(p); d.nudge = 4 * dir; b.classList.add('actif'); };
    const off = () => { if (!d.nudge) return; reancrer(p); d.nudge = 0; b.classList.remove('actif'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off);
  });
  q('[data-keylock]').addEventListener('click', (e) => { d.keylock = !d.keylock; e.currentTarget.setAttribute('aria-pressed', String(d.keylock)); e.currentTarget.classList.toggle('actif', d.keylock); });
  q('[data-boucle]').addEventListener('click', (e) => {
    if (d.boucle) { reancrer(p); d.boucle = null; } else { const deb = Math.floor(position(p)); d.boucle = [deb, deb + 4]; }
    e.currentTarget.classList.toggle('actif', !!d.boucle); e.currentTarget.setAttribute('aria-pressed', String(!!d.boucle));
  });
  q('[data-sync]').addEventListener('click', () => {
    initAudio();
    const autre = p === 'a' ? 'b' : 'a';
    const cible = (tempo(autre) / PISTES[p].bpm - 1) * 100;
    pitch.value = String(Math.max(-8, Math.min(8, cible))); majPitch();
    if (etat[autre].lecture && d.lecture) { const ecart = position(autre) - position(p); const frac = ((ecart % 1) + 1.5) % 1 - 0.5; d.ancreP = position(p) + frac; d.ancreT = maintenant(); d.pas = Math.ceil(d.ancreP * 4); }
  });
}
function basculerLecture(p) {
  initAudio(); ctx.resume();
  const d = etat[p];
  if (d.lecture) { reancrer(p); d.lecture = false; } else { d.ancreT = maintenant() + 0.03; d.lecture = true; d.pas = Math.ceil(d.ancreP * 4 - 1e-6); }
  majBoutons(p);
}
function majBoutons(p) {
  const b = document.querySelector(`.platine[data-p="${p}"] [data-play]`);
  b.innerHTML = etat[p].lecture ? `${icone('pause')}Pause` : `${icone('play')}Lecture`;
}

function construireMixette() {
  const m = document.getElementById('mixette');
  m.innerHTML = `<div class="ligne-flex entre"><h2 class="carte__titre">Mixette</h2><span class="tres-petit attenue">Double-clic : neutre</span></div><div class="voies"></div>
    <div style="margin-top:auto"><div class="ligne-flex entre tres-petit"><span class="lettre lettre--a" style="width:18px;height:18px;font-size:11px">A</span><label for="xfade" class="attenue">Crossfader</label><span class="lettre lettre--b" style="width:18px;height:18px;font-size:11px">B</span></div><input class="horizontal" id="xfade" type="range" min="0" max="1" step="0.01" value="0.5"></div>`;
  const voies = m.querySelector('.voies');
  for (const p of ['a', 'b']) {
    const d = etat[p], L = p.toUpperCase();
    const col = document.createElement('div');
    col.className = 'colonne';
    col.innerHTML = `<span class="lettre lettre--${p}">${L}</span>`;
    const dbTxt = (v) => (v <= -26 ? 'coupé' : `${v >= 0 ? '+' : '−'}${fr(Math.abs(v), 0)} dB`);
    col.append(rotatif(`Gain ${L}`, { min: -12, max: 12, texte: dbTxt, onChange: (v) => { d.gain = v; appliquerMixage(p); } }));
    [['Aigus', 0], ['Médiums', 1], ['Graves', 2]].forEach(([nom, i]) => col.append(rotatif(`${nom} ${L}`, { min: -26, max: 6, texte: dbTxt, onChange: (v) => { d.eq[i] = v; appliquerMixage(p); } })));
    col.append(rotatif(`Filtre ${L}`, { min: -1, max: 1, texte: (v) => (Math.abs(v) < 0.04 ? 'neutre' : v < 0 ? 'passe-bas' : 'passe-haut'), onChange: (v) => { d.filtre = v; appliquerMixage(p); } }));
    const zone = document.createElement('div');
    zone.className = 'fader-zone';
    zone.innerHTML = `<div class="vu" data-vu="${p}" role="img" aria-label="Niveau de la voie ${L}">${Array.from({ length: 14 }, () => '<span></span>').join('')}</div><input class="vertical" type="range" min="0" max="1" step="0.01" value="1" aria-label="Fader de la voie ${L}">`;
    zone.querySelector('input').addEventListener('input', (e) => { d.fader = Number(e.target.value); appliquerMixage(p); });
    col.append(zone);
    voies.append(col);
  }
  m.querySelector('#xfade').addEventListener('input', (e) => { xfade = Number(e.target.value); appliquerCrossfader(); });
}

/* ---------- Formes d’onde ---------- */
function dessinerOnde(canvas, posA, posB, aides = true, tA = 124, tB = 124) {
  const r = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(r.width * dpr)) { canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr); }
  const c = canvas.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  const W = r.width, H = r.height, mi = H / 2, pps = Math.max(110, W / 6); // axe du temps : un tempo plus rapide resserre les temps
  c.clearRect(0, 0, W, H);
  if (!aides) {
    c.fillStyle = css('--muted-foreground'); c.font = '500 13px Inter Variable, system-ui'; c.textAlign = 'center';
    c.fillText('Aides visuelles masquées : à l’oreille', W / 2, mi + 4); return;
  }
  const voie = (pos, p, y0, h, tmp) => {
    const ppb = pps * 60 / tmp;
    const coul = css(PISTES[p].couleur), fg = css('--muted-foreground');
    const deb = pos - W / 2 / ppb, fin = pos + W / 2 / ppb;
    for (let b = Math.floor(deb); b <= Math.ceil(fin); b++) {
      const x = W / 2 + (b - pos) * ppb;
      c.globalAlpha = b % 4 === 0 ? 0.55 : 0.18; c.fillStyle = fg; c.fillRect(x - (b % 4 === 0 ? 1 : 0.5), y0, b % 4 === 0 ? 2 : 1, h);
      if (b % 32 === 0) { c.globalAlpha = 1; c.fillStyle = fg; c.font = '600 10px Inter Variable, system-ui'; c.textAlign = 'left'; c.fillText(`Phrase ${Math.floor(b / 32) + 1}`, x + 4, y0 + 11); }
    }
    for (let s = Math.floor(deb * 4); s <= Math.ceil(fin * 4); s++) {
      const k = ((s % 16) + 16) % 16, x = W / 2 + (s / 4 - pos) * ppb;
      let amp = 0.12;
      if (k % 4 === 0) amp = 0.92; else if (PISTES[p].motifBasse.includes(k)) amp = 0.5; else if (k % 2 === 0) amp = 0.28;
      c.globalAlpha = 1; c.fillStyle = coul;
      const hh = amp * (h / 2 - 3);
      c.fillRect(x - ppb / 10, y0 + h / 2 - hh, ppb / 5, hh * 2);
    }
    c.globalAlpha = 1;
  };
  voie(posA, 'a', 2, mi - 4, tA);
  voie(posB, 'b', mi + 2, mi - 4, tB);
  c.fillStyle = css('--foreground'); c.fillRect(W / 2 - 1, 0, 2, H);
}

const ondeStatique = document.querySelector('canvas[data-statique]');
const posTexte = (pos) => { const b = Math.max(0, Math.floor(pos)); return `phrase ${Math.floor(b / 32) + 1} · mesure ${Math.floor(b / 4) % 8 + 1} · temps ${b % 4 + 1}`; };
function boucle() {
  const aides = document.getElementById('aides').checked;
  dessinerOnde(ondeStatique, 38.0, 38.03, true, 124, 124.4);
  dessinerOnde(document.getElementById('onde-bureau'), position('a'), position('b'), aides, tempo('a'), tempo('b'));
  for (const p of ['a', 'b']) {
    const sec = document.querySelector(`.platine[data-p="${p}"]`), pos = position(p), b = Math.max(0, Math.floor(pos));
    sec.querySelector('[data-bpm]').textContent = aides ? fr(tempo(p)) : '•••,••';
    sec.querySelector('[data-tete]').style.left = `${Math.min(100, (pos / 640) * 100)}%`;
    sec.querySelector('[data-pos]').textContent = posTexte(pos).replace(/^p/, 'P');
    sec.querySelectorAll('[data-compteur] span').forEach((s, i) => { s.className = etat[p].lecture && i === b % 4 ? (i === 0 ? 'on un' : 'on') : ''; });
    document.getElementById(`info-${p}`).textContent = `${p.toUpperCase()} · ${posTexte(pos)}`;
    const ch = sec.querySelector('[data-cle]');
    const demi = etat[p].keylock ? 0 : Math.round(12 * Math.log2(1 + etat[p].pitch / 100));
    ch.textContent = demi ? `${PISTES[p].cle} → ${((parseInt(PISTES[p].cle, 10) - 1 + 7 * demi + 120) % 12) + 1}A` : PISTES[p].cle;
    // VU-mètres
    if (ctx) {
      const tab = new Float32Array(noeuds[p].vu.fftSize); noeuds[p].vu.getFloatTimeDomainData(tab);
      let crete = 0; for (const v of tab) crete = Math.max(crete, Math.abs(v));
      const niv = crete * dB(0) * etat[p].fader;
      const db = 20 * Math.log10(niv + 1e-6), seg = Math.round(((db + 30) / 33) * 14);
      document.querySelectorAll(`[data-vu="${p}"] span`).forEach((s, i) => { s.className = i < seg ? (i >= 13 ? 'r' : i >= 10 ? 'o' : 'v') : ''; });
    }
  }
  const dec = document.getElementById('decalage');
  if (etat.a.lecture && etat.b.lecture) {
    const ecartT = (tempo('b') / tempo('a') - 1) * 100;
    const ecart = position('b') - position('a'); const frac = ((ecart % 1) + 1.5) % 1 - 0.5; const ms = frac * 60000 / tempo('a');
    const cale = Math.abs(ecartT) < 0.05 && Math.abs(ms) < 10;
    const signe = Math.abs(ecartT) < 0.005 ? '' : ecartT > 0 ? '+' : '−';
    dec.textContent = aides ? `${cale ? 'Calé · ' : ''}Tempo ${signe}${fr(Math.abs(ecartT))} % · ${Math.abs(ms) < 0.5 ? 'décalage 0' : `B ${ms >= 0 ? 'en avance' : 'en retard'} de ${fr(Math.abs(ms), 0)}`} ms` : 'Écoutez : un seul kick, ou un galop ?';
    dec.style.color = aides && cale ? 'var(--success)' : '';
  } else dec.textContent = 'Lancez les deux platines (W et S)';
  requestAnimationFrame(boucle);
}

/* Clavier : mêmes touches que Serato DJ et le préréglage « Performance 2 » de rekordbox */
const TOUCHES = { w: ['a', 'play'], s: ['b', 'play'], i: ['a', 'cue'], k: ['b', 'cue'], t: ['a', -1], y: ['a', 1], g: ['b', -1], h: ['b', 1], e: ['a', 'p-'], r: ['a', 'p+'], d: ['b', 'p-'], f: ['b', 'p+'] };
addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea') && e.target.type !== 'range') return;
  const t = TOUCHES[e.key.toLowerCase()];
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    if (e.target.matches('input[type=range], .rotatif')) return;
    const x = document.getElementById('xfade'); x.value = String(Number(x.value) + (e.key === 'ArrowLeft' ? -0.05 : 0.05)); x.dispatchEvent(new Event('input')); e.preventDefault(); return;
  }
  if (!t || e.repeat) return;
  const [p, a] = t, sec = document.querySelector(`.platine[data-p="${p}"]`);
  if (a === 'play') basculerLecture(p);
  else if (a === 'cue') sec.querySelector('[data-cuebtn]').click();
  else if (a === 'p-' || a === 'p+') { const r = sec.querySelector('input[type=range]'); r.value = String(Number(r.value) + (a === 'p+' ? 0.02 : -0.02)); r.dispatchEvent(new Event('input')); }
  else { initAudio(); reancrer(p); etat[p].nudge = 4 * a; }
});
addEventListener('keyup', (e) => { const t = TOUCHES[e.key.toLowerCase()]; if (t && typeof t[1] === 'number' && ctx) { reancrer(t[0]); etat[t[0]].nudge = 0; } });

construirePlatine('a'); construirePlatine('b'); construireMixette();
poserIcones();
requestAnimationFrame(boucle);
