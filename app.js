"use strict";
/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const urlSure = u => /^https:\/\//.test(u || "") ? u : "";
const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/æ/g, "ae").replace(/&/g, " and ").replace(/['’`.]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const nu = s => norm(String(s || "").replace(/\s*[([].*?[)\]]/g, "").replace(/\s+-\s+.*(remaster|live|version|mix|edit|mono|stereo|deluxe|acoustic).*$/i, "")) || norm(s);
const borne = (v, a, b) => Math.min(b, Math.max(a, v));
const demi = v => Math.round(v * 2) / 2;
const fr = v => String(v).replace(".", ",");
const lire = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
function avis(t) { const a = $("#avis"); a.textContent = t; a.hidden = false; clearTimeout(avis.t); avis.t = setTimeout(() => a.hidden = true, 3200); }
function ecart(a, b) { // distance d'édition, pour tolérer les fautes de frappe
  if (Math.abs(a.length - b.length) > 3) return 9;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const l = [i]; for (let j = 1; j <= b.length; j++) l[j] = Math.min(p[j] + 1, l[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); p = l; }
  return p[b.length];
}

/* ---------- Base de morceaux ---------- */
const son = (v, fx) => { const [g, b, m, t, mic] = v.split(" ").map(Number); return { g, b, m, t, mic, fx: (fx || "").split(" ").filter(Boolean) }; };
const ARTISTES = [], MORCEAUX = [];
for (const l of BASE.trim().split("\n")) {
  const p = l.split("|");
  if (l.startsWith("- ")) {
    const a = ARTISTES[ARTISTES.length - 1], titre = p[0].slice(2);
    MORCEAUX.push({ titre, a, son: son(p[1], p[3]), acc: p[2] || "", note: p[4] || "", src: (p[5] || "").trim(), n: norm(titre), nn: nu(titre) });
  } else ARTISTES.push({ nom: p[0], noms: [p[0], ...p[1].split(";")].map(norm).filter(Boolean), style: p[2], son: son(p[3], p[4]) });
}
function trouveArtiste(nom) {
  const n = norm(nom); if (!n) return null;
  const sansThe = n.replace(/^the /, "");
  return ARTISTES.find(a => a.noms.some(x => x === n || x === sansThe || x.replace(/^the /, "") === sansThe))
    || ARTISTES.find(a => a.noms.some(x => x.length > 4 && (n.startsWith(x + " ") || n.endsWith(" " + x))))
    || ARTISTES.find(a => a.noms.some(x => x.length > 5 && ecart(x, n) <= 1)) || null;
}
const memeTitre = (m, titre) => { const a = nu(titre), b = norm(titre); return m.nn === a || m.n === b || (a.length > 6 && ecart(m.nn, a) <= 1); };
function trouveMorceau(titre, artiste) {
  const a = trouveArtiste(artiste);
  if (a) { const m = MORCEAUX.find(m => m.a === a && memeTitre(m, titre)); if (m) return m; }
  return null;
}
function chercheBase(q) {
  const mots = norm(q).split(" ").filter(Boolean); if (!mots.length) return [];
  const res = [];
  for (const m of MORCEAUX) {
    const cible = (m.n + " " + m.a.noms.join(" ")).split(" "); let s = 0, ok = true;
    for (const w of mots) {
      if (cible.some(c => c === w)) s += 3; else if (cible.some(c => c.startsWith(w))) s += 2;
      else if (w.length > 3 && cible.some(c => ecart(c, w) <= (w.length > 6 ? 2 : 1))) s += 1; else { ok = false; break; }
    }
    if (ok) { if (m.n.startsWith(mots[0])) s += 1; if (m.n === mots.join(" ")) s += 6; res.push([s, m]); }
  }
  return res.sort((x, y) => y[0] - x[0]).slice(0, 12).map(x => x[1]);
}

/* ---------- Catalogues en ligne : Apple d'abord, Deezer en secours ---------- */
function jsonp(url, delai = 5000) {
  return new Promise((ok, ko) => {
    const n = "potard_" + Math.random().toString(36).slice(2), s = document.createElement("script");
    const fin = () => { clearTimeout(t); s.remove(); window[n] = () => {}; };
    const t = setTimeout(() => { fin(); ko(new Error("délai")); }, delai);
    window[n] = d => { fin(); ok(d); };
    s.onerror = () => { fin(); ko(new Error("réseau")); };
    s.src = url + (url.includes("?") ? "&" : "?") + "callback=" + n;
    document.head.appendChild(s);
  });
}
const deApple = r => ({ titre: r.trackName, artiste: r.artistName, img: urlSure(r.artworkUrl100), genre: r.primaryGenreName || "", extrait: urlSure(r.previewUrl) });
const deDeezer = r => ({ titre: r.title, artiste: r.artist && r.artist.name, img: urlSure(r.album && r.album.cover_medium), genre: "", album: r.album && r.album.id, extrait: urlSure(r.preview) });
const memo = new Map();
async function catalogue(q) {
  const k = norm(q); if (memo.has(k)) return memo.get(k);
  let l;
  try {
    const d = await jsonp("https://itunes.apple.com/search?media=music&entity=song&country=FR&limit=12&term=" + encodeURIComponent(q), 4500);
    l = d.results.filter(r => r.trackName && r.artistName).map(deApple);
  } catch { l = null; }
  if (!l || !l.length) {
    const d = await jsonp("https://api.deezer.com/search?output=jsonp&limit=12&q=" + encodeURIComponent(q), 6000);
    if (!d || !Array.isArray(d.data)) throw new Error("catalogue");
    l = d.data.map(deDeezer);
  }
  const vus = new Set();
  l = l.filter(r => { const c = nu(r.titre) + "|" + norm(r.artiste); if (vus.has(c)) return false; vus.add(c); return true; });
  memo.set(k, l); return l;
}
async function genreDeezer(r) {
  if (r.genre || !r.album) return;
  try { const d = await jsonp("https://api.deezer.com/album/" + Number(r.album) + "?output=jsonp", 4000); r.genre = (d.genres.data[0] || {}).name || ""; } catch { /* le style restera à choisir */ }
}
async function json(url) { const r = await fetch(url); if (!r.ok) throw new Error(r.status); return r.json(); }
const nettoieTitre = t => t.replace(/[([][^)\]]*(official|officiel|video|vidéo|audio|lyric|paroles|remaster|hd|4k|live|clip|visuali)[^)\]]*[)\]]/gi, "").replace(/\s*\|.*$/, "").trim();
/* Renvoie {direct} si le morceau est certain, {q} s'il faut chercher ce texte */
async function depuisLien(texte) {
  let u; try { u = new URL(texte.match(/https?:\/\/\S+/)[0]); } catch { return null; }
  const h = u.hostname.replace(/^(www|m)\./, "");
  if (h === "music.apple.com" || h === "itunes.apple.com") {
    const id = u.searchParams.get("i") || (/\/song\//.test(u.pathname) && (u.pathname.match(/(\d{5,})\/?$/) || [])[1]);
    if (id && /^\d+$/.test(id)) {
      try { const d = await jsonp("https://itunes.apple.com/lookup?country=FR&id=" + id); if (d.results[0] && d.results[0].trackName) return { direct: deApple(d.results[0]) }; } catch { /* suite */ }
    }
    const nom = (u.pathname.match(/\/(?:song|album)\/([^/]+)\//) || [])[1];
    if (nom && !/^\d+$/.test(nom)) return { q: decodeURIComponent(nom).replace(/-/g, " ") };
  }
  if (h === "open.spotify.com") {
    const id = (u.pathname.match(/track\/([A-Za-z0-9]+)/) || [])[1];
    if (id) { const d = await json("https://open.spotify.com/oembed?url=" + encodeURIComponent("https://open.spotify.com/track/" + id)); return { q: nettoieTitre(d.title), sansArtiste: true }; }
  }
  if (/(^|\.)youtube\.com$/.test(h) || h === "youtu.be") {
    const id = h === "youtu.be" ? u.pathname.slice(1) : u.searchParams.get("v") || (u.pathname.match(/\/(?:shorts|live|embed)\/([\w-]+)/) || [])[1];
    if (id) {
      const d = await json("https://www.youtube.com/oembed?format=json&url=" + encodeURIComponent("https://www.youtube.com/watch?v=" + id));
      const t = nettoieTitre(d.title), chaine = d.author_name.replace(/\s*-\s*Topic$/, "").replace(/VEVO$/i, "").trim();
      return { q: / [-–] /.test(t) ? t.replace(/ [-–] /, " ") : t + " " + chaine };
    }
  }
  if (h === "deezer.com") {
    const id = (u.pathname.match(/track\/(\d+)/) || [])[1];
    if (id) { const d = await jsonp("https://api.deezer.com/track/" + id + "?output=jsonp"); if (d.title) return { direct: deDeezer(d) }; }
  }
  return null;
}

/* ---------- Choix du son ---------- */
function styleDuGenre(g) {
  const n = norm(g);
  const t = [["metal", /metal/], ["punk", /punk|hardcore|emo/], ["hard", /hard rock/], ["alt", /alternati|indie|indé|grunge/], ["blues", /blues/], ["reggae", /reggae|ska|dub/], ["funk", /funk|soul|disco|r and b|rnb/], ["jazz", /jazz|bossa/], ["folk", /folk|singer|songwriter|auteur|country|acousti|chanson|variete|francais/], ["classique", /rock/], ["clair", /pop|electro|dance|rap|hip hop/]];
  return (t.find(x => x[1].test(n)) || [null])[0];
}
/* Donne {son, acc, note, src, type} pour un morceau */
function propose(r, styleForce) {
  const m = !styleForce && trouveMorceau(r.titre, r.artiste);
  if (m) return { son: m.son, acc: m.acc, note: m.note, src: m.src, type: "morceau", style: m.a.style };
  const a = !styleForce && trouveArtiste(r.artiste);
  if (a) return { son: a.son, acc: "?", note: "", src: "", type: "artiste", nomArtiste: a.nom, style: a.style };
  const s = styleForce || styleDuGenre(r.genre) || "classique";
  return { son: son(STYLES[s][1], STYLES[s][2]), acc: "?", note: "", src: "", type: styleForce ? "choisi" : "style", style: s };
}

/* ---------- Matériel ---------- */
const GUITARES = {
  hss: { nom: "Strat, 2 étroits + 1 large (HSS)", pos: 5, mic: ["H", "S", "S"] },
  sss: { nom: "Strat, 3 micros étroits (SSS)", pos: 5, mic: ["S", "S", "S"] },
  tele: { nom: "Telecaster, 2 micros étroits", pos: 3, mic: ["S", "", "S"] },
  hh: { nom: "2 micros larges (Les Paul, SG…)", pos: 3, mic: ["H", "", "H"] }
};
const AMPLIS = { f15: "Fender Frontman 15G ou 20G (7 commandes)", f10: "Fender Frontman 10G (5 commandes)", autre: "Autre ampli" };
const DEFAUT = { guitare: "hss", guitareNom: "Squier Affinity Stratocaster HSS", ampli: "f15", ampliNom: "", gain: true, mid: true, tone: false, canaux: true, max: 10 };
let mat = { ...DEFAUT, ...lire("potard.materiel", {}) };
if (!GUITARES[mat.guitare] || !AMPLIS[mat.ampli]) mat = { ...DEFAUT };
const nomAmpli = () => mat.ampli === "autre" ? (mat.ampliNom || "Mon ampli") : mat.ampli === "f15" ? "Frontman 15G" : "Frontman 10G";
const cleAmpli = () => mat.ampli === "autre" ? "autre" + [mat.gain, mat.mid, mat.tone, mat.canaux, mat.max].join() : mat.ampli;

function adapte(s) {
  let { g, b, m, t, mic } = s; const G = mat.guitare;
  // Les micros étroits au chevalet manquent d'épaisseur sur les sons saturés ; les micros larges sont plus sombres.
  if ((G === "sss" || G === "tele") && mic <= 2 && g >= 5) { g += .5; m += .5; t -= 1; }
  if (G === "hh") { b -= .5; t += .5; }
  const petit = mat.ampli !== "autre", clair = s.g <= 2;
  if (petit) { // petit haut-parleur et saturation à transistors : on évite les extrêmes
    if (b > 6) b = 6 + (b - 6) * .4;
    if (g > 6) g = 6 + (g - 6) * .6;
    if (t > 8) t = 8;
  }
  const R = v => demi(borne(v, 1, 10));
  const pos = GUITARES[G].pos === 5 ? mic : mic === 1 ? 1 : mic === 5 ? 3 : 2;
  return { clair, g: R(g), b: R(b), m: R(m), t: R(t), pos };
}
/* Commandes de la façade : id, nom gravé, traduction, valeur, inactif, largeur sur 12 */
function commandes(a) {
  const v = { nv: 3, dv: 3, g: a.g, t: a.t, m: a.m, b: a.b, tone: demi(borne(5 + (a.t - a.b) / 2, 1, 10)) };
  const C = (id, nom, tr, off, l) => ({ id, nom, tr, v: v[id], off, l });
  const sw = (nom, l) => ({ id: "sw", nom, tr: a.clair ? "Son clair" : "Enfoncé : saturé", v: a.clair ? 0 : 1, inter: true, l });
  if (mat.ampli === "f15") return [C("nv", "Normal volume", "Volume clair", !a.clair, 3), C("g", "Gain", "Saturation", a.clair, 3), sw("Drive select", 3), C("dv", "Drive volume", "Volume saturé", a.clair, 3), C("t", "Treble", "Aigus", false, 4), C("m", "Middle", "Médiums", false, 4), C("b", "Bass", "Graves", false, 4)];
  if (mat.ampli === "f10") return [C("g", "Gain", "Saturation", a.clair, 4), sw("O.D.", 4), C("nv", "Volume", "Volume", false, 4), C("t", "Treble", "Aigus", false, 6), C("b", "Bass", "Graves", false, 6)];
  const l = [];
  if (mat.gain) l.push(C("g", "Gain", "Saturation", a.clair && mat.canaux, 4));
  if (mat.canaux) l.push(sw("Canal", 4));
  l.push(C("nv", "Volume", "Volume", false, 4));
  if (mat.tone) l.push(C("tone", "Tone", "Tonalité", false, 4));
  else { l.push(C("t", "Treble", "Aigus", false, 4)); if (mat.mid) l.push(C("m", "Middle", "Médiums", false, 4)); l.push(C("b", "Bass", "Graves", false, 4)); }
  return l;
}
/* Position sur la graduation de l'ampli (1 à 10, ou 1 à 12…) */
const echelle = v => { const M = mat.ampli === "autre" ? mat.max : 10; return demi(1 + (v - 1) * (M - 1) / 9); };
function dessinPotard(v) {
  let s = ""; const M = mat.ampli === "autre" ? mat.max : 10;
  for (let i = 1; i <= M; i++) { const A = (-150 + (i - 1) * 300 / (M - 1)) * Math.PI / 180, x = Math.sin(A), y = -Math.cos(A);
    s += `<text x="${(50 + 42 * x).toFixed(1)}" y="${(50 + 42 * y + 3.6).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="#d9d6cc">${i}</text>`; }
  const ang = -150 + (v - 1) * 300 / 9;
  return `<svg viewBox="0 0 100 100" aria-hidden="true">${s}<circle cx="50" cy="50" r="31" fill="#0a0b0b" stroke="#8f999c" stroke-width="1.5"/><g class="aiguille" style="transform:rotate(${ang}deg);transform-origin:50px 50px"><circle cx="50" cy="50" r="20" fill="#33393b"/><rect x="47.5" y="20" width="5" height="29" rx="1.5" fill="#fff"/></g></svg>`;
}

/* ---------- Favoris ---------- */
let favoris = lire("potard.favoris", []); if (!Array.isArray(favoris)) favoris = [];
const cle = r => nu(r.titre) + "|" + norm(r.artiste);
const favori = r => favoris.find(f => f.cle === cle(r));

/* ---------- Pages ---------- */
const vue = $("#vue"); let page = "chercher", requete = "", resultats = [], jeton = 0, etat = null, audio = null;
function aller(p, garde) {
  if (audio) { audio.pause(); audio = null; }
  page = p; $$("nav button").forEach(b => b.dataset.page === p ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  ({ chercher: pageChercher, favoris: pageFavoris, materiel: pageMateriel, reglage: pageReglage })[p]();
  if (!garde) scrollTo(0, 0);
}
$$("nav button").forEach(b => b.onclick = () => { if (b.dataset.page === "chercher" && page === "chercher") { requete = ""; resultats = []; } aller(b.dataset.page); });

const ligne = (r, i, tag) => `<li><button class="ligne" data-i="${i}">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy">` : `<span class="vide" style="flex:none"></span>`}<span><b>${esc(r.titre)}</b><small>${esc(r.artiste)}</small></span>${tag ? `<em>${tag}</em>` : ""}</button></li>`;

function pageChercher() {
  const installee = navigator.standalone || matchMedia("(display-mode: standalone)").matches;
  vue.innerHTML = `<h1>Quel morceau veux-tu jouer ?</h1>
  <form class="recherche" role="search"><label for="q" class="doux">Titre et artiste, ou lien Spotify, YouTube ou Apple Music</label>
  <input id="q" class="champ" type="search" enterkeyhint="search" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Back in Black AC/DC" style="margin-top:6px"></form>
  <p id="info" class="doux" role="status"></p><ul class="liste" id="res"></ul><div id="accueil"></div>`;
  const q = $("#q"); q.value = requete;
  $("#accueil").innerHTML = `<h2 style="margin-top:26px">Ou pars d'un artiste</h2><div class="puces">${ARTISTES.slice(0, 26).map(a => `<button class="puce" data-a="${esc(a.nom)}">${esc(a.nom)}</button>`).join("")}</div>
  <h2 style="margin-top:26px">Ou d'un style</h2><div class="puces">${Object.entries(STYLES).map(([k, s]) => `<button class="puce" data-s="${k}">${s[0]}</button>`).join("")}</div>
  ${installee ? "" : `<div class="fiche"><h3>Installe l'app sur ton iPhone</h3><p class="doux" style="margin-top:6px">Dans Safari, touche le bouton Partager, puis « Sur l'écran d'accueil ». Fais-le avant d'enregistrer tes morceaux : l'app installée a sa propre mémoire.</p></div>`}`;
  $$("[data-a]").forEach(b => b.onclick = () => { q.value = requete = b.dataset.a; lance(true); scrollTo(0, 0); });
  $$("[data-s]").forEach(b => b.onclick = () => ouvre({ titre: STYLES[b.dataset.s][0], artiste: "Réglage de départ", libre: true }, b.dataset.s));
  $("form", vue).onsubmit = e => { e.preventDefault(); q.blur(); lance(true); };
  q.oninput = () => { requete = q.value; lance(false); };
  if (requete) affiche();
}
let attente;
function affiche(info) {
  if (page !== "chercher") return;
  $("#accueil").hidden = !!requete.trim();
  $("#res").innerHTML = resultats.map((r, i) => ligne(r, i, trouveMorceau(r.titre, r.artiste) ? "Dans la base" : "")).join("");
  if (info !== undefined) $("#info").textContent = info;
  $$("#res [data-i]").forEach(b => b.onclick = () => ouvre(resultats[b.dataset.i]));
}
function lance(vite) {
  clearTimeout(attente); const n = ++jeton, txt = requete.trim();
  const lien = /https?:\/\//.test(txt);
  resultats = lien ? [] : chercheBase(txt).map(m => ({ titre: m.titre, artiste: m.a.nom }));
  affiche(!txt ? "" : txt.length < 3 ? "" : lien ? "Lecture du lien…" : "Recherche en ligne…");
  if (txt.length < 3) return;
  attente = setTimeout(() => enLigne(txt, n, lien), vite || lien ? 0 : 700);
}
async function enLigne(txt, n, lien) {
  let q = txt, choix = false;
  try {
    if (lien) {
      let d = null; try { d = await depuisLien(txt); } catch { /* message plus bas */ }
      if (n !== jeton) return;
      if (!d) return affiche("Ce lien n'est pas lisible. Ouvre-le et recopie le titre et l'artiste ici.");
      if (d.direct) return ouvre(d.direct);
      q = d.q; choix = true;
      resultats = chercheBase(q).map(m => ({ titre: m.titre, artiste: m.a.nom }));
    }
    const l = await catalogue(q); if (n !== jeton) return;
    const connus = resultats.map(cle);
    for (const r of l) {
      const m = trouveMorceau(r.titre, r.artiste), k = m ? cle({ titre: m.titre, artiste: m.a.nom }) : cle(r), i = connus.indexOf(k);
      if (i >= 0) { if (!resultats[i].img) Object.assign(resultats[i], { img: r.img, extrait: r.extrait, genre: r.genre }); }
      else { resultats.push(r); connus.push(k); }
    }
    affiche(!resultats.length ? "Aucun morceau trouvé. Vérifie l'orthographe, ou efface et pars d'un style." : choix ? "Choisis le bon morceau et le bon artiste :" : "");
  } catch {
    if (n === jeton) affiche(resultats.length ? "Hors connexion : seuls les morceaux de la base sont proposés." : "Pas de réponse des catalogues. Vérifie ta connexion, ou efface et pars d'un style.");
  }
}

async function ouvre(r, style) {
  const n = ++jeton;
  if (!r.genre && r.album && !trouveArtiste(r.artiste)) { await genreDeezer(r); if (n !== jeton) return; }
  const f = !r.libre && favori(r);
  etat = { r, style: f ? f.style : style, mod: f ? { ...(f.mods[cleAmpli()] || {}) } : {}, pos: f && f.guitare === mat.guitare ? f.pos : null, sel: null, change: false };
  aller("reglage");
}

function pageReglage() {
  const { r } = etat, p = propose(r, etat.style), a = adapte(p.son);
  if (etat.mod.sw !== undefined) a.clair = !etat.mod.sw;
  const cs = commandes(a).map(c => ({ ...c, v: !c.inter && etat.mod[c.id] !== undefined ? etat.mod[c.id] : c.v }));
  const perso = Object.keys(etat.mod).length > 0 || etat.pos !== null, f = favori(r), G = GUITARES[mat.guitare], pos = etat.pos ?? a.pos;
  const S = SOURCES[p.src];
  const orig = p.type === "morceau" ? (S ? `Valeurs publiées par <a href="${S[1]}" target="_blank" rel="noopener" style="color:inherit">${S[0]}</a> : gain ${fr(p.son.g)}, graves ${fr(p.son.b)}, médiums ${fr(p.son.m)}, aigus ${fr(p.son.t)}. Elles sont adaptées ici à ton matériel.` : "Estimation préparée pour ce morceau, à affiner à l'oreille.")
    : p.type === "artiste" ? `Son habituel de ${esc(p.nomArtiste)}. Ce morceau n'est pas dans la base : affine à l'oreille.`
    : p.type === "choisi" ? `Réglage de départ pour le style « ${STYLES[p.style][0]} ».`
    : `Artiste absent de la base : estimation d'après le style « ${STYLES[p.style][0]} ». Change de style si besoin.`;
  const capo = /^c(\d)$/.exec(p.acc), acc = capo ? ["Standard, capodastre case " + capo[1], ACCORDAGES[""][1]] : ACCORDAGES[p.acc];
  const nomsPos = G.pos === 5 ? ["Chevalet", "Chevalet et milieu", "Milieu", "Milieu et manche", "Manche"] : ["Chevalet", "Les deux micros", "Manche"];
  const actifs = G.pos === 5 ? [[1], [1, 2], [2], [2, 3], [3]][pos - 1] : [[1], [1, 3], [3]][pos - 1];
  const sel = cs.find(c => c.id === etat.sel);
  const recherche = "https://www.google.com/search?q=" + encodeURIComponent(`${r.titre} ${r.artiste} amp settings guitar tone`);
  vue.innerHTML = `<button class="btn lien" id="retour" style="min-height:44px">Retour</button>
  <div class="entete">${r.img ? `<img src="${esc(r.img)}" alt="">` : ""}<div style="min-width:0"><h1>${esc(r.titre)}</h1><p class="doux">${esc(r.artiste)}</p></div></div>
  <p class="origine doux ${p.type === "morceau" || p.type === "choisi" ? "" : "approx"}">${perso ? "<b>Avec tes corrections.</b> " : ""}${orig}</p>
  ${p.type === "style" || p.type === "choisi" ? `<div class="puces" aria-label="Style">${Object.entries(STYLES).map(([k, s]) => `<button class="puce" data-s="${k}" aria-pressed="${k === p.style}">${s[0]}</button>`).join("")}</div>` : ""}
  <section class="ampli" aria-label="Réglages de l'ampli"><h2>${esc(nomAmpli())}</h2><div class="facade">${cs.map(c => c.inter
    ? `<button class="pot inter" data-sw style="grid-column:span ${c.l}" aria-label="${c.nom} : ${c.tr}"><span class="nom">${c.nom}</span><span class="bascule ${c.v ? "on" : ""}"><i></i></span><span class="fr">${c.tr}</span></button>`
    : `<button class="pot ${c.off ? "off" : ""} ${c.id === etat.sel ? "choisi" : ""}" data-c="${c.id}" style="grid-column:span ${c.l}" ${c.off ? "disabled" : ""} aria-label="${c.tr} : ${c.off ? "sans effet" : fr(echelle(c.v))}"><span class="nom">${c.nom}</span>${dessinPotard(c.v)}<span class="val">${c.off ? "–" : fr(echelle(c.v))}</span><span class="fr">${c.off ? "Sans effet ici" : c.tr}</span></button>`).join("")}</div>
  ${sel && !sel.off ? `<div class="reglette"><label for="curseur">${sel.tr} : <b id="cv">${fr(echelle(sel.v))}</b></label><div><button id="moins" aria-label="Baisser">−</button><input id="curseur" type="range" min="1" max="10" step="0.5" value="${sel.v}"><button id="haut" aria-label="Monter">+</button></div></div>` : ""}
  <p class="aide">Touche un bouton pour le corriger. Le volume est un point de départ : règle-le selon la pièce.</p></section>
  ${p.note ? `<div class="fiche"><h3>Pour ce morceau</h3><p style="margin-top:6px">${esc(p.note)}</p></div>` : ""}
  <section class="fiche"><h2>Sur la guitare</h2><p style="margin-top:6px">Sélecteur sur <b>${nomsPos[pos - 1].toLowerCase()}</b>. Volume et tonalité à fond pour commencer.</p>
  ${dessinMicros(G, actifs)}
  <div class="selecteur" role="group" aria-label="Position du sélecteur">${nomsPos.map((n, i) => `<button data-p="${i + 1}" aria-pressed="${i + 1 === pos}" aria-label="${n}">${i + 1}</button>`).join("")}</div>
  <div class="bouts doux"><span>Côté chevalet</span><span>Côté manche</span></div>
  <div class="accord"><h3>Accordage</h3><b style="margin-top:4px">${acc[0]}</b><p class="doux">${acc[1]}</p></div></section>
  <div class="rang"><button class="btn plein" id="garder">${f ? (etat.change ? "Enregistrer mes corrections" : "Retirer de mes morceaux") : "Enregistrer dans mes morceaux"}</button>
  ${perso ? `<button class="btn" id="origine">Revenir au réglage proposé</button>` : ""}
  ${r.extrait ? `<button class="btn" id="extrait">Écouter un extrait</button>` : ""}</div>
  ${p.son.fx.length ? `<section class="plus"><h2>En plus</h2><p class="doux" style="margin-top:4px">Pas obligatoire, mais c'est toujours mieux avec.</p><dl>${p.son.fx.map(x => `<dt>${EFFETS[x][0]}</dt><dd>${EFFETS[x][1]}</dd>`).join("")}</dl></section>` : ""}
  ${r.libre ? "" : `<div class="rang"><a class="btn lien" href="${esc(recherche)}" target="_blank" rel="noopener">Chercher d'autres réglages sur internet</a></div>`}`;
  const redessine = () => { const y = scrollY; pageReglage(); scrollTo(0, y); };
  $("#retour").onclick = () => aller("chercher");
  $$("[data-s]", vue).forEach(b => b.onclick = () => { etat.style = b.dataset.s; etat.mod = {}; etat.pos = null; etat.change = true; redessine(); });
  $$("[data-c]", vue).forEach(b => b.onclick = () => { etat.sel = etat.sel === b.dataset.c ? null : b.dataset.c; redessine(); });
  $("[data-sw]", vue) && ($("[data-sw]", vue).onclick = () => { etat.mod.sw = a.clair ? 1 : 0; etat.change = true; etat.sel = null; redessine(); });
  $$("[data-p]", vue).forEach(b => b.onclick = () => { etat.pos = +b.dataset.p; etat.change = true; redessine(); });
  if ($("#curseur")) {
    const c = $("#curseur"), pose = v => { etat.mod[sel.id] = borne(v, 1, 10); etat.change = true; };
    c.oninput = () => { pose(+c.value); $("#cv").textContent = fr(echelle(+c.value)); const b = $(`[data-c="${sel.id}"]`); $(".val", b).textContent = fr(echelle(+c.value)); $(".aiguille", b).style.transform = `rotate(${-150 + (c.value - 1) * 300 / 9}deg)`; };
    c.onchange = redessine;
    $("#moins").onclick = () => { pose(sel.v - .5); redessine(); }; $("#haut").onclick = () => { pose(sel.v + .5); redessine(); };
  }
  $("#garder").onclick = () => {
    const ancien = favori(r);
    if (ancien && !etat.change) { favoris = favoris.filter(x => x !== ancien); ecrire("potard.favoris", favoris); avis("Retiré de tes morceaux."); }
    else {
      const mods = { ...(ancien ? ancien.mods : {}) }; delete mods[cleAmpli()]; if (Object.keys(etat.mod).length) mods[cleAmpli()] = etat.mod;
      favoris = [{ cle: cle(r), r: { titre: r.titre, artiste: r.artiste, img: r.img, genre: r.genre, libre: r.libre }, style: etat.style, mods, pos: etat.pos, guitare: mat.guitare }, ...favoris.filter(x => x !== ancien)];
      avis(ecrire("potard.favoris", favoris) ? "Enregistré dans tes morceaux." : "Enregistrement impossible : quitte la navigation privée.");
    }
    etat.change = false; redessine();
  };
  if ($("#origine")) $("#origine").onclick = () => { etat.mod = {}; etat.pos = null; etat.change = true; redessine(); };
  if ($("#extrait")) {
    const b = $("#extrait"), maj = () => b.textContent = audio && !audio.paused ? "Arrêter l'extrait" : "Écouter un extrait"; maj();
    b.onclick = () => {
      if (audio && !audio.paused) { audio.pause(); return maj(); }
      if (!audio) { audio = new Audio(r.extrait); audio.onended = () => { const x = $("#extrait"); if (x) x.textContent = "Écouter un extrait"; }; }
      audio.play().then(maj, () => avis("Extrait indisponible."));
    };
  }
}
function dessinMicros(G, actifs) {
  const x = [22, 78, 134]; let s = "";
  G.mic.forEach((t, i) => { if (!t) return; const on = actifs.includes(i + 1), w = t === "H" ? 30 : 13;
    s += `<rect x="${x[i] - w / 2 + 6}" y="8" width="${w}" height="52" rx="${t === "H" ? 4 : 6}" fill="${on ? "var(--menthe)" : "none"}" stroke="${on ? "var(--menthe)" : "var(--doux)"}" stroke-width="1.5"/>`; });
  for (let i = 0; i < 6; i++) s += `<line x1="0" x2="240" y1="${14 + i * 8}" y2="${14 + i * 8}" stroke="var(--doux)" stroke-width="${(1.5 - i * .2).toFixed(1)}" opacity=".7"/>`;
  return `<svg class="micros" viewBox="0 0 240 68" aria-hidden="true"><rect x="170" y="10" width="70" height="48" fill="var(--menthe2)"/><path d="M185 10v48M203 10v48M222 10v48" stroke="var(--doux)" stroke-width="1.5"/>${s}</svg>`;
}

function pageFavoris() {
  vue.innerHTML = `<h1>Mes morceaux</h1>${favoris.length ? `<ul class="liste">${favoris.map((f, i) => ligne(f.r, i, f.mods[cleAmpli()] || f.pos ? "Corrigé" : "")).join("")}</ul>`
    : `<div class="fiche"><p>Aucun morceau enregistré. Cherche un morceau, puis touche « Enregistrer dans mes morceaux » : tu le retrouveras ici, même sans connexion.</p><div class="rang"><button class="btn plein" id="va">Chercher un morceau</button></div></div>`}
  <div class="fiche"><h3>Sauvegarde</h3><p class="doux" style="margin-top:6px">Tes morceaux restent sur cet iPhone. Copie la sauvegarde dans Notes pour les transférer ou les retrouver.</p>
  <textarea id="sauve" class="champ" rows="3" style="margin-top:10px" aria-label="Texte de sauvegarde" placeholder="Colle ici une sauvegarde pour la restaurer"></textarea>
  <div class="rang"><button class="btn" id="copier">Copier ma sauvegarde</button><button class="btn" id="restaurer">Restaurer</button></div></div>`;
  if ($("#va")) $("#va").onclick = () => aller("chercher");
  $$("[data-i]", vue).forEach(b => b.onclick = () => ouvre(favoris[b.dataset.i].r));
  $("#copier").onclick = async () => { const t = JSON.stringify({ potard: 1, favoris, materiel: mat }); $("#sauve").value = t; try { await navigator.clipboard.writeText(t); avis("Sauvegarde copiée."); } catch { $("#sauve").select(); avis("Copie le texte sélectionné."); } };
  $("#restaurer").onclick = () => {
    try {
      const d = JSON.parse($("#sauve").value); if (d.potard !== 1 || !Array.isArray(d.favoris)) throw 0;
      const l = d.favoris.filter(f => f && typeof f.cle === "string" && f.r && typeof f.r.titre === "string" && f.mods && (!f.style || STYLES[f.style]))
        .map(f => ({ cle: f.cle, r: { titre: f.r.titre, artiste: String(f.r.artiste || ""), img: urlSure(f.r.img), genre: String(f.r.genre || ""), libre: !!f.r.libre }, style: f.style, guitare: f.guitare, pos: [1, 2, 3, 4, 5].includes(f.pos) ? f.pos : null,
          mods: Object.fromEntries(Object.entries(f.mods).map(([k, m]) => [k, Object.fromEntries(Object.entries(m || {}).filter(([, v]) => typeof v === "number").map(([c, v]) => [c, c === "sw" ? (v ? 1 : 0) : borne(v, 1, 10)]))])) }));
      const c = new Set(l.map(f => f.cle)); favoris = [...l, ...favoris.filter(f => !c.has(f.cle))]; ecrire("potard.favoris", favoris);
      pageFavoris(); avis(l.length + (l.length > 1 ? " morceaux restaurés." : " morceau restauré."));
    } catch { avis("Ce texte n'est pas une sauvegarde de Potard."); }
  };
}

function pageMateriel() {
  const opt = (o, v) => Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === v ? "selected" : ""}>${n.nom || n}</option>`).join("");
  const coche = (id, t) => `<label class="coche"><input type="checkbox" data-o="${id}" ${mat[id] ? "checked" : ""}>${t}</label>`;
  vue.innerHTML = `<h1>Mon matériel</h1><p class="doux" style="margin-top:6px">Tous les réglages s'adaptent à ce que tu indiques ici. C'est enregistré automatiquement.</p>
  <section class="fiche"><h2>Guitare</h2><label class="item">Modèle<input class="champ" data-o="guitareNom" maxlength="60" value="${esc(mat.guitareNom)}"></label>
  <label class="item">Type de micros<select class="champ" data-o="guitare">${opt(GUITARES, mat.guitare)}</select></label></section>
  <section class="fiche"><h2>Ampli</h2><label class="item">Modèle<select class="champ" data-o="ampli">${opt(AMPLIS, mat.ampli)}</select></label>
  ${mat.ampli === "autre" ? `<label class="item">Nom de l'ampli<input class="champ" data-o="ampliNom" maxlength="40" value="${esc(mat.ampliNom)}" placeholder="Marque et modèle"></label>
  <p style="margin-top:16px;font-weight:600">Ce qu'il y a sur la façade</p>${coche("gain", "Un bouton Gain")}${coche("canaux", "Un interrupteur son clair / saturé")}${coche("tone", "Un seul bouton Tone à la place des aigus et des graves")}${mat.tone ? "" : coche("mid", "Un bouton Médiums (Middle ou Mid)")}
  <label class="item">Graduation maximale<select class="champ" data-o="max">${[10, 11, 12].map(n => `<option ${n === mat.max ? "selected" : ""}>${n}</option>`).join("")}</select></label>` : ""}</section>`;
  $$("[data-o]", vue).forEach(e => e.onchange = () => {
    const k = e.dataset.o; mat[k] = e.type === "checkbox" ? e.checked : k === "max" ? +e.value : e.value;
    avis(ecrire("potard.materiel", mat) ? "Matériel enregistré." : "Enregistrement impossible : quitte la navigation privée.");
    if (e.tagName === "SELECT" || k === "tone") { const y = scrollY; pageMateriel(); scrollTo(0, y); }
  });
}
aller("chercher");
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
