        /* ── UN SEUL ARBRE ────────────────────────────────────────────────
           phyloTree fait foi : les groupes, leurs noms et leurs âges affichés dans les
           textes, les questions et la carte en sont tous tirés. */
        const orgByLatin = {};
        organisms.forEach(o => { orgByLatin[o.latin] = o; });
        const nomSimple = n => n.replace(/\s*\(.*?\)\s*/g, '').trim();      // « Aves (Oiseaux) » → « Aves »
        const noeuds = {}, chemins = {};                                     // nom → nœud, latin → liste de nœuds
        (function lire(n, haut) {
            if (n.leaf) { chemins[n.orgLatin] = haut; orgByLatin[n.orgLatin].clades = [...haut.slice(1).map(x => x.nom), n.orgLatin]; return; }
            const p = haut[haut.length - 1];
            n.nom = nomSimple(n.name); n.fr = (n.name.match(/\((.*?)\)/) || [])[1] || '';
            if (p && p.age && n.age > p.age) n.age = p.age;                  // un groupe n'est pas plus ancien que celui qui le contient
            if (n.age) cladeAges[n.nom] = n.age;
            for (const T of [cladeDescriptions, cladeWikiFR]) if (!T[n.nom] && T[n.name]) T[n.nom] = T[n.name];
            noeuds[n.nom] = n;
            n.children = n.children.filter(c => !c.leaf || orgByLatin[c.orgLatin]);
            n.children.forEach(c => lire(c, [...haut, n]));
        })(phyloTree, []);

        /* ── CARTE DE L'ARBRE ── même carte que PhyloEmoji DEOV */
        const TINT = {'Eubacteria':'#8d99ae','Archaea':'#a9743f','Eukaryota':'#6a6fd8','Amoebozoa':'#e07a5f','Rhizaria':'#b07d4f','Excavata':'#7d8f3a','Alveolata':'#3f8fb5','Stramenopiles':'#8c6d1f','Rhodophyta':'#c2415a',
            'Viridiplantae':'#4c9a3b','Gymnospermae':'#1f8a70','Magnoliids':'#c77f1a','Monocotyledoneae':'#8fa31e','Rosids':'#d1568a','Asterids':'#8a5bd6',
            'Fungi':'#c98a2b','Porifera':'#d9a400','Ctenophora':'#4d9f9a','Cnidaria':'#e05a8a','Ecdysozoa':'#d9642c','Spiralia':'#8a5bd6','Echinodermata':'#d6456b','Cephalochordata':'#3f8fb5','Tunicata':'#3f8fb5','Cyclostomata':'#5679c9',
            'Chondrichthyes':'#4664b8','Actinopterygii':'#1f8fd1','Dipnoi':'#1c8c95','Lissamphibia':'#2f9e57','Mammalia':'#b5552f','Sauropsida':'#6d9a1f','Aves':'#3d8f7c'};
        const GABARIT = document.getElementById('explore').innerHTML;
        let CARTE = null, carteExpert = null;

        function creerCarte(expert) {
            const $ = i => document.getElementById(i), S = {};
            $('explore').innerHTML = GABARIT;
            const all = [], sil = o => `${PHYLOPIC_BASE_URL}/${normalizeFilename(o.latin)}.png`;
            (function lire(n, up) {
                if (n.leaf) {
                    if (n.expertOnly && !expert) return;
                    const o = orgByLatin[n.orgLatin];
                    const s = { sp: 1, name: o.name, latin: o.latin, em: o.emoji, up, kids: [], d: up.d + 1, id: all.length };
                    if (!s.em) s.sil = sil(o);
                    all.push(s); up.kids.push(s); return;
                }
                const g = { name: n.nom, fr: n.fr, age: n.age, un: n.un, kids: [], up, d: up ? up.d + 1 : 0, id: all.length };
                all.push(g); if (up) up.kids.push(g);
                n.children.forEach(c => lire(c, g));
                if (!g.kids.length) { all.splice(g.id); up.kids.pop(); }     // groupe sans espèce visible
            })(phyloTree, null);
            const path = n => { const r = []; for (; n; n = n.up) r.unshift(n); return r; }, has = (g, n) => { for (; n; n = n.up) if (n === g) return true; return false; },
                lca = (a, b) => { const p = path(a), q = path(b); let i = 0; while (p[i] && p[i] === q[i]) i++; return p[i - 1]; },
                root = all[0], species = all.filter(n => n.sp), groups = all.filter(n => !n.sp && !n.un && n !== root),
                leaves = n => n.sp ? [n] : n.kids.flatMap(leaves),
                norm = s => s.toLowerCase().replace(/œ/g, 'oe').normalize('NFD').replace(/[\u0300-\u036f]/g, ''),
                pic = (s, c = 'em') => s.em ? `<span class="${c}">${s.em}</span>` : `<img class="sil ${c}" src="${s.sil}" alt="" loading="lazy" onerror="if(this.src.endsWith('.png'))this.src=this.src.slice(0,-3)+'svg';else this.remove()">`,
                ico = s => pic(s, 'ic') + ' ' + s.name,
                lien = (u, t) => u ? ` <a class="wk" href="${u.fr}" target="_blank" rel="noopener">${t}</a>` : '',
                fiche = n => { const e = orgDescriptions[n.latin]; return `<p><i>${n.latin}</i>${lien(e, 'Wikipédia')}</p>${e ? `<p>${e.desc}</p>` : ''}`; },
                corps = n => `${n.fr || n.age ? `<p class="pg">${[n.fr, n.age ? `environ ${n.age} millions d'années` : ''].filter(Boolean).join(', ')}</p>` : ''}${cladeDescriptions[n.name] ? `<p>${cladeDescriptions[n.name]}</p>` : ''}${n.un ? '<p>Ce regroupement ne porte pas de nom dans le jeu.</p>' : `<p>${lien(cladeWikiFR[n.name], 'Wikipédia')}</p>`}`;
            $('nbEsp').textContent = species.length + ' espèces'; $('expert').checked = expert;
            $('expert').onchange = e => { const x = e.target.checked; CARTE = creerCarte(x); carteExpert = x; $('expert').focus(); };
            $('fermer').onclick = fermerCarte;
            /*CARTE*/
            return Object.assign(MAP, { par: o => species.find(s => s.latin === o.latin), lca });
        }
        function ouvrirCarte(expert) {
            document.getElementById('explore').hidden = false; document.body.style.overflow = 'hidden';
            if (!CARTE || expert && !carteExpert) { carteExpert = !!expert; CARTE = creerCarte(carteExpert); }
        }
        function fermerCarte() { document.getElementById('explore').hidden = true; document.body.style.overflow = ''; }
        const openTreeExplorer = () => ouvrirCarte(false);
        function montrerTrio(a, b, c) {
            ouvrirCarte([a, b, c].some(o => o.expertOnly));
            const [x, y, z] = [a, b, c].map(CARTE.par);
            CARTE.trio({ opts: [x, y, z], good: [x, y], odd: z, P: CARTE.lca(x, y), T: CARTE.lca(x, z) });
        }
        const highlightQuestionInTree = i => { const q = questionHistory[i]; if (q && q.distantOrg) montrerTrio(...q.correctPair, q.distantOrg); };

        /* ── Petit arbre de correction : les mêmes rectangles emboîtés ── */
        function showFeedbackTree(org1, org2, org3) {
            const [A, B, C] = [org1, org2, org3].map(o => chemins[o.latin]), commun = (p, q) => { let i = 0; while (p[i] && p[i] === q[i]) i++; return i - 1; };
            const p = commun(A, B), t = commun(A, C), age = n => n.age ? ` <small>${n.age} Ma</small>` : '';
            const via = l => { const n = l.filter(x => !x.un).map(x => x.nom); return n.length ? `<p class="via">${n.length > 3 ? `${n[0]} › … › ${n[n.length - 1]}` : n.join(' › ')}</p>` : ''; };
            const carte = (o, ch, i) => `<div class="a3e">${via(ch.slice(i + 1))}<span class="a3i">${getOrganismIcon(o, 40)}</span><b>${o.name}</b><i>${o.latin}</i></div>`;
            const panel = document.getElementById('feedbackTree');
            panel.innerHTML = `<h4>Leur place dans l'arbre du vivant</h4>
                <div class="a3 trio"><h5>${A[t].nom}${age(A[t])}<em>groupe des trois</em></h5><div class="a3r">${carte(org3, C, t)}
                <div class="a3 pair">${via(A.slice(t + 1, p))}<h5>${A[p].nom}${age(A[p])}<em>groupe de la paire</em></h5><div class="a3r">${carte(org1, A, p)}${carte(org2, B, p)}</div></div></div></div>
                <button class="change-mode-btn" id="voirCarte">Voir dans l'arbre</button>`;
            document.getElementById('voirCarte').onclick = () => montrerTrio(org1, org2, org3);
            panel.style.display = 'block';
        }
