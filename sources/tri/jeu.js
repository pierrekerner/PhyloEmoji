/* ══ PHYLOEMOJI, LE JEU D'ORIGINE ══
   ARBRE est la seule source de données. Une ligne par élément, le retrait donne l'emboîtement.
   Groupe : nom|nom scientifique|âge (Ma)|description|page Wikipédia        (~ devant un regroupement sans nom)
   Espèce : *nom|nom scientifique|emoji|genre (x = mode Expert)|description|page Wikipédia|fichier de silhouette */
const ARBRE = `%%ARBRE%%`;
const $ = i => document.getElementById(i);
/* Crédits : taxon dessiné (vide si c'est l'espèce) | auteur | licence | identifiant PhyloPic, dans l'ordre des espèces sans emoji */
const CREDITS = `%%CREDITS%%`;
const organisms = [], orgByLatin = {}, chemins = {}, noeuds = {}, PLACES = '%%PLACES%%'.split(' ');
const racine = (() => {
    const pile = [];
    for (const l of ARBRE.split('\n')) {
        const d = l.search(/\S/), c = l.slice(d).split('|'), haut = pile.slice(0, d);
        if (c[0][0] === '*') {
            const [n, latin, emoji, g, desc, wiki] = c, name = n.slice(1);
            const o = { name, latin, emoji, gender: g[0], expertOnly: g[1] === 'x', desc, wiki: wiki || name, sil: emoji ? 0 : PLACES.shift().split(',').map(Number), clades: haut.map(x => x.nom) };
            organisms.push(orgByLatin[latin] = o); chemins[latin] = haut; haut[d - 1].kids.push(o);
        } else {
            const un = c[0][0] === '~', nom = un ? c[0].slice(1) : c[0];
            const n = noeuds[nom] = { nom, latin: c[1] || '', age: +c[2] || 0, desc: c[3] || '', wiki: un ? '-' : c[4] || nom, un, kids: [] };
            if (d) pile[d - 1].kids.push(n);
            pile[d] = n; pile.length = d + 1;
        }
    }
    return pile[0];
})();

/* ── Outils ── */
const auHasard = a => a[Math.floor(Math.random() * a.length)], melange = a => a.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
const commun = (...l) => { const p = l.map(o => chemins[o.latin]); let i = 0; while (p[0][i] && p.every(q => q[i] === p[0][i])) i++; return i - 1; };   // rang du dernier ancêtre commun
/* Rappel du modèle, dès que la correction passe par le groupe des archées (de l'ancêtre des trois à celui de la paire) */
const DEUX = "Modèle à deux domaines\u00a0: le vivant se partage entre eubactéries et archées, et les eucaryotes descendent d'archées.", rappel = (a, b, c) => chemins[a.latin].slice(commun(a, b, c), commun(a, b) + 1).some(n => n.nom === 'Archées') ? `<p class="deux">🧬 ${DEUX}</p>` : '';
const groupeDe = (...l) => chemins[l[0].latin][commun(...l)];
const ma = a => a.toLocaleString('fr') + '\u00a0Ma', s = n => n > 1 ? 's' : '';
const lien = (t, texte = 'Wikipédia') => t === '-' ? '' : ` <a class="wk" href="https://${t.startsWith('en:') ? 'en' : 'fr'}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/^en:/, '').replace(/ /g, '_'))}" target="_blank" rel="noopener">${texte}</a>`;
const avecArticle = o => { let n = o.name.replace('† ', ''); n = n[0].toLowerCase() + n.slice(1); return (/^([aàâeéèêiîoôuœ]|h(?!amster|aricot|ér|ibou|omard|être|oublon))/.test(n) && !n.startsWith('ouistiti') ? "l'" : o.gender === 'f' ? 'la ' : 'le ') + n; };
const majuscule = t => t[0].toUpperCase() + t.slice(1);
// silhouette absente du serveur : autre format, puis symbole du groupe
const SECOURS = [['Mammifères', '🐾'], ['Oiseaux', '🪶'], ['Euarthropodes', '🪲'], ['Vertébrés', '🐟'], ['Chlorobiontes', '🌱'], ['Eumycètes', '🍄'], ['Métazoaires', '🪱']];
const REPLI = l => (SECOURS.find(x => orgByLatin[l].clades.includes(x[0])) || [, '🔬'])[1];
const image = (o, t) => o.emoji || vignette(o.sil, '', o.latin, t);

/* ── LA PARTIE ── */
const NIVEAUX = ['easy', 'medium', 'hard'], NOM_NIVEAU = { easy: '🌱 Facile', medium: '🎯 Moyen', hard: '🔬 Expert' };
const NOM_MODE = { plants: '🌿 Plantes', animals: '🦁 Animaux', all: '🌍 Tout le vivant' };
const FORMULES = {
    rapide:      { nom: 'Partie rapide', n: 10 },
    progression: { nom: 'Progression', n: 25 },      // +1 niveau après 3 bonnes réponses d'affilée, -1 après 2 erreurs d'affilée
    survie:      { nom: 'Survie', n: Infinity },     // jusqu'à la troisième erreur
    erreurs:     { nom: 'Mes erreurs', n: 0 }
};
const DUREE = 20;                                    // secondes par question
const TUTO = !!window.PAUSE;                         // le tutoriel montre toujours le chronomètre, arrêté
let gameMode = 'all', selectedGameMode = null, difficulty = 'medium', formule = 'rapide', choix = null;
let score = 0, total = 0, maxQuestions = 10, streak = 0, vies = 3, elan = 0, niveauMax = 0, nouveauRecord = false;
let questionHistory = [], currentQuestion = null, fileErreurs = [], speciaux = [], availableOrganisms = [], parGroupe = new Map();
let choisi = null, verrou = false, chrono = null, reste = 0;

/* Mémoire gardée sur l'appareil : espèces et paires déjà vues, erreurs à revoir, records de survie */
const memoire = Object.assign({ especes: {}, paires: [], erreurs: [], records: {} }, (() => { try { return JSON.parse(localStorage.getItem('phyloemoji-origine')); } catch (e) {} })());
const retenir = () => { try { localStorage.setItem('phyloemoji-origine', JSON.stringify(memoire)); } catch (e) {} };
const cle = l => l.map(o => o.latin || o).sort().join('|');
memoire.erreurs = memoire.erreurs.filter(e => { const [a, b, c] = e.map(x => orgByLatin[x]); return a && b && c && commun(a, b) > commun(a, c); });   // l'arbre a pu changer depuis

const montre = id => { for (const v of ['modeSelection', 'questionCountSelection', 'gameContent']) $(v).hidden = v !== id; };
function returnToMenu() { stopTimer(); selectedGameMode = currentQuestion = null; questionHistory = []; fermerCarte(); montre('modeSelection'); const n = memoire.erreurs.length; $('revoirErreurs').hidden = !n; $('revoirErreurs').textContent = `📌 Revoir mes erreurs (${n})`;
    const p = !TUTO && memoire.partie, d = !TUTO && memoire.dernier, m = p && (p.f === 'erreurs' ? p.fe.length : FORMULES[p.f].n);
    $('rePartie').hidden = !p; if (p) $('rePartie').textContent = `Reprendre (question ${p.total + 1}${m < Infinity ? ' sur ' + m : ''})`;
    $('reDernier').hidden = !d; if (d) $('reDernier').textContent = `Rejouer : ${NOM_MODE[d.mode]}, ${NOM_NIVEAU[d.niveau]}, ${FORMULES[d.f].nom.toLowerCase()}`; }
function selectGameMode(m) { selectedGameMode = m; montre('questionCountSelection'); $('difficultyStep').hidden = false; $('countStep').hidden = true; }
function selectDifficulty(d) { difficulty = d; $('difficultyStep').hidden = true; $('countStep').hidden = false; montrerChrono(); }
const choisirFormule = f => { choix = { f, mode: selectedGameMode, niveau: difficulty }; memoire.dernier = choix; lancerPartie(f); };
/* Partie en cours, gardée sur l'appareil : on la reprend après un rechargement ou après « Quitter » */
const trioLatin = q => [...q.correctPair, q.distantOrg].map(o => o.latin);
function sauverPartie() {
    if (TUTO) return;
    memoire.partie = !total || partieFinie() ? null : { t: Date.now(), f: formule, m: gameMode, d: difficulty, score, total, streak, vies, elan, niveauMax, fe: fileErreurs, sp: speciaux, h: questionHistory.slice(0, total).map(q => [trioLatin(q), +!!q.juste, +!!q.tard, +!!q.revue]), q: verrou ? 0 : [trioLatin(currentQuestion), +!!currentQuestion.revue] };
    retenir();
}
let aReprendre = null;
function reprendre() {
    const p = memoire.partie; if (!p) return;
    const lire = ([l, r]) => { const o = l.map(x => orgByLatin[x]); return o.every(Boolean) && commun(o[0], o[1]) > commun(o[0], o[2]) ? monter(o, !!r) : null; };
    formule = p.f; gameMode = selectedGameMode = p.m; difficulty = p.d; choix = FORMULES[p.f].n || p.f === 'survie' ? { f: p.f, mode: p.m, niveau: p.d } : choix;
    questionHistory = p.h.map(([l, j, t, r]) => { const q = lire([l, r]); return q && Object.assign(q, { juste: !!j, tard: !!t }); });
    fileErreurs = (p.fe || []).filter(e => e.every(x => orgByLatin[x])); aReprendre = p.q && lire(p.q);
    if (questionHistory.includes(null) || fileErreurs.length !== (p.fe || []).length) { memoire.partie = null; retenir(); return returnToMenu(); }      // l'arbre a changé depuis
    ({ score, total, streak, vies, elan, niveauMax } = p); speciaux = p.sp || []; maxQuestions = formule === 'erreurs' ? fileErreurs.length : FORMULES[formule].n; nouveauRecord = false;
    preparerEspeces(); ouvrirPartie();
}
const rejouerDernier = () => { choix = memoire.dernier; rejouer(); };
const rejouer = () => { selectedGameMode = choix?.mode; difficulty = choix?.niveau; choix ? lancerPartie(choix.f) : returnToMenu(); };

function preparerEspeces() {
    const regne = { plants: 'Chlorobiontes', animals: 'Métazoaires' }[gameMode];
    availableOrganisms = organisms.filter(o => (difficulty === 'hard' || !o.expertOnly) && (!regne || o.clades.includes(regne)));
    parGroupe = new Map();
    for (const o of availableOrganisms) for (const n of chemins[o.latin]) parGroupe.has(n) ? parGroupe.get(n).push(o) : parGroupe.set(n, [o]);
}
function lancerPartie(f, reprise) {
    formule = f; gameMode = selectedGameMode = reprise ? 'all' : selectedGameMode;
    if (reprise) difficulty = 'hard';
    fileErreurs = reprise || []; maxQuestions = reprise ? reprise.length : FORMULES[f].n;
    score = total = streak = elan = 0; vies = 3; niveauMax = NIVEAUX.indexOf(difficulty); nouveauRecord = false; questionHistory = [];
    preparerEspeces();
    // « Tout le vivant » : une question sur les grands embranchements par tranche de dix
    speciaux = gameMode === 'all' && !reprise ? Array.from({ length: 30 }, (_, d) => d * 10 + Math.floor(Math.random() * 10)) : [];
    ouvrirPartie();
}
function ouvrirPartie() {
    $('consigne').innerHTML = "Parmi ces trois organismes, quels sont les <strong>deux qui partagent l'ancêtre commun le plus récent</strong> ?";
    document.querySelector('.progress-wrap').style.visibility = maxQuestions === Infinity ? 'hidden' : '';
    montre('gameContent'); majEtat(); displayQuestion();
}
function majEtat() {
    $('currentMode').textContent = formule === 'erreurs' ? '📌 Mes erreurs' : `${NOM_MODE[gameMode]} · ${FORMULES[formule].nom}`;
    const b = $('etatBadge'), survie = formule === 'survie';
    b.hidden = formule === 'erreurs'; b.textContent = survie ? '❤️'.repeat(vies) + '🤍'.repeat(3 - vies) : NOM_NIVEAU[difficulty];
    if (survie) { b.setAttribute('role', 'img'); b.setAttribute('aria-label', `${vies} vie${s(vies)} restante${s(vies)}`); } else { b.removeAttribute('role'); b.removeAttribute('aria-label'); }
    $('points').textContent = `⭐ ${score} / ${total}`; $('streakBadge').hidden = streak < 2; $('streakBadge').textContent = `🔥 ${streak}`;
}
const cleRecord = () => gameMode + '/' + difficulty + (sansChrono() ? '/sans' : '');      // un record par réglage du chronomètre
const partieFinie = () => total >= maxQuestions || formule === 'survie' && vies <= 0;

/* Après chaque réponse : vies, niveau, erreurs à revoir */
function apresReponse(juste) {
    const q = currentQuestion, k = cle(q.organisms), deja = memoire.erreurs.findIndex(e => cle(e) === k);
    let note = '';
    if (juste && deja >= 0) { memoire.erreurs.splice(deja, 1); note = '📌 Erreur corrigée : cette question quitte ta liste à revoir.'; }
    if (!juste && deja < 0) { memoire.erreurs.push([...q.correctPair, q.distantOrg].map(o => o.latin)); if (memoire.erreurs.length > 60) memoire.erreurs.shift(); }
    if (formule === 'survie') {
        const r = cleRecord();
        if (!juste) { vies--; note = vies ? `💔 Il te reste ${vies} vie${s(vies)}.` : "💔 C'était ta dernière vie."; }
        if (score > (memoire.records[r] || 0)) { memoire.records[r] = score; nouveauRecord = true; }
    }
    if (formule === 'progression') {
        elan = juste ? Math.max(1, elan + 1) : Math.min(-1, elan - 1);
        const i = NIVEAUX.indexOf(difficulty), j = elan >= 3 ? Math.min(2, i + 1) : elan <= -2 ? Math.max(0, i - 1) : i;
        if (j !== i) { difficulty = NIVEAUX[j]; elan = 0; niveauMax = Math.max(niveauMax, j); preparerEspeces(); note = j > i ? `⬆️ Trois bonnes réponses d'affilée : tu passes au niveau ${NOM_NIVEAU[difficulty]}.` : `⬇️ On consolide au niveau ${NOM_NIVEAU[difficulty]}.`; }
    }
    retenir(); majEtat();
    if (note) $('infos').insertAdjacentHTML('afterbegin', `<p class="note-partie">${note}</p>`);
}

/* ── TIRAGE ──
   On part d'une espèce peu vue, on choisit un de ses groupes (la paire), puis un groupe plus large (les trois) :
   la réponse se lit directement dans l'arbre. p, t = âges du groupe de la paire et du groupe des trois. */
const REGLES = {
    easy:   (p, t) => p <= 600 && t / p >= 1.35,
    medium: (p, t) => p <= 600 && t / p >= 1.25 && t / p < 3,
    hard:   (p, t) => p >= 5 && t / p >= 1.1 && (p <= 300 ? t / p < 1.7 : t / p < 1.25 && Math.random() < .25)     // surtout des lignées voisines, parfois des séparations très anciennes
};
const L = t => t.split(',').map(n => noeuds[n]);
// Groupes reconnaissables d'un coup d'œil : en Expert, l'intrus ne peut jamais être le seul à ne pas en faire partie ; en Moyen, c'est permis de temps en temps
const EVIDENTS = L('Mammifères,Euthériens,Marsupiaux,Oiseaux,Lissamphibiens,Serpents,Chéloniens,Actinoptérygiens,Insectes,Arachnides,Céphalopodes,Échinodermes,Eumycètes,Eubactéries,Mousses');
const REGNES = L('Métazoaires,Chlorobiontes');
const DOMAINES = {
    animals: ['Mammifères', 'Oiseaux', 'Lépidosaures,Chéloniens,Crocodiliens,Ptérosaures,Ornithischiens,Sauropodomorphes,Lissamphibiens', 'Actinoptérygiens,Chondrichthyens,Cyclostomes,Dipneustes', 'Euarthropodes', 'Mollusques,Annélides,Échinodermes,Cnidaires,Porifères,Plathelminthes,Nématodes'].map(L),
    plants: ['Monocotylédones', 'Rosidées', 'Astéridées,Caryophyllales', 'Gymnospermes,Magnoliidées,Nymphéales,Fougères,Mousses,Hépatiques,Chlorophytes,Prêles,Lycophytes'].map(L),
    autres: ['Eumycètes', 'Eubactéries,Archées', 'Amœbozoaires,Alvéolés,Straménopiles,Discobes,Rhizariens,Algues rouges'].map(L)
};
const GRANDS = ['Eubactéries,Eumycètes,Métazoaires', 'Eubactéries,Eumycètes,Chlorobiontes', 'Chlorobiontes,Eumycètes,Métazoaires', 'Porifères,Cnidaires,Bilatériens', 'Deutérostomiens,Spiraliens,Ecdysozoaires'].map(L);
const vues = o => memoire.especes[o.latin] || 0;
const peuVue = l => { let m, v = 1e9; for (let i = 0; i < Math.min(6, l.length * 2); i++) { const o = auHasard(l), x = vues(o) + Math.random(); if (x < v) { m = o; v = x; } } return m; };
// « Ours brun » et « Ours polaire » : la réponse serait dans le nom
const mots = o => o.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z]+/).filter(m => m.length > 3);
const nomVendu = (a, b, c) => { const y = mots(b), z = mots(c); return mots(a).some(m => y.includes(m) && !z.includes(m)); };

const monter = ([a, b, c], revue) => {
    const q = { organisms: melange([a, b, c]), correctPair: [a, b], distantOrg: c, P: groupeDe(a, b), T: groupeDe(a, b, c), revue };
    q.closeTime = q.P.age; q.distantTime = q.T.age; return q;
};
function poser([a, b, c], revue) {
    const q = monter([a, b, c], revue); questionHistory.push(q);
    for (const o of q.organisms) memoire.especes[o.latin] = vues(o) + 1;
    memoire.paires.push(cle([a, b])); if (memoire.paires.length > 400) memoire.paires.shift();
    retenir(); return q;
}
function grandEmbranchement() {
    const l = auHasard(GRANDS).map(n => parGroupe.get(n));
    if (!l.every(Boolean)) return;
    const [c, a, b] = l.map(peuVue); return [a, b, c];
}
function tirer(regle, essais, strict, fenetre = 400) {
    const utilisees = {}; for (const q of questionHistory) for (const o of q.organisms) utilisees[o.latin] = (utilisees[o.latin] || 0) + 1;
    const recentes = new Set(memoire.paires.slice(-fenetre)), posees = new Set(questionHistory.map(q => cle(q.correctPair))), plafond = 1 + Math.floor(total / 25);
    const moyenne = availableOrganisms.reduce((n, o) => n + vues(o), 0) / availableOrganisms.length;
    const lasse = o => strict && vues(o) > moyenne * 1.6 + 1;      // l'éponge, seule de son groupe, reviendrait sans cesse
    const libre = o => !strict || (utilisees[o.latin] || 0) < plafond;
    for (let k = 0; k < essais; k++) {
        const x = Math.random(), regne = gameMode !== 'all' ? gameMode : x < .42 ? 'plants' : x < .88 ? 'animals' : 'autres';
        const zone = auHasard(DOMAINES[regne]).flatMap(n => parGroupe.get(n) || []); if (!zone.length) continue;
        const a = peuVue(zone); if (!libre(a)) continue;
        const ch = chemins[a.latin], bas = difficulty === 'hard' ? 1 : Math.max(1, ...REGNES.map(r => ch.indexOf(r))), poss = [];
        for (let p = ch.length - 1; p > bas; p--) for (let t = p - 1; t >= bas; t--) if (ch[p].age && ch[t].age && regle(ch[p].age, ch[t].age)) poss.push([p, t]);
        if (!poss.length) continue;
        const p = auHasard([...new Set(poss.map(x => x[0]))]), t = auHasard(poss.filter(x => x[0] === p).slice(0, 4))[1];
        const hors = i => (parGroupe.get(ch[i]) || []).filter(o => libre(o) && (ch[i + 1] ? chemins[o.latin][i + 1] !== ch[i + 1] : o !== a));
        const B = hors(p), C = hors(t); if (!B.length || !C.length) continue;
        const b = peuVue(B), c = peuVue(C), k2 = cle([a, b]);
        if (lasse(b) || lasse(c) || nomVendu(a, b, c) || posees.has(k2) || strict && recentes.has(k2)) continue;
        if (difficulty !== 'easy' && (difficulty === 'hard' || Math.random() < .3) && EVIDENTS.some(g => ch.includes(g) && chemins[b.latin].includes(g) && !chemins[c.latin].includes(g))) continue;
        if (difficulty === 'hard' && strict) {       // pas deux fois les mêmes groupes (paire, trois) en trente questions
            const g = ch[p].nom + '/' + ch[t].nom, l = memoire.groupes ||= [];
            if (l.includes(g)) continue; l.push(g); if (l.length > 30) l.shift();
        }
        return [a, b, c];
    }
}
function generateQuestion() {
    if (formule === 'erreurs') return poser(fileErreurs[total].map(l => orgByLatin[l]), true);
    // une question ratée revient de temps en temps, jamais juste après l'erreur
    if (total >= 3 && Math.random() < .15) {
        const recents = questionHistory.slice(-6).map(q => cle(q.organisms));
        const l = memoire.erreurs.filter(e => !recents.includes(cle(e))).map(e => e.map(x => orgByLatin[x])).filter(e => e.every(o => availableOrganisms.includes(o)));
        if (l.length) return poser(auHasard(l), true);
    }
    const R = REGLES[difficulty];
    return poser(speciaux.includes(total) && grandEmbranchement() || tirer(R, 500, true) || tirer(R, 500, true, 50) || tirer((p, t) => t / p >= 1.15 && (difficulty !== 'hard' || p >= 5), 500, true) || tirer(R, 400, false) || tirer((p, t) => t / p >= 1.1, 5000, false));
}
function rejouerErreurs(liste) { const l = liste || memoire.erreurs; if (l.length) lancerPartie('erreurs', melange(l).slice(0, 20)); }
const erreursPartie = () => { const k = new Set(questionHistory.filter(q => !q.juste).map(q => cle(q.organisms))); return memoire.erreurs.filter(e => k.has(cle(e))); };

/* ── QUESTION ET CORRECTION ── */
const barre = () => { $('timerBar').style.width = 100 * reste / DUREE + '%'; $('timerBar').classList.toggle('presse', reste <= 5); };
function stopTimer() { clearInterval(chrono); chrono = null; $('timerBar').classList.remove('presse'); }
const sansChrono = () => !TUTO && memoire.sansChrono === true;
function reglerChrono(sans) { memoire.sansChrono = sans; retenir(); montrerChrono(); }
function montrerChrono() { const s = sansChrono(); $('avecChrono').checked = !s; $('sansChrono').checked = s; $('timerBarWrap').hidden = s; document.querySelector('.progress-wrap').hidden = !s; }
function startTimer() { stopTimer(); montrerChrono(); if (sansChrono()) return; reste = DUREE; barre(); chrono = setInterval(() => { if (window.PAUSE) return; reste--; barre(); if (reste <= 0) corriger(); }, 1000); }
const indice = t => $('selectionHint').textContent = t;

function displayQuestion() {
    if (partieFinie()) return showFinalResults();
    const q = currentQuestion = aReprendre || generateQuestion(), n = total + 1;
    if (aReprendre) questionHistory.push(q); aReprendre = null; choisi = null; verrou = false; sauverPartie();
    $('organisms').innerHTML = q.organisms.map((o, i) => `<button class="organism-box" id="orgBox_${i}" onclick="selectOrganism(${i})" style="animation-delay:${i * .1}s"><span class="organism">${image(o, 104)}</span><b>${o.name}</b><i>${o.latin}</i></button>`).join('');
    indice('👆 Choisis un premier organisme');
    $('feedback').className = 'feedback'; $('nextBtn').className = 'next-btn'; $('feedbackTree').hidden = $('infos').hidden = true;
    $('numero').textContent = `Question ${n}${maxQuestions === Infinity ? '' : ' / ' + maxQuestions}`;
    $('revueBadge').hidden = !q.revue || formule === 'erreurs'; $('progressFill').style.width = 100 * (n - 1) / maxQuestions + '%';
    $('loupe').hidden = q.organisms.every(o => o.emoji) || !window.LOUPE;
    const haut = document.querySelector('.game-mode-indicator').getBoundingClientRect().top;
    if (haut < 0) scrollBy(0, haut - 20);
    startTimer();
}
function selectOrganism(i) {
    if (verrou) return;
    const b = $('orgBox_' + i);
    if (choisi === i) { choisi = null; b.classList.remove('selected'); return indice('👆 Choisis un premier organisme'); }
    if (choisi === null) { choisi = i; b.classList.add('selected'); return indice('👆 Choisis maintenant un deuxième organisme'); }
    corriger([choisi, i]);
}
const BRAVO = ['✅ Excellente réponse !', "🎉 Bravo, c'est exact !", '⭐ Parfait ! Bien joué !', '🔬 Très bonne analyse !', "🌟 C'est ça ! Félicitations !"];
const RATE = ['❌ Pas tout à fait…', '🤔 Presque… mais non !', '💡 Raté, voici pourquoi :', "📚 L'arbre dit autre chose…", '🧬 Pas cette fois !'];
function corriger(paire) {                           // sans paire : temps écoulé
    stopTimer(); verrou = true; total++;
    const q = currentQuestion, [a, b] = q.correctPair, c = q.distantOrg, bon = o => o !== c, juste = q.juste = !!paire && paire.every(i => bon(q.organisms[i]));
    q.tard = !paire; if (juste) { score++; streak++; } else streak = 0;
    q.organisms.forEach((o, i) => { const e = $('orgBox_' + i), pris = paire?.includes(i); e.classList.remove('selected'); e.classList.add(pris ? juste ? 'confirmed-correct' : 'confirmed-incorrect' : bon(o) ? 'revealed-correct' : 'dimmed'); });
    indice('');
    const nom = o => `<strong>${o.emoji} ${avecArticle(o)}</strong>`, fait = o => `<details class="fait esp"><summary><span>${image(o, 34)}</span><div><strong>${o.name}</strong> <i>${o.latin}</i></div></summary><p>${o.desc}${lien(o.wiki)}</p></details>`;
    const f = $('feedback'); f.className = 'feedback show ' + (juste ? 'correct' : 'incorrect');
    f.innerHTML = `<p class="feedback-title">${paire ? auHasard(juste ? BRAVO : RATE) : '⏰ Temps écoulé !'}</p><p>${juste ? `${majNom(nom(a))} et ${nom(b)} sont bien les plus proches parents.` : `Les deux plus proches parents sont ${nom(a)} et ${nom(b)}.`}</p>`;
    $('infos').hidden = false; $('infos').innerHTML = `<ul class="time-info"><li>🌿 Groupe de la paire : <strong>${q.P.nom}</strong>${q.P.age ? `, ancêtre commun il y a environ ${ma(q.P.age)}` : ''}</li><li>🌍 Groupe des trois : <strong>${q.T.nom}</strong>${q.T.age ? `, ancêtre commun il y a environ ${ma(q.T.age)}` : ''}</li></ul>${rappel(a, b, c)}
${q.P.desc ? `<p><strong>${q.P.nom}</strong>${q.P.latin && q.P.latin !== q.P.nom ? ` <i>(${q.P.latin})</i>` : ''} : ${q.P.desc[0].toLowerCase() + q.P.desc.slice(1)}${lien(q.P.wiki)}</p>` : ''}${fait(a)}${fait(b)}${fait(c)}`;
    apresReponse(juste); sauverPartie(); showFeedbackTree(a, b, c);
    const esp = q.organisms.map(o => [o.name, o.latin]), un = $('infos').querySelector('.fait.esp');
    if (window.PHOTOS && innerWidth > 600) { const fin = document.createElement('span'); $('infos').append(fin); PHOTOS(fin, esp); }   // après les trois fiches : la troisième espèce n'est pas du groupe décrit plus haut
    else if (window.PHOTOS && !window.PAUSE) {       // sur téléphone : photos dans un volet, chargées quand on l'ouvre
        un.insertAdjacentHTML('beforebegin', '<details class="fait"><summary><strong>Photos des trois espèces</strong></summary><p></p></details>');
        const d = un.previousElementSibling; d.addEventListener('toggle', () => PHOTOS(d.lastChild, esp, 9, () => d.lastChild.textContent = 'Aucune photo disponible pour le moment.'), { once: true });
    }
    $('nextBtn').textContent = partieFinie() ? '🏆 Voir les résultats' : 'Question suivante ➜'; $('nextBtn').className = 'next-btn show';
}
const majNom = h => h.replace(/(<strong>\S* )(.)/u, (_, x, y) => x + y.toUpperCase());
const nextQuestion = () => displayQuestion();

/* ── RÉSULTATS ── */
/* Groupe le plus raté : au moins deux erreurs, le plus petit groupe où l'on se trompe plus d'une fois sur deux. Sinon, le groupe de la dernière erreur. */
function pointFaible() {
    const c = new Map(), nomme = l => l.filter(n => !n.un && n.age && n.nom !== 'Eucaryotes');
    for (const q of questionHistory) if (q.juste !== undefined) for (const n of nomme(chemins[q.correctPair[0].latin].slice(0, commun(...q.correctPair) + 1))) { const x = c.get(n) || [0, 0, n]; x[0] += !q.juste; x[1]++; c.set(n, x); }
    const l = [...c.values()].filter(x => x[0] > 1).sort((a, b) => (b[0] / b[1] >= .6) - (a[0] / a[1] >= .6) || a[2].age - b[2].age)[0];
    if (l) return `À travailler en priorité : <strong>${l[2].nom}</strong> (${l[0]} erreurs sur ${l[1]} questions).`;
    const g = groupesRates()[0]; return g ? `À travailler : <strong>${g}</strong>.` : '';
}
const groupesRates = () => [...new Set(questionHistory.filter(q => q.juste === false).map(q => { const l = chemins[q.correctPair[0].latin].slice(0, commun(...q.correctPair) + 1).filter(n => !n.un); return l.at(-1)?.nom; }).filter(Boolean))];
const entrainer = () => parent.postMessage({ entrainer: groupesRates().map(n => 'o:' + n) }, '*');
function showFinalResults() {
    stopTimer(); if (!TUTO) { memoire.partie = null; retenir(); } const pct = total ? Math.round(100 * score / total) : 0, r = memoire.records[cleRecord()] || 0, n = erreursPartie().length;
    const [, em, txt, coul] = [[90, '🏆', 'Expertise en phylogénie confirmée. Félicitations !', 'light-dark(#8a5a00,#ffd27a)'], [75, '🌟', 'Excellent travail !', 'light-dark(#2a7a37,#8fe0a0)'], [60, '👍', 'Bon travail, continue comme ça !', 'light-dark(#1c68ad,#9cc8ff)'], [40, '📚', 'Des bases à consolider.', 'light-dark(#a35200,#ffb38a)'], [0, '💪', "Continue à t'entraîner, tu vas progresser !", 'light-dark(#c22f2f,#ff9a8f)']].find(x => pct >= x[0]);
    const age = g => g.age ? ', ' + ma(g.age) : '';
    $('progressFill').style.width = '100%'; $('consigne').innerHTML = "<strong>Merci d'avoir joué à PhyloEmoji !</strong>"; indice('');
    $('feedback').className = 'feedback'; $('nextBtn').className = 'next-btn'; $('feedbackTree').hidden = $('infos').hidden = true;
    $('loupe').hidden = true; $('organisms').innerHTML = `<div class="fin"><div>${em}</div><h2>Session terminée !</h2><p class="pct" style="color:${coul}">${pct} %</p><p>${score} bonne${s(score)} réponse${s(score)} sur ${total}</p><p>${txt}${pct < 100 && pointFaible() ? '<br>' + pointFaible() : ''}</p>
${formule === 'survie' ? `<p class="note-partie">${nouveauRecord ? '🎉 Nouveau record' : 'Record'} en ${NOM_MODE[gameMode]}, ${NOM_NIVEAU[difficulty]}${sansChrono() ? ', sans chronomètre' : ''} : ${r} bonne${s(r)} réponse${s(r)}</p>` : formule === 'progression' ? `<p class="note-partie">Niveau le plus haut atteint : ${NOM_NIVEAU[NIVEAUX[niveauMax]]}</p>` : ''}
<div class="boutons"><button class="gros plein" onclick="rejouer()">🔄 Nouvelle partie</button>${n ? `<button class="gros" onclick="rejouerErreurs(erreursPartie())">📌 Rejouer ${n > 1 ? `mes ${n} erreurs` : 'mon erreur'}</button>` : ''}${groupesRates().length ? `<button class="gros" onclick="entrainer()">M'entraîner sur ces groupes</button>` : ''}<button class="gros" onclick="returnToMenu()">🏠 Changer d'environnement</button></div>
<div class="recap"><h3>📋 Récapitulatif</h3>${questionHistory.map((q, i) => `<div${q.juste ? ' class="ok"' : ''}><span>${q.tard ? '⏰' : q.juste ? '✅' : '❌'}</span><p><strong>${q.correctPair.map(o => image(o, 22) + ' ' + o.name).join(' + ')}</strong> <small>(${q.P.nom}${age(q.P)})</small><br>Plus éloigné : ${image(q.distantOrg, 22)} ${q.distantOrg.name} <small>(${q.T.nom}${age(q.T)})</small></p><button onclick="highlightQuestionInTree(${i})" aria-label="Voir dans l'arbre" title="Voir dans l'arbre">🌳</button></div>`).join('')}</div></div>`;
    scrollTo(0, 0);
}
/* Petit arbre de correction : les mêmes rectangles emboîtés que sur la carte */
function showFeedbackTree(a, b, c) {
    const A = chemins[a.latin], p = commun(a, b), t = commun(a, c), age = n => n.age ? ` <small>${ma(n.age)}</small>` : '';
    const via = l => { const n = l.filter(x => !x.un).map(x => x.nom); return n.length ? `<p class="via">${n.length > 3 ? `${n[0]} › … › ${n.at(-1)}` : n.join(' › ')}</p>` : ''; };
    const carte = (o, i) => `<div class="a3e">${via(chemins[o.latin].slice(i + 1))}<span class="a3i">${image(o, 40)}</span><b>${o.name}</b><i>${o.latin}</i></div>`;
    $('feedbackTree').innerHTML = `<h4>Leur place dans l'arbre du vivant</h4><div class="a3 trio"><h5><em>groupe des trois</em>${A[t].nom}${age(A[t])}</h5><div class="a3r">${carte(c, t)}<div class="a3 pair">${via(A.slice(t + 1, p))}<h5><em>groupe de la paire</em>${A[p].nom}${age(A[p])}</h5><div class="a3r">${carte(a, p)}${carte(b, p)}</div></div></div></div><button class="change-mode-btn seul" id="voirCarte">Voir dans l'arbre</button>`;
    $('voirCarte').onclick = () => montrerTrio(a, b, c); $('feedbackTree').hidden = false;
}

/* ── CARTE DE L'ARBRE ── commune avec PhyloEmoji DEOV */
const TINT = { 'Eubactéries': '#6c7890', 'Archées': '#a9743f', 'Eucaryotes': '#6a6fd8', 'Amœbozoaires': '#e07a5f', 'Rhizariens': '#b07d4f', 'Discobes': '#7d8f3a', 'Alvéolés': '#3f8fb5', 'Straménopiles': '#8c6d1f', 'Algues rouges': '#c2415a',
    'Chlorobiontes': '#4c9a3b', 'Gymnospermes': '#1f8a70', 'Magnoliidées': '#c77f1a', 'Monocotylédones': '#8fa31e', 'Rosidées': '#d1568a', 'Superastéridées': '#8a5bd6',
    'Eumycètes': '#c98a2b', 'Porifères': '#d9a400', 'Cténophores': '#4d9f9a', 'Cnidaires': '#e05a8a', 'Ecdysozoaires': '#d9642c', 'Spiraliens': '#8a5bd6', 'Échinodermes': '#d6456b', 'Céphalocordés': '#3f8fb5', 'Urochordés': '#3f8fb5', 'Cyclostomes': '#5679c9',
    'Chondrichthyens': '#4664b8', 'Actinoptérygiens': '#1f8fd1', 'Dipneustes': '#1c8c95', 'Lissamphibiens': '#2f9e57', 'Mammifères': '#b5552f', 'Sauropsidés': '#6d9a1f', 'Oiseaux': '#3d8f7c' };
%%CARTE%%
let CARTE = null, carteExpert = null;
function faireCarte(expert) {
    carteExpert = expert; $('explore').replaceChildren($('gabarit').content.cloneNode(true));
    const all = [];
    (function lire(o, up) {
        if (o.expertOnly && !expert) return;
        const n = { name: o.name || o.nom, latin: o.latin, up, kids: [], d: up ? up.d + 1 : 0, id: all.length, o };
        all.push(n); up?.kids.push(n);
        if (o.name) { n.sp = 1; n.em = o.emoji; if (!n.em) n.sil = o.sil; return; }
        n.un = o.un; o.kids.forEach(k => lire(k, n));
        if (!n.kids.length) { all.splice(n.id); up.kids.pop(); }                       // groupe sans espèce visible
    })(racine, null);
    const root = all[0], nb = all.filter(n => n.sp).length;
    $('nbEsp').textContent = nb + ' espèces'; $('expert').checked = expert; $('fermer').onclick = fermerCarte;
    $('expert').onchange = e => { CARTE = faireCarte(e.target.checked); $('expert').focus(); };
    return CARTE = creerMAP({
        $, TINT, all, WIDE: ['Archées', 'Eucaryotes', 'Chlorobiontes'], R: Math.max(1500, nb * 17), dark: ()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches},
        depart: all.filter(n => n === root || ['Archées', 'Thermoproteota et eucaryotes', 'Eucaryotes', 'Amorphea', 'Diaphorétiques', 'Archéplastides'].includes(n.name)), seul: true,
        pic: (n, c = 'em') => n.em ? `<span class="${c}">${n.em}</span>` : vignette(n.sil, c, n.latin),
        fiche: n => `<p><i>${n.latin}</i>${lien(n.o.wiki)}</p><p>${n.o.desc}</p>`,
        corps: n => `<p class="pg">${[n.o.latin && `<i>${n.o.latin}</i>`, n.o.age && `dernier ancêtre commun il y a environ ${ma(n.o.age)}`].filter(Boolean).join(', ')}</p>${n.o.desc ? `<p>${n.o.desc}</p>` : ''}${n.un ? "<p>Ce regroupement n'a pas de nom français courant.</p>" : `<p>${lien(n.o.wiki)}</p>`}`
    });
}
function ouvrirCarte(expert) { $('explore').hidden = false; document.body.style.overflow = 'hidden'; if (!CARTE || expert && !carteExpert) faireCarte(!!expert); }
function fermerCarte() { $('explore').hidden = true; document.body.style.overflow = ''; }
const openTreeExplorer = () => ouvrirCarte(false);
function montrerTrio(...l) { ouvrirCarte(l.some(o => o.expertOnly)); const [x, y, z] = l.map(CARTE.par); CARTE.trio({ opts: [x, y, z], good: [x, y], odd: z, P: CARTE.lca(x, y), T: CARTE.lca(x, z) }); }
const highlightQuestionInTree = i => montrerTrio(...questionHistory[i].correctPair, questionHistory[i].distantOrg);

// question en cours, jointe à un avis envoyé depuis la barre du haut
window.CONTEXTE = () => { const q = currentQuestion; return $('gameContent').hidden || !q || document.querySelector('.fin') ? '' : `Quels sont les deux plus proches parents ? Choix : ${q.organisms.map(o => o.name).join(' / ')}.` + (verrou ? ` Réponse du jeu : ${q.correctPair.map(o => o.name).join(' + ')}.` : ''); };
$('loupe').onclick = () => LOUPE(currentQuestion.organisms.map(o => [o.name, o.latin, image(o, 300)]));
$('nextBtn').onclick = nextQuestion; $('revoirErreurs').onclick = () => rejouerErreurs(); $('ouvreAide').onclick = () => $('aide').showModal();
$('rePartie').onclick = reprendre; $('reDernier').onclick = rejouerDernier;
returnToMenu(); if (window.REPRENDRE) reprendre();
if (!TUTO) addEventListener('message', e => { if (e.source === parent && e.data === 'reprendre' && $('gameContent').hidden) reprendre(); });
/* Liste des crédits, écrite à la première ouverture du volet */
$('credits').addEventListener('toggle', () => {
    const l = CREDITS.split('\n'), nomLic = { 0: ['CC0', 'publicdomain/zero/1.0'], PD: ['domaine public', 'publicdomain/mark/1.0'], mit: ['licence MIT', ''] };
    $('credits').lastElementChild.innerHTML = organisms.filter(o => !o.emoji).map((o, i) => {
        const [t, a, c, u] = l[i].split('|'), [n, p] = nomLic[c] || ['CC ' + c.toUpperCase(), 'licenses/' + c.replace(' ', '/')];
        const dessin = `<i>${t || o.latin}</i>`, img = /^http/.test(u) ? u : u.length > 9 ? 'https://www.phylopic.org/images/' + u : '';
        return `<li>${o.name} : ${img ? `<a href="${img}" target="_blank" rel="noopener">${dessin}</a>` : dessin}, ${a}, ${p ? `<a href="https://creativecommons.org/${p}/" target="_blank" rel="noopener">${n}</a>` : n}</li>`;
    }).join('');
}, { once: true });
