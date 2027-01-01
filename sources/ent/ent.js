const $=s=>document.querySelector(s),M=$('#m'),J=864e5;
const has=(a,x)=>a.includes(x),pick=a=>a[Math.random()*a.length|0],mel=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ── Arbres ── nœud = {n:nom,k:[enfants],up} ; espèce = {sp:1,n,la,e:emoji,s:silhouette,up} */
const FI={},GR={},ESP={};
for(const a in DATA.arbres){ESP[a]=[];(function f(x,up){x.up=up;if(x.sp){ESP[a].push(x);return}if(x.n)GR[a+':'+x.n]=x;x.k.forEach(y=>f(y,x))})(DATA.arbres[a],null)}
const esp=g=>g.sp?[g]:g._e||(g._e=g.k.flatMap(esp)),dans=(g,x)=>{for(;x;x=x.up)if(x===g)return true;return false};
const lignee=x=>{const r=[];for(;x;x=x.up)r.push(x);return r};
for(const f of DATA.fiches){FI[f.id]=f;f.g=GR[f.a+':'+f.n]}
const fiche=(g,a)=>g&&g.n?FI[a+':'+g.n]:null;
/* ── Mémoire ── */
const CLE='phyloemoji-entrainement-maquette';
const vide=()=>({v:1,c:{},m:{},r:{neuf:10,jeu:'Débuter',exam:'',ordre:'paire'},saut:0,jour:'',faits:0});
let S=vide();try{const t=JSON.parse(localStorage.getItem(CLE));if(t&&t.v===1){S=t;if(!S.r.ordre){S.r.ordre='paire';if(S.r.neuf===8)S.r.neuf=10}}}catch(e){}
/* groupes renommés : la progression suit le nouveau nom */
const RENOMMES={'o:Euryarchées':'o:Methanobacteriati','o:Crénarchées':'o:Thermoproteota'},renommer=s=>{for(const a in RENOMMES)for(const k of['c','m'])if(s[k]&&a in s[k]){s[k][RENOMMES[a]]??=s[k][a];delete s[k][a]}return s};renommer(S);
let garde=true;const sauver=()=>{try{localStorage.setItem(CLE,JSON.stringify(S))}catch(e){garde=false}};
const now=()=>new Date(Date.now()+S.saut*J),jourDe=d=>Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/J),auj=()=>jourDe(now());
const dateFr=d=>d.toLocaleDateString('fr',{day:'numeric',month:'long',year:d.getFullYear()!==now().getFullYear()?'numeric':undefined});
const cap=()=>{if(!S.r.exam)return 36500;const n=Math.floor((new Date(S.r.exam+'T12:00')-now())/J);return n>0?n:36500};
/* carte enregistrée : [stabilité, difficulté, prochaine révision, dernière révision, nombre, oublis, état] */
const lire=id=>{const t=S.c[id],c=F.createEmptyCard(now());if(t){c.stability=t[0];c.difficulty=t[1];c.due=new Date(t[2]);c.last_review=new Date(t[3]);c.reps=t[4];c.lapses=t[5];c.state=t[6];c.scheduled_days=Math.round((t[2]-t[3])/J)}return c};
function noter(id,note){const c=F.fsrs({request_retention:.9,enable_fuzz:true,enable_short_term:false,maximum_interval:cap()}).next(lire(id),now(),note).card;
  S.c[id]=[+c.stability.toFixed(3),+c.difficulty.toFixed(3),+c.due,+c.last_review,c.reps,c.lapses,c.state];sauver();return c.due}
const due=f=>S.c[f.id]&&jourDe(new Date(S.c[f.id][2]))<=auj(),neuve=f=>!S.c[f.id],solide=f=>S.c[f.id]&&S.c[f.id][0]>=21;
/* Groupes connus d'abord. « Débuter » mélange les domaines et préfère les espèces à emoji. */
const DEBUT='Débuter',liste=t=>t.split(','),
PARCOURS=liste('Mammifères,Oiseaux,Insectes,Serpents,Cétacés,Chéloniens,Arachnides,Carnivores,Primates,Rongeurs,Coléoptères,Lépidoptères,Mollusques,Échinodermes,Cnidaires,Conifères,Angiospermes,Eumycètes,Chondrichthyens,Marsupiaux,Vertébrés,Tétrapodes,Eucaryotes,Eubactéries'),
CONNUS=liste('Mousses,Fougères,Conifères,Angiospermes,Rosacées,Orchidacées,Poacées,Fabacées,Cucurbitacées,Solanacées,Brassicacées,Astéracées,Apiacées,Lamiacées,Eucaryotes,Eubactéries,Eumycètes,Basidiomycètes,Ascomycètes,Cyanobactéries,Archées,Insectes,Mollusques,Cnidaires,Échinodermes,Arachnides,Coléoptères,Lépidoptères,Diptères,Hyménoptères,Céphalopodes,Gastéropodes,Bivalves,Décapodes,Annélides,Vertébrés,Oiseaux,Serpents,Chéloniens,Crocodiliens,Anoures,Urodèles,Chondrichthyens,Dinosaures,Tétrapodes,Strigiformes,Mammifères,Marsupiaux,Primates,Rongeurs,Cétacés,Chiroptères,Carnivores,Félidés,Canidés,Équidés,Bovidés,Cervidés,Ursidés,Proboscidiens');
const JEUX=[DEBUT,...DATA.jeux],TRI={};
const duJeu=j=>TRI[j]||(TRI[j]=j===DEBUT?PARCOURS.map(n=>FI['o:'+n]).filter(Boolean):(l=>/^DEOV/.test(j)?l:[...CONNUS.map(n=>l.find(f=>f.n===n)).filter(Boolean),...l.filter(f=>!has(CONNUS,f.n))])(DATA.fiches.filter(f=>f.j===j)));
function resteNeuf(){if(S.jour!==auj()){S.jour=auj();S.faits=0}return Math.max(0,S.r.neuf-S.faits)}
/* Nouveautés réduites quand les révisions s'accumulent : groupes déjà travaillés aujourd'hui + à revoir + nouveaux ≤ 1,6 × le réglage. */
const charge=(l,d)=>d+l.filter(f=>{const t=S.c[f.id];return t&&jourDe(new Date(t[3]))===auj()}).length;
/* … et quand les erreurs s'accumulent : S.vu garde les 20 dernières réponses à une révision (1 = ratée). Réglage choisi par simulation (28/12/2026) :
   des séances plus courtes, autant de groupes retenus ; freiner davantage en ferait perdre. */
const rythme=()=>{const v=S.vu||[],e=v.reduce((a,b)=>a+b,0)/v.length;return v.length<8||e<.25?1:e<.4?.7:.5};
const placeNeuf=(l,d)=>S.r.auto===false?resteNeuf():Math.max(0,Math.min(Math.ceil(resteNeuf()*rythme()),Math.round(1.6*S.r.neuf)-charge(l,d)));
const prevue=j=>{if(window.TUTO)return[[],[FI['o:Mammifères']]];const l=duJeu(j),d=mel(l.filter(due)),n=l.filter(neuve).slice(0,placeNeuf(l,d.length));return[d,n]};
/* ── Images ── */
const im=e=>e.e||(typeof e.s==='string'?(([w,h,p])=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><path d="${p}"/></svg>`)(e.s.match(/^(\S+) (\S+) ([^]*)$/).slice(1)):e.s?`<svg viewBox="0 0 ${e.s[2]} ${e.s[3]}" aria-hidden="true"><svg width="${e.s[2]}" height="${e.s[3]}" viewBox="${e.s.join(' ')}"><image href="${PL.src}" width="${PL.W}" height="${PL.H}"/></svg></svg>`:'🔬');
/* ── Accueil ── */
function accueil(msg=''){
  const js=JEUX,[d,n]=prevue(S.r.jeu),t=d.length+n.length,prevus=Math.min(resteNeuf(),duJeu(S.r.jeu).filter(neuve).length),moins=n.length<prevus;
  M.innerHTML=`<span class="maq">Maquette à essayer</span><h1>S'entraîner à reconnaître les groupes</h1>
  <p class="doux mt" style="margin-top:6px">Tu commences ? Garde « Débuter » : 24 grands groupes connus. Sinon, choisis un domaine. Chaque séance revoit ce que tu risques d'oublier, puis ajoute des groupes nouveaux.</p>
  <div class="jeux">${js.map(j=>{const l=duJeu(j),v=l.filter(f=>!neuve(f)).length,q=l.filter(due).length;return`<button class="jeu" data-j="${j}" aria-pressed="${j===S.r.jeu}"><b>${j}</b><div class="bar"><i style="width:${v/l.length*100}%"></i></div><span class="pt doux">${v} sur ${l.length} groupes vus${q?`, <b style="display:inline;color:light-dark(#94490f,#ffb38a)">${q} à revoir</b>`:''}</span></button>`}).join('')}</div>
  <div class="appel"><h2>${t?`Séance du jour : ${t} groupe${t>1?'s':''}`:'Rien à revoir aujourd\'hui'}</h2>
  <p class="doux">${t?[d.length&&`${d.length} à revoir`,n.length&&`${n.length} nouveau${n.length>1?'x':''}`].filter(Boolean).join(', ')+'.':'Reviens demain, ou choisis un autre domaine.'}</p>${t&&moins?`<p class="pt doux">${n.length?`Seulement ${n.length} nouveau${n.length>1?'x':''}`:'Pas de nouveau groupe'} aujourd'hui, pour consolider d'abord ce que tu as déjà vu.</p>`:''}
  <div class="rang mt" style="margin-top:12px">${t?'':'<button class="b" id="plus">Apprendre 5 groupes de plus</button>'}<button class="b" id="voir">Voir les fiches</button><button class="b" id="arbre">Explorer l'arbre</button><button class="b" id="tuto">Tutoriel</button></div></div>${t?'<div class="pied go"><button class="b p" id="go">Commencer la séance</button></div>':''}
  <details><summary>Réglages</summary><div class="rang"><label>Groupes nouveaux par jour <input type="number" id="neuf" min="0" max="50" value="${S.r.neuf}"></label>
   <label>Ordre des étapes <select id="ordre"><option value="paire">La parenté d'abord (conseillé)</option><option value="caractere">Le caractère d'abord</option></select></label><label>Date d'examen <input type="date" id="exam" value="${S.r.exam}"></label></div><div><p class="pt doux">Avec une date d'examen, aucune révision n'est repoussée après cette date.</p><label class="coche"><input type="checkbox" id="auto"${S.r.auto===false?'':' checked'}> Moins de nouveaux groupes quand j'ai beaucoup à revoir</label></div></details>
  <details id="sv"><summary>Sauvegarder ma progression</summary><div><p>Ta progression reste dans ce navigateur. Un même lien, ou un fichier, la garde pour les cinq jeux. Tu le retrouves aussi sur la page d'accueil.</p><div class="rang" style="margin-top:8px"><button class="b" id="cop">Sauvegarder ou reprendre</button></div><p class="dit" id="dit" role="status"></p></div></details>
  <details><summary>Outils de test de la maquette</summary><div><p>Date simulée : <b>${dateFr(now())}</b>. Avance dans le temps pour voir revenir les cartes.</p><div class="rang" style="margin-top:8px"><button class="b" data-s="1">+ 1 jour</button><button class="b" data-s="7">+ 7 jours</button><button class="b" data-s="30">+ 30 jours</button><button class="b l" id="zero">Tout remettre à zéro</button></div></div></details>
  <p class="dit" role="status">${msg}</p>${garde?'':'<p class="ind">Ce navigateur refuse d\'enregistrer. Ta progression sera perdue en fermant la page.</p>'}`;
  M.querySelectorAll('.jeu').forEach(b=>b.onclick=()=>{S.r.jeu=b.dataset.j;sauver();accueil()});
  if($('#go'))$('#go').onclick=()=>seance([...d,...n]);
  if($('#plus'))$('#plus').onclick=()=>{const l=duJeu(S.r.jeu).filter(neuve).slice(0,5);l.length?seance(l):accueil('Tu as déjà vu tous les groupes de ce domaine.')};
  $('#voir').onclick=fiches;$('#arbre').onclick=()=>ouvrirCarte(S.r.jeu.startsWith('DEOV')?'d':'o');
  $('#neuf').onchange=e=>{S.r.neuf=Math.max(0,Math.min(50,+e.target.value||0));sauver();accueil('Réglage enregistré.')};
  $('#auto').onchange=e=>{S.r.auto=e.target.checked;sauver();accueil('Réglage enregistré.')};
  $('#ordre').value=S.r.ordre;$('#ordre').onchange=e=>{S.r.ordre=e.target.value;sauver();accueil('Réglage enregistré.')};$('#tuto').onclick=()=>tutoriel(0,true);
  $('#exam').onchange=e=>{S.r.exam=e.target.value;if(S.r.exam){const f=+new Date(S.r.exam+'T08:00');if(f>+now())for(const k in S.c)if(S.c[k][2]>f)S.c[k][2]=f}sauver();accueil('Réglage enregistré.')};
  M.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{S.saut+=+b.dataset.s;sauver();accueil(`Nous sommes maintenant le ${dateFr(now())}.`)});
  $('#zero').onclick=e=>{if(e.target.dataset.o){S=vide();sauver();accueil('Progression effacée.')}else{e.target.dataset.o=1;e.target.textContent='Appuie encore pour tout effacer'}};
  $('#cop').onclick=()=>parent.postMessage({coffre:1},'*');
}
/* ── Questions ── */
const bon=f=>f&&f.t==='S'&&f.c;                              // seuls les critères de synapomorphie servent de leurres
/* Explication de chaque terme : visible avant et après la réponse. Le lien ouvre l'article s'il porte ce titre, sinon la recherche Wikipédia. */
const wiki=t=>t.startsWith('!en:')?`<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(t.slice(4).replace(/ /g,'_'))}" hreflang="en" target="_blank" rel="noopener">Wikipédia (en anglais)</a>`:`<a href="https://fr.wikipedia.org/${t[0]==='!'?'wiki/'+encodeURIComponent(t.slice(1).replace(/ /g,'_')):'w/index.php?go=Go&amp;search='+encodeURIComponent(t)}" target="_blank" rel="noopener">Wikipédia</a>`;
const cmp=c=>{const l=DATA.ex[c]||[];return l.length?`<details class="cmp"><summary>Comprendre ${/\s;\s/.test(c)?'ces caractères':'ce caractère'}</summary><div>${l.map(i=>{const[t,d,w]=DATA.gl[i];return`<p><b>${esc(t)}</b> : ${esc(d)} ${wiki(w)}</p>`}).join('')}</div></details>`:''};
/* Rappel du modèle à deux domaines, dès qu'une correction passe par le groupe des archées (de g jusqu'à u) */
const DEUX="Modèle à deux domaines\u00a0: le vivant se partage entre eubactéries et archées, et les eucaryotes descendent d'archées.",rappel=(g,u)=>{for(let x=g;x;x=x.up){if(x.n==='Archées')return`<p class="ind">${DEUX}</p>`;if(x===u)break}return''};
function trio(f){if(window.TUTO){const e=n=>ESP.o.find(x=>x.n===n);return['Dauphin','Vache','Grand requin blanc'].map(e)}
                                              // deux espèces du groupe, séparées par son ancêtre, et la voisine la plus proche
  if(esp(f.g).length<2)return;let g=f.g;while(g.k.length===1)g=g.k[0];const kids=g.k;
  const vu=l=>{const e=S.r.jeu===DEBUT?l.filter(x=>x.e):[];return pick(e.length?e:l)};const ae=k=>esp(k).some(x=>x.e)?0:1,[x,y]=S.r.jeu===DEBUT?mel(kids).sort((a,b)=>ae(a)-ae(b)):mel(kids);if(!y)return;let up=f.g.up;while(up&&esp(up).length===esp(f.g).length)up=up.up;if(!up)return;
  const dehors=u=>esp(u).filter(e=>!dans(f.g,e)),L=[dehors(up)];
  // trop peu de trios possibles : la troisième espèce peut aussi venir d'un groupe un peu plus large. La paire reste la bonne.
  if(!f.x)for(let u=up,n=0;n<3&&paires(f)*L.at(-1).length<8&&u.up;n++){u=u.up;const l=dehors(u);if(l.length>L.at(-1).length)L.push(l)}
  const C=vu(pick(L));return[vu(esp(x)),vu(esp(y)),C]}
const paires=f=>{let g=f.g;while(g.k?.length===1)g=g.k[0];if(!g.k)return 0;const n=g.k.map(k=>esp(k).length),t=n.reduce((a,b)=>a+b,0);return(t*t-n.reduce((a,b)=>a+b*b,0))/2};
/* Une seule paire possible : une révision sur deux porte sur les membres du groupe, pour ne pas retenir une image */
const alterne=f=>!window.TUTO&&S.c[f.id]&&paires(f)<3&&S.c[f.id][4]%2===1;
/* Caractères vrais aussi, par convergence, dans un autre groupe : jamais proposés comme leurres pour ses membres. */
const CONV={'Siréniens':['Cétacés'],'Cétacés':['Siréniens'],'Oiseaux':['Chéloniens'],'Gymnophiones':['Serpents'],'Serpents':['Gymnophiones'],'Arécales':['Cycadales'],'Conifères':['Cycadales'],'Tortues marines':['Oiseaux'],'Afrosoricides':['Monotrèmes','Marsupiaux','Oiseaux','Sauropsidés'],'Pancrustacés':['Myriapodes'],
  'Nématodes':['Tardigrades'],'Amœbozoaires':['Foraminifères','Radiolaires','Rhizariens'],'Amaranthacées':['Moracées','Poacées','Bétulacées'],'Moracées':['Broméliacées','Rosacées'],'Iridacées':['Poacées','Cucurbitacées'],'Oléacées':['Lamiacées'],'Caryophyllacées':['Poacées'],'Anacardiacées':['Conifères','Apiales'],
  'Siphonaptères':['Décapodes'],'Saurischiens':['Ptérosaures'],'Diprotodontes':['Rongeurs','Lagomorphes'],'Vombatiformes':['Dasyuromorphes'],'Pénongulés':['Périssodactyles','Pilosiens'],'Céphalopodes':['Cnidaires','Holothuroïdes'],'Piciformes':['Cuculiformes','Psittaciformes'],'Psittaciformes':['Cuculiformes','Piciformes']};
function leurres(f,q){const[A,B,C]=q,out=[],vu=new Set([un(f)]);
  const conv=l=>(CONV[l.n]||[]).some(n=>q.some(e=>lignee(e).some(g=>g.n===n)));
  const add=(l,m)=>{if(l&&!vu.has(un(l))&&out.length<2&&!(l.n&&conv(l))){vu.add(un(l));out.push({c:un(l),d:cours(f),m:plus(l)&&cours(f)?m.replace(/^C'est un caractère/,'Ce sont des caractères').replace(' Il vient ',' Ils viennent ').replace(' : il ne départage',' : ils ne départagent'):m})}};
  // cours : des listes complètes d'abord, sinon la bonne réponse se repère à sa longueur
  const piege=()=>{if(f.x)add({c:f.x[0]},`${f.x[1]}`)};if(!plus(f))piege();
  const anc=lignee(f.g.up).map(g=>fiche(g,f.a)).filter(l=>bon(l)&&dans(l.g,C));
  if((!f.x||plus(f))&&anc.length)add(anc[0],`C'est un caractère des <b>${esc(anc[0].n)}</b>, et les trois en font partie. Il vient d'un ancêtre plus ancien : il ne départage rien.`);
  const de=lignee(C).map(g=>fiche(g,f.a)).filter(l=>bon(l)&&!dans(l.g,A)&&!dans(l.g,B));
  const seuleListe=cours(f)&&plus(f)&&!out.some(o=>/\s;\s/.test(o.c)),de1=seuleListe?de.find(plus):de[0];   // au moins une autre liste parmi les réponses
  if(de1)add(de1,`C'est un caractère des <b>${esc(de1.n)}</b> : ici, seul le groupe de « ${esc(C.n)} » est concerné.`);
  for(const l of mel(DATA.fiches.filter(l=>l.a===f.a&&l.j===f.j&&bon(l)&&(!seuleListe||plus(l)||out.some(o=>/\s;\s/.test(o.c)))&&!q.some(e=>dans(l.g,e)))))add(l,`C'est un caractère des <b>${esc(l.n)}</b> : aucune des trois espèces n'en fait partie.`);
  return out}
let file=[],fait=0,tot=0,bilan=[],revues=new Set;
function seance(l,re,ci){cible=ci||0;file=ci?l:l.map(f=>re?{f,re:1}:{f});fait=0;tot=ci?l.filter(x=>!x.re).length:l.length;bilan=[];revues=new Set(re?l.map(f=>f.id):[]);reprise=re?{n:0,ok:0}:null;avantSeance=duJeu(S.r.jeu).filter(f=>!neuve(f)).length;suite()}
/* Séance en cours, gardée le temps de l'onglet : si le téléphone recharge la page, on reprend au même groupe. */
const SEANCE='phyloemoji-seance',garderSeance=t=>{if(!window.TUTO)try{sessionStorage.setItem(SEANCE,JSON.stringify({q:auj(),l:[...(t?[t]:[]),...file].map(x=>[x.f.id,x.re?1:0]),fait,tot,b:bilan.map(([f,n])=>[f.id,n]),rv:[...revues],rp:reprise,ci:cible,av:avantSeance}))}catch(e){}},
 oublierSeance=()=>{if(!window.TUTO)try{sessionStorage.removeItem(SEANCE)}catch(e){}};
function reprendreSeance(){let t;try{t=JSON.parse(sessionStorage.getItem(SEANCE))}catch(e){}if(window.TUTO||!t||t.q!==auj()||!t.l?.length||![...t.l,...t.b].every(x=>FI[x[0]]))return false;
  file=t.l.map(([i,re])=>re?{f:FI[i],re:1}:{f:FI[i]});fait=t.fait;tot=t.tot;bilan=t.b.map(([i,n])=>[FI[i],n]);revues=new Set(t.rv);reprise=t.rp;cible=t.ci;avantSeance=t.av;suite();
  M.insertAdjacentHTML('afterbegin','<p class="ind" role="status" style="margin:0 0 12px">La page s\'est rechargée. Ta séance reprend ici.</p>');return true}
function suite(){if(!file.length)return fin();const t=file.shift(),{f,re}=t;garderSeance(t);const q=f.c&&trio(f);if(q&&alterne(f))qMembres(f,re);else if(!f.g.up)qTous(f,re);else if(q)(S.r.ordre==='caractere'?qTrio:qParente)(f,q,re);else if(f.c)qQui(f,re);else qMembres(f,re);window.scrollTo(0,0)}
const tete=(f,re)=>`<div class="haut"><span class="doux">${re?'On y revient':`Groupe ${fait+1} sur ${tot}`}${!re&&neuve(f)?' · nouveau':''}</span><button class="b l" id="stop">Arrêter</button></div><div class="bar"><i style="width:${fait/tot*100}%"></i></div>`;
/* Dates d'apparition estimées : D.g et D.e (jeu d'origine), D.gd et D.ed (ce que le cours DEOV a en plus) */
const DT=DATA.dates,dg=f=>f.a==='d'&&DT.gd[f.n]||DT.g[f.n],de=x=>DT.ed[x.la]||DT.e[x.la];
const LIRE='Un groupe apparaît entre deux moments : la séparation d\'avec sa lignée sœur, puis le dernier ancêtre commun de ses membres. Pour une espèce, la date est celle où sa lignée s\'est séparée de ses plus proches parents connus : l\'espèce elle-même peut être plus récente. Ma = million d\'années. Ces estimations changent avec les études.';
const datesTrio=(f,q)=>`<details class="mt"><summary>Dates d'apparition estimées</summary><div><p><b>${esc(f.n)} :</b> ${dg(f)?dg(f)[1]:'date non trouvée.'}</p>${q.map(x=>`<p><b>${esc(x.n)} :</b> ${de(x)?de(x)[1]:'date non trouvée.'}</p>`).join('')}<p class="pt doux">${LIRE}</p></div></details>`;
const carte=(e,i)=>`<button class="esp" data-i="${i}" aria-pressed="false" disabled><span class="im">${im(e)}</span><b>${esc(e.n)}</b><i>${esc(e.la)}</i></button>`;
const arret=()=>{$('#stop').onclick=()=>fin();if(window.LOUPE&&!window.TUTO&&M.querySelector('.esp .im svg')){M.querySelector('.trio').insertAdjacentHTML('afterend','<button class="b l" id="loupe">🔍 Agrandir les images</button>');$('#loupe').onclick=()=>LOUPE([...M.querySelectorAll('.esp')].map(e=>[e.querySelector('b').textContent,e.querySelector('i').textContent,e.querySelector('.im').innerHTML]))}};
/* une réponse = un seul caractère (f.u), même si la fiche en cite plusieurs */
const un=f=>f.u||f.c,plus=f=>/\s;\s/.test(f.c),cours=f=>f.a==='d',liste1=c=>c.split(/\s;\s/).map(t=>`<span class="syn">${esc(t[0].toUpperCase()+t.slice(1).replace(/\.$/,''))}</span>`).join(''),
 opts=o=>o.map((x,i)=>`<div class="op"><button data-o="${i}">${x.d?liste1(x.c):esc(x.c.replace(/\.$/,''))}</button>${cmp(x.c)}</div>`).join('');
const choisir=(L,g,fait)=>{let sel=[];M.querySelectorAll('.esp').forEach(e=>{e.disabled=false;e.onclick=()=>{const i=+e.dataset.i;sel=has(sel,i)?sel.filter(x=>x!==i):[...sel.slice(-1),i];M.querySelectorAll('.esp').forEach(z=>z.setAttribute('aria-pressed',has(sel,+z.dataset.i)));$('#val').disabled=sel.length<2}});
  $('#val').onclick=()=>{const ok=sel.every(i=>L[i]!==g);M.querySelectorAll('.esp').forEach(e=>{const i=+e.dataset.i;e.disabled=true;if(L[i]!==g)e.classList.add('ok');else if(has(sel,i))e.classList.add('ko')});$('#val').remove();$('#aide').hidden=true;fait(ok)}};
/* Mauvaise réponse non choisie : son explication reste repliée */
const autre=(x,o)=>{if(!window.TUTO)x.parentNode.querySelector('.cmp')?.remove();x.insertAdjacentHTML('afterend',`<details class="cmp"${window.TUTO?' open':''}><summary>Pourquoi pas celui-ci ?</summary><div><p>${o.m}</p></div></details>`)},
 /* une fois le caractère choisi, l'explication de la parenté et le schéma se replient */
 replier=()=>{const p=$('#par'),e=p?.querySelector('.emb');if(window.TUTO||!e)return;const d=document.createElement('details');d.className='plus';d.innerHTML='<summary>Revoir la parenté</summary><div></div>';d.lastElementChild.append(...[...p.children].filter(x=>x.tagName!=='H2'));p.append(d)};
/* 1 bis. Ordre conseillé : la parenté d'abord, puis le caractère déduit de l'arbre */
function qParente(f,q,re){const L=mel(q),opt=mel([{c:un(f),d:cours(f),ok:1},...leurres(f,q)]);let ind=0;
  M.innerHTML=tete(f,re)+`<h2 class="mt">Deux de ces organismes sont plus proches parents. Lesquels\u00a0?</h2><div class="trio">${L.map(carte).join('')}</div><div id="ind"></div>
  <div class="rang"><button class="b p" id="val" disabled>Valider la paire</button><button class="b" id="aide">Un indice</button></div><div id="suite"></div><div id="suite2"></div>`;arret();
  const aides=[`Le groupe à trouver\u00a0: <b>${esc(f.n)}</b>.`,`Pour t'en souvenir\u00a0: ${esc(S.m[f.id]||f.m)}`];
  $('#aide').onclick=()=>{$('#ind').insertAdjacentHTML('beforeend',`<p class="ind" style="margin:0 0 12px">${aides[ind++]}</p>`);if(ind>=aides.length)$('#aide').hidden=true};
  choisir(L,q[2],ok=>{const syn=f.t==='S';
    $('#suite').innerHTML=`<div class="res ${ok?'':'non'}" id="par"><h2>${ok?'Oui, c\'est la bonne paire':'Ce n\'est pas la bonne paire'}</h2>${emboite(f,q)}<div class="pied"><button class="b p" id="versCar">Étape 2 : trouver le caractère</button></div></div>
    <p class="etape mt" id="et2" style="scroll-margin-top:12px">Étape 2 sur 2</p><h2 id="et">${syn?cours(f)?`Quelle liste réunit les nouveautés apparues chez l'ancêtre commun des ${esc(f.n)}\u00a0?`:`Quelle nouveauté est apparue chez l'ancêtre commun des ${esc(f.n)}\u00a0?`:`Quel caractère aide à reconnaître les ${esc(f.n)}\u00a0?`}</h2>${syn?`<p class="doux" style="margin:6px 0 0">Un caractère déjà présent avant cet ancêtre n'est pas une nouveauté.${cours(f)?' Toutes les synapomorphies de la bonne liste sont à connaître.':''}</p>`:''}<div class="car">${opts(opt)}</div>`;
    $('#versCar').onclick=()=>$('#et2').scrollIntoView({block:'start',behavior:'smooth'});$('#par').scrollIntoView({block:'start',behavior:'smooth'});
    M.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const okC=!!opt[b.dataset.o].ok;$('#versCar').parentNode.remove();replier();
      M.querySelectorAll('[data-o]').forEach(x=>{const o=opt[x.dataset.o];x.disabled=true;if(o.ok)x.className='ok';else if(x===b)x.className='ko';
        if(!o.ok&&x!==b)return autre(x,o);x.insertAdjacentHTML('beforeend',`<small>${!o.ok?o.m:(okC?'Oui':'La bonne réponse')+(syn?(plus(f)&&cours(f)?'\u00a0: une fois l\'arbre établi, on les déduit comme synapomorphies de ce groupe.':'\u00a0: une fois l\'arbre établi, on le déduit comme synapomorphie de ce groupe.'):'\u00a0: il aide à reconnaître le groupe, mais ne prouve pas la parenté.')}</small>`)});
      resultat(f,re,!ok?1:okC&&!ind?3:2,ok&&okC,'',!ok?'':!okC?'Ce groupe reviendra plus tôt que si tout était juste.':ind?'Trouvé avec un indice\u00a0: ce groupe reviendra un peu plus tôt.':'',[ok,okC])})})}
/* 1. Trio guidé : le caractère d'abord, la paire ensuite */
function qTrio(f,q,re){
  const L=mel(q),opt=mel([{c:un(f),d:cours(f),ok:1},...leurres(f,q)]);let ind=0,okCar=null,sel=[];
  M.innerHTML=tete(f,re)+`<h2 class="mt">Deux de ces organismes sont plus proches parents. Lesquels ?</h2><div class="trio">${L.map(carte).join('')}</div>
  <p class="etape" id="et">1. Avant de répondre : quel caractère aide à les départager ?</p><div class="car">${opts(opt)}</div>
  <div id="ind"></div><div class="rang mt" style="margin-top:12px"><button class="b" id="aide">Un indice</button></div><div id="suite"></div>`;arret();
  const aides=['Cherche un caractère que deux organismes partagent et que le troisième n\'a pas.',`Le groupe à trouver : <b>${esc(f.n)}</b>.`,`Pour t'en souvenir : ${esc(S.m[f.id]||f.m)}`];
  $('#aide').onclick=()=>{$('#ind').insertAdjacentHTML('beforeend',`<p class="ind">${aides[ind++]}</p>`);if(ind>=aides.length)$('#aide').hidden=true};
  M.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{okCar=!!opt[b.dataset.o].ok;
    M.querySelectorAll('[data-o]').forEach(x=>{const o=opt[x.dataset.o];x.disabled=true;if(o.ok){x.className='ok';x.insertAdjacentHTML('beforeend',`<small>${okCar?'Oui':'La bonne réponse'} : c'est le bon indice. À toi de trouver qui le partage.</small>`)}else{if(x!==b)return autre(x,o);x.className='ko';x.insertAdjacentHTML('beforeend',`<small>${o.m}</small>`)}});
    $('#et').textContent='2. Choisis maintenant les deux plus proches parents.';
    $('#suite').innerHTML='<button class="b p" id="val" disabled>Valider la paire</button>';$('#suite').className='pied';
    M.querySelectorAll('.esp').forEach(e=>{e.disabled=false;e.onclick=()=>{const i=+e.dataset.i;sel=has(sel,i)?sel.filter(x=>x!==i):[...sel.slice(-1),i];M.querySelectorAll('.esp').forEach(z=>z.setAttribute('aria-pressed',has(sel,+z.dataset.i)));$('#val').disabled=sel.length<2}});
    $('.trio').scrollIntoView({block:'center',behavior:'smooth'});
    $('#val').onclick=()=>{const ok=sel.every(i=>L[i]!==q[2]);M.querySelectorAll('.esp').forEach(e=>{const i=+e.dataset.i;e.disabled=true;if(L[i]!==q[2])e.classList.add('ok');else if(has(sel,i))e.classList.add('ko')});
      $('#val').remove();$('#suite').className='';$('#aide').hidden=true;const n=!ok?1:okCar&&ind<2?3:2;resultat(f,re,n,ok,emboite(f,q),!ok?'':!okCar?'Ce groupe reviendra plus tôt que si tout était juste.':ind>1?'Trouvé avec un indice : ce groupe reviendra un peu plus tôt.':'',[ok,okCar])}})}
function emboite(f,[A,B,C]){const e=x=>`<div class="e"><span>${im(x)}</span>${esc(x.n)}</div>`;let u=f.g.up;while(u&&!(u.n&&dans(u,C)))u=u.up;
  return`<div class="emb"><b>${esc(u?.n||'Ancêtre commun aux trois')}</b><div class="in"><b>${esc(f.n)}</b><div class="f">${e(A)}${e(B)}</div></div>${e(C)}</div>
  <p>« ${esc(A.n)} » et « ${esc(B.n)} » partagent un ancêtre commun plus récent, celui des <b>${esc(f.n)}</b>. C'est lui qui fait la parenté, pas le nombre de ressemblances.</p>${rappel(f.g,u)}${bTrio(f,[A,B,C])}<details class="plus"><summary>Dates estimées et origine de cette parenté</summary><div><p class="pt doux">Cette parenté vient d'analyses phylogénétiques qui comparent de nombreux caractères, souvent des séquences d'ADN. Un seul caractère ne suffit pas à l'établir.</p>${datesTrio(f,[A,B,C]).replace(/<\/?details[^>]*>|<summary>.*?<\/summary>/g,'')}</div></details>`}
/* 2. Groupe représenté par une seule espèce : qui porte ce caractère ? Quatre espèces, pour ne pas évoquer la question de la paire.
   AUSSI : espèces qui portent aussi le caractère (ou une bonne part), par convergence ; elles ne sont jamais proposées à côté. SEULES : les seules proposées. */
const AUSSI={'Tardigrades':['Tique du mouton','Araignée épeire','Scorpion Centruroides'],'Geckos':['Python réticulé','Cobra royal','Mamba noir','Vipère aspic'],'Cuculiformes':['Cacatoès','Inséparable','Ara bleu','Toucan','Pic vert','Hibou grand-duc'],
  'Testudinidés':['† Sauropode','† Tricératops'],'Didelphimorphes':['Koala'],'Hylobatidés':['Orang-outan'],'Viverridés':['Suricate','Mangouste'],'Radiolaires':['Diatomée Navicula'],'Nymphéales':['Riz','Lotus'],'Fougères':['Cycas'],
  'Vitales':['Citrouille','Pastèque','Concombre','Melon','Kiwi'],'Magnoliidées':['Acacia','Lotus','Coton','Tilleul','Kiwi','Hibiscus','Baobab','Cactus'],'Rhynchocéphales':['Caméléon commun','Iguane vert'],'Laurales':['Mandarine','Citron']},
  SEULES={'Protéales':['Haricot','Pois','Citrouille','Pastèque','Concombre','Melon','Kiwi','Cacao','Baobab']};
function qQui(f,re){const A=pick((l=>{const e=l.filter(x=>x.e);return S.r.jeu===DEBUT&&e.length?e:l})(esp(f.g)));let up=f.g.up,o=[];while(up&&o.length<3){o=esp(up).filter(e=>!dans(f.g,e)&&!has(AUSSI[f.n]||[],e.n)&&(!SEULES[f.n]||has(SEULES[f.n],e.n)));up=up.up}
  const L=mel([A,...mel(o).slice(0,3)]);let ind=0;
  M.innerHTML=tete(f,re)+`<h2 class="mt">${L.length>1?'Une seule de ces espèces porte '+(plus(f)?'ces caractères':'ce caractère')+'. Laquelle\u00a0?':'À quelle espèce correspond ce caractère\u00a0?'}</h2><div class="appel"><p class="etape">${plus(f)?'Caractères':'Caractère'} à retrouver</p>${cours(f)?liste1(f.c):esc(f.c)}${cmp(f.c)}</div><div class="trio quatre">${L.map(carte).join('')}</div><div id="ind"></div><button class="b" id="aide">Un indice</button><div id="suite"></div>`;arret();
  $('#aide').onclick=()=>{ind=1;$('#ind').innerHTML=`<p class="ind">Le groupe à trouver : <b>${esc(f.n)}</b>.</p>`;$('#aide').hidden=true};
  M.querySelectorAll('.esp').forEach(b=>{b.disabled=false;b.onclick=()=>{const ok=L[b.dataset.i]===A;M.querySelectorAll('.esp').forEach(x=>{x.disabled=true;if(L[x.dataset.i]===A)x.classList.add('ok');else if(x===b)x.classList.add('ko')});$('#aide').hidden=true;
    resultat(f,re,!ok?1:ind?2:3,ok,`<p>« ${esc(A.n)} » représente ici les <b>${esc(f.n)}</b>.</p>${bGroupe(f)}${datesTrio(f,L)}`,ok&&ind?'Trouvé avec un indice : ce groupe reviendra un peu plus tôt.':'')}})}
/* 2 bis. La racine : aucune espèce n'est en dehors. On cherche donc ce que tous les êtres vivants partagent. */
const PAS_TOUS=[['Eucaryotes','C\'est un caractère des <b>Eucaryotes</b>. Les eubactéries et les autres archées n\'ont pas de noyau.'],['Cyanobactéries','Peu d\'êtres vivants le font\u00a0: les <b>cyanobactéries</b>, et les lignées dont les chloroplastes en descendent.'],['Eubactéries','C\'est un caractère des <b>Eubactéries</b>\u00a0: les archées, eucaryotes compris, n\'en ont pas.'],['Métazoaires','C\'est un caractère des <b>Métazoaires</b>, les animaux.']];
function qTous(f,re){const L=mel([['Eubactéries'],['Methanobacteriati','Thermoproteota'],['Eucaryotes']].map(l=>pick(l.flatMap(n=>esp(GR['o:'+n]))))),opt=mel([{c:f.c,ok:1},...mel(PAS_TOUS).slice(0,2).map(([n,m])=>({c:un(FI['o:'+n]),m}))]);let ind=0;
  M.innerHTML=tete(f,re)+`<h2 class="mt">Quel caractère tous les êtres vivants partagent-ils\u00a0?</h2><p class="doux">Par exemple, ces trois espèces très éloignées\u00a0:</p><div class="trio">${L.map(carte).join('')}</div><div class="car">${opts(opt)}</div><div id="ind"></div><button class="b" id="aide">Un indice</button><div id="suite"></div>`;arret();
  $('#aide').onclick=()=>{ind=1;$('#ind').innerHTML='<p class="ind">Il était déjà là chez le dernier ancêtre commun de tous les êtres vivants actuels.</p>';$('#aide').hidden=true};
  M.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const ok=!!opt[b.dataset.o].ok;$('#aide').hidden=true;
    M.querySelectorAll('[data-o]').forEach(x=>{const o=opt[x.dataset.o];x.disabled=true;if(o.ok)x.className='ok';else if(x===b){x.className='ko';x.insertAdjacentHTML('beforeend',`<small>${o.m}</small>`)}else autre(x,o)});
    resultat(f,re,!ok?1:ind?2:3,ok,`${bGroupe(f)}${datesTrio(f,L)}`,ok&&ind?'Trouvé avec un indice\u00a0: cette fiche reviendra un peu plus tôt.':'')})}
/* 3. Groupe sans critère simple : on apprend ses membres */
function qMembres(f,re){let g0=f.g;while(!g0.sp&&g0.k.length===1&&!g0.k[0].sp)g0=g0.k[0];const k=mel(g0.k),I=[pick(esp(k[0]))];const r=esp(f.g).filter(e=>k[1]?dans(k[1],e):e!==I[0]);if(r.length)I.push(pick(r));
  let up=f.g.up,o=[];while(up&&o.length<4-I.length){o=esp(up).filter(e=>!dans(f.g,e));up=up.up}
  const L=mel([...I,...mel(o).slice(0,4-I.length)]);let sel=[];
  M.innerHTML=tete(f,re)+`<h2 class="mt">Quels organismes font partie des ${esc(f.n)}${f.n==='Archées'?', selon le modèle à deux domaines':''}\u00a0?</h2><p class="doux">${f.c?'':'Pas de critère simple pour ce groupe : on apprend ses membres. '}${I.length>1?'Choisis-en deux.':'Choisis-en un.'}</p><div class="trio" style="flex-wrap:wrap">${L.map(carte).join('')}</div><div id="suite"><button class="b p" id="val" disabled>Valider</button></div>`;arret();
  M.querySelectorAll('.esp').forEach(e=>{e.disabled=false;if(innerWidth<601)e.style.width='46%';e.onclick=()=>{const i=+e.dataset.i;sel=has(sel,i)?sel.filter(x=>x!==i):[...sel,i].slice(-I.length);M.querySelectorAll('.esp').forEach(z=>z.setAttribute('aria-pressed',has(sel,+z.dataset.i)));$('#val').disabled=sel.length<I.length}});
  $('#val').onclick=()=>{const ok=sel.every(i=>has(I,L[i]));M.querySelectorAll('.esp').forEach(e=>{const i=+e.dataset.i;e.disabled=true;if(has(I,L[i]))e.classList.add('ok');else if(has(sel,i))e.classList.add('ko')});$('#val').remove();
    resultat(f,re,ok?3:1,ok,`<p>Dans le jeu, les <b>${esc(f.n)}</b> réunissent notamment : ${(f.n==='Archées'?mel([...mel(esp(f.g).filter(e=>!dans(GR['o:Eucaryotes'],e))),...mel(esp(GR['o:Eucaryotes'])).slice(0,3)]):mel(esp(f.g)).slice(0,6)).map(e=>esc(e.n)).join(', ')}.</p>${rappel(f.g,f.g)}${bGroupe(f)}`,'')}}
/* ── Résultat, note automatique et fiche ── */
/* et = [paire juste, caractère juste] pour les questions en deux étapes : le titre nomme chaque étape */
function resultat(f,re,note,ok,corps,nuance,et){let quand='';if(reprise){reprise.n++;if(ok)reprise.ok++}
  if(!re){if(neuve(f)){resteNeuf();S.faits++}else S.vu=[...S.vu||[],+(note===1)].slice(-20);const d=noter(f.id,note),n=jourDe(d)-auj();quand=n<2?'demain':`dans ${n} jours, le ${dateFr(d)}`;fait++;bilan.push([f,note])}
  if(note===1&&!revues.has(f.id)){revues.add(f.id);file.push({f,re:1})}
  garderSeance();
  if(et&&!et[0]&&et[1])nuance=`Tu as reconnu le caractère des ${esc(f.n)}. ${re?'Il te reste à retrouver la paire.':`Comme la paire était fausse, ce groupe reviendra à la fin de la séance, puis ${quand}.`}`;
  ($('#suite2')||$('#suite')).innerHTML=`<div class="res ${et?(et[0]&&et[1]?'':et[0]||et[1]?'mi':'non'):ok?'':'non'}" id="res" tabindex="-1"><h2>${et?(et[0]?(et[1]?'Bien vu\u00a0! Paire et caractère trouvés':'Bonne paire, mais pas le bon caractère'):et[1]?'Bon caractère, mais la paire était fausse':'Ni la paire ni le caractère cette fois'):ok?'Bien vu\u00a0!':'Pas cette fois'}</h2>${nuance?`<p>${nuance}</p>`:''}${corps}${et?(note<3?pAtt(f):'')+pMem(f):essentiel(f,note<3)}<details class="plus" ${window.TUTO?'open':''}><summary>En savoir plus sur ce groupe</summary><div>${savoir(f,note<3)}</div></details>
  <details class="plus" ${window.TUTO?'open':''}><summary>${S.m[f.id]?'Modifier mon mémo':'Écrire mon propre mémo'}</summary><div><label for="mm">Mon propre moyen de m'en souvenir</label><textarea id="mm" rows="2" maxlength="300" placeholder="Une image, une phrase à toi…">${esc(S.m[f.id]||'')}</textarea></div></details>
  <p class="doux">${re?'Cette reprise ne change pas la date de révision.':`Prochaine révision : ${quand}.`}${note===1&&!re&&!(et&&et[1])?' Le groupe revient aussi à la fin de cette séance.':''}</p><div id="pho"></div><div class="pied"><button class="b p" id="nx">Continuer</button></div></div>`;
  $('#mm').onchange=e=>{const t=e.target.value.trim();t?S.m[f.id]=t:delete S.m[f.id];sauver()};
  if(window.PHOTOS&&!window.TUTO){/* photos à la toute fin, rangées à part : les membres du groupe, puis les autres espèces de la question */
    const mb=esp(f.g).map(e=>e.n),l=[...M.querySelectorAll('.esp')].map(e=>[e.querySelector('b').textContent,e.querySelector('i').textContent]),de=l.filter(x=>has(mb,x[0])),hors=l.filter(x=>!has(mb,x[0]));
    $('#pho').innerHTML='<h3>Les espèces de cette question</h3>'+[[de,f.g.up?`Dans le groupe des ${esc(f.n)}`:'Trois êtres vivants très éloignés',''],[hors,`En dehors des ${esc(f.n)}`,' hors']].filter(x=>x[0].length).map(([,t,c])=>`<div class="lot${c}"><b>${t}</b><span></span></div>`).join('');
    [de,hors].filter(x=>x.length).forEach((x,i)=>{const o=$('#pho').querySelectorAll('.lot')[i];PHOTOS(o.lastChild,x,9,()=>o.remove())})}$('#nx').onclick=suite;$('#res').focus({preventScroll:true});$('#res').scrollIntoView({block:'start',behavior:'smooth'})}
const pCar=f=>`${f.c&&cours(f)&&plus(f)?`<p><b>Synapomorphies à connaître :</b></p><p>${liste1(f.c)}</p>${cmp(f.c)}`:f.c?`<p><b>${f.t==='S'?(plus(f)?'Caractères':'Caractère')+' du groupe':'Pour le reconnaître'} :</b> ${esc(f.c)}</p>${cmp(f.c)}`:''}`,pAtt=f=>`<p><b>Attention :</b> ${esc(f.p)}</p>`,pMem=f=>`${S.m[f.id]?`<p><b>Mon mémo :</b> ${esc(S.m[f.id])}</p>`:''}<p><b>${f.b?`Pour retenir ${f.b==='n'?'le nom':'ses membres'}`:'Pour s\'en souvenir'} :</b> ${esc(f.m)}</p>${typeof ETY!='function'||!f.l?'':f.l===1?ORIGINE(f.n,k=>FI[f.a+':'+k]):`<p class="nl"><b>Le nom aide aussi\u00a0:</b> ${esc(f.l)}</p>`}`,pReste=f=>`${typeof ETY=='function'?ETY(f.n,0,f.l===1):''}${f.k?`<p><b>Autre repère\u00a0:</b> ${esc(f.k)}</p>`:''}${dg(f)?`<p><b>Apparition estimée :</b> ${dg(f)[1]}</p>`:''}<p class="pt doux">Source du critère : ${esc(f.s)}. Les explications, le piège et le mémo restent à valider. En savoir plus sur le groupe : ${wiki(f.w)}.</p>`;
/* Correction : l'essentiel reste visible (le piège aussi en cas d'erreur), le reste se déplie. */
const detail=f=>pCar(f)+pAtt(f)+pMem(f)+pReste(f),essentiel=(f,rate)=>pCar(f)+(rate?pAtt(f):'')+pMem(f),savoir=(f,rate)=>(rate?'':pAtt(f))+pReste(f);
let avantSeance=0,reprise=null,cible=0;
/* Groupes ratés dans un autre jeu : « o:Nom » ou « d:Nom ». Sans fiche, on remonte au groupe qui le contient. */
function cibler(ids){const l=[...new Set(ids.map(i=>{if(FI[i])return FI[i];const n=i.slice(2),x=FI[(i[0]==='o'?'d:':'o:')+n];if(x)return x;let g=GR[i];while(g&&!fiche(g,i[0]))g=g.up;return g&&fiche(g,i[0])}).filter(Boolean))].slice(0,20);if(!l.length)return accueil('Ces groupes n\'ont pas encore de fiche.');
  fermerCarte();const vu=f=>S.c[f.id]&&jourDe(new Date(S.c[f.id][3]))===auj();l.every(vu)?seance(l,1):seance(l.map(f=>vu(f)?{f,re:1}:{f}),0,l.length)}
function fin(){oublierSeance();const l=duJeu(S.r.jeu),nb=n=>n+' groupe'+(n>1?'s':''),noms=x=>x.map(([f])=>esc(f.n)).join(', ');
  if(reprise){const{n,ok}=reprise;reprise=null;if(!n)return accueil();M.innerHTML=`<h1>Reprise terminée</h1><p class="appel">${ok===n?`Tout est retrouvé : ${nb(n)} sur ${n}.`:`Tu as retrouvé ${nb(ok)} sur ${n}.`} Les dates de révision n'ont pas changé.</p><button class="b p mt" id="ac">Retour à l'accueil</button>`;$('#ac').onclick=()=>accueil();window.scrollTo(0,0);return}
  if(!bilan.length)return accueil();const ci=cible;cible=0;
  const su=bilan.filter(b=>b[1]===3),hes=bilan.filter(b=>b[1]===2),rat=bilan.filter(b=>b[1]===1),vus=l.filter(f=>!neuve(f)).length,bien=l.filter(solide).length,dem=DATA.fiches.filter(f=>S.c[f.id]&&jourDe(new Date(S.c[f.id][2]))===auj()+1).length;
  M.innerHTML=`<h1>Séance terminée</h1><div class="appel">${ci?`<h2>${nb(bilan.length)} travaillé${bilan.length>1?'s':''} après tes erreurs</h2><p>Ils reviendront dans tes révisions.</p></div><div hidden>`:''}<h2>${S.r.jeu} : ${vus} groupe${vus>1?'s':''} vu${vus>1?'s':''} sur ${l.length}</h2><div class="bar prog"><i style="width:${vus/l.length*100}%"></i><i class="av" style="width:${avantSeance/l.length*100}%"></i></div>
   <p>${vus>avantSeance?`${vus-avantSeance} de plus aujourd'hui.`:`${nb(bilan.length)} revu${bilan.length>1?'s':''} aujourd'hui.`}${bien?` ${bien} bien retenu${bien>1?'s':''}.`:''}</p></div>
  ${su.length?`<p class="mt"><b>Trouvés sans aide (${su.length}) :</b> ${noms(su)}.</p>`:''}${hes.length?`<p class="mt"><b>Presque (${hes.length}) :</b> ${noms(hes)}.</p>`:''}${rat.length?`<p class="mt"><b>Encore à apprendre (${rat.length}) :</b> ${noms(rat)}. C'est normal au début : ils reviendront vite.</p>`:''}
  ${hes.length+rat.length?`<details class="mt"><summary>Relire les ${hes.length+rat.length>1?hes.length+rat.length+' caractères':'caractères'}</summary><div>${[...rat,...hes].map(([f])=>`<p><b>${esc(f.n)} :</b> ${esc(f.c||f.m)}</p>`).join('')}</div></details>`:''}
  <p class="doux mt">${dem?`Demain : ${nb(dem)} à revoir.`:'Rien à revoir demain.'}</p><div class="rang mt">${hes.length+rat.length?`<button class="b p" id="rep">Reprendre maintenant (${hes.length+rat.length})</button>`:''}<button class="b ${hes.length+rat.length?'':'p'}" id="ac">Retour à l'accueil</button></div>`;
  $('#ac').onclick=()=>accueil();if($('#rep'))$('#rep').onclick=()=>{const k=[...rat,...hes].map(b=>b[0]);seance(k,1)};window.scrollTo(0,0)}
function dEsp(f){const l=esp(f.g);return l.length>40?'':`<details><summary>Dates estimées ${l.length>1?`des ${l.length} espèces du jeu`:"de l'espèce du jeu"}</summary><div>${l.map(x=>`<p><b>${esc(x.n)}</b> <i>${esc(x.la)}</i> : ${de(x)?de(x)[1]:'date non trouvée.'}</p>`).join('')}<p class="pt doux">${LIRE}</p></div></details>`}
const sansAcc=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function fiches(){const TOUS='Tous les domaines',etat=f=>neuve(f)?'n':solide(f)?'s':'c',NOM={n:'pas encore vu',c:'en cours',s:'bien retenu'};
  M.innerHTML=`<div class="haut"><h1>Fiches</h1><button class="b" id="ac">Retour</button></div><div class="filtres"><label>Domaine <select id="fd">${[...JEUX,TOUS].map(j=>`<option${j===S.r.jeu?' selected':''}>${j}</option>`).join('')}</select></label><label>Afficher <select id="fe"><option value="">Toutes les fiches</option><option value="d">À revoir aujourd'hui</option><option value="c">En cours</option><option value="s">Bien retenues</option><option value="n">Pas encore vues</option></select></label><input type="search" id="fq" placeholder="Un groupe ou un caractère" aria-label="Chercher un groupe ou un caractère"></div><p class="doux" id="fn" role="status"></p><div id="fl"></div>`;
  const voir=()=>{const d=$('#fd').value,e=$('#fe').value,q=sansAcc($('#fq').value.trim()),l=(d===TOUS?DATA.fiches:duJeu(d)).filter(f=>(!e||(e==='d'?due(f):etat(f)===e))&&(!q||sansAcc(f.n+' '+f.c+' '+(S.m[f.id]||'')).includes(q)));
    $('#fn').textContent=l.length?`${l.length} fiche${l.length>1?'s':''}`:'Aucune fiche ne correspond.'+(d!==TOUS&&q?' Essaie « Tous les domaines ».':'');
    $('#fl').innerHTML=l.map(f=>`<details class="fiche" data-f="${esc(f.id)}"><summary><h3>${esc(f.n)}</h3><span class="et ${etat(f)==='n'?'':etat(f)}">${NOM[etat(f)]}</span>${neuve(f)?'':`<small class="doux">révision : ${dateFr(new Date(S.c[f.id][2]))}</small>`}</summary>${d===TOUS?`<p class="pt doux">${f.j}</p>`:''}${S.m[f.id]?`<p><b>Mon mémo :</b> ${esc(S.m[f.id])}</p>`:''}<div></div></details>`).join('');
    M.querySelectorAll('[data-f]').forEach(x=>x.addEventListener('toggle',()=>{const f=FI[x.dataset.f],z=x.lastElementChild;if(x.open&&!z.firstChild)z.innerHTML=detail(f)+bGroupe(f)+dEsp(f)}))};
  $('#fd').onchange=$('#fe').onchange=$('#fq').oninput=voir;voir();$('#ac').onclick=()=>accueil();window.scrollTo(0,0)}
/* ── Carte de l'arbre : la même que dans les autres jeux, pour les deux arbres ── */
const TINT={ 'Eubactéries': '#6c7890', 'Archées': '#a9743f', 'Eucaryotes': '#6a6fd8', 'Amœbozoaires': '#e07a5f', 'Rhizariens': '#b07d4f', 'Discobes': '#7d8f3a', 'Alvéolés': '#3f8fb5', 'Straménopiles': '#8c6d1f', 'Algues rouges': '#c2415a',
    'Chlorobiontes': '#4c9a3b', 'Gymnospermes': '#1f8a70', 'Magnoliidées': '#c77f1a', 'Monocotylédones': '#8fa31e', 'Rosidées': '#d1568a', 'Superastéridées': '#8a5bd6',
    'Eumycètes': '#c98a2b', 'Porifères': '#d9a400', 'Cténophores': '#4d9f9a', 'Cnidaires': '#e05a8a', 'Ecdysozoaires': '#d9642c', 'Spiraliens': '#8a5bd6', 'Échinodermes': '#d6456b', 'Céphalocordés': '#3f8fb5', 'Urochordés': '#3f8fb5', 'Cyclostomes': '#5679c9',
    'Chondrichthyens': '#4664b8', 'Actinoptérygiens': '#1f8fd1', 'Dipneustes': '#1c8c95', 'Lissamphibiens': '#2f9e57', 'Mammifères': '#b5552f', 'Sauropsidés': '#6d9a1f', 'Oiseaux': '#3d8f7c' };window.REPLI=()=>'🔬';
let retourCarte=null;
function ouvrirCarte(a,voir){const X=$('#explore'),id=i=>document.getElementById(i);if(X.hidden)retourCarte=document.activeElement;window.CARTE?.fin();
  X.replaceChildren($('#gabarit').content.cloneNode(true));X.hidden=false;M.inert=true;document.body.style.overflow='hidden';
  const all=[],de0=new Map;(function f(x,up){const n={name:x.n||x.u,latin:x.la||'',up,kids:[],d:up?up.d+1:0,id:all.length,x};all.push(n);de0.set(x,n);up?.kids.push(n);
    if(x.sp){n.sp=1;if(x.e)n.em=x.e;else if(typeof x.s==='string'){const[,w,h,p]=x.s.match(/^(\S+) (\S+) ([^]*)$/);n.sil='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><path d="${p}"/></svg>`)}else if(x.s)n.sil=x.s;return}
    n.un=!x.n;x.k.forEach(k=>f(k,n))})(DATA.arbres[a],null);
  const root=all[0],dep=['Archées','Thermoproteota et eucaryotes','Eucaryotes','Amorphea','Diaphorétiques','Archéplastides'],lien=t=>`<p>${wiki(t.replace(/ \(.*/,''))}</p>`;
  id('nbEsp').textContent=all.filter(n=>n.sp).length+' espèces';id('quelArbre').value=a;id('quelArbre').onchange=e=>{ouvrirCarte(e.target.value);id('quelArbre').focus()};id('fermer').onclick=fermerCarte;
  const C=creerMAP({$:id,TINT,all,WIDE:['Archées','Eucaryotes','Chlorobiontes'],R:Math.max(1500,all.filter(n=>n.sp).length*17),dark:()=>{const t=document.documentElement.dataset.theme;return t?t==='dark':matchMedia('(prefers-color-scheme:dark)').matches},depart:a==='o'?all.filter(n=>n===root||has(dep,n.name)):lignee(GR['d:Eucaryotes'].up).map(x=>de0.get(x)),seul:a==='o',
    pic:(n,c='em')=>n.em?`<span class="${c}">${n.em}</span>`:!n.sil?'':n.sil.map?vignette(n.sil,c,n.latin):`<img class="sil ${c}" src="${n.sil}" alt="">`,
    fiche:n=>`<p><i>${esc(n.latin)}</i></p>${typeof ETY=='function'?ETY(n.latin,1):''}${de(n.x)?`<p><b>Apparition estimée :</b> ${de(n.x)[1]}</p>`:''}${lien(n.latin)}`,
    corps:n=>{if(n.un)return"<p>Ce regroupement n'a pas de nom courant.</p>"+(n.kids.some(k=>k.name==='Eucaryotes')?`<p>${DEUX}</p>`:'');const f=FI[a+':'+n.name],d=dg({a,n:n.name});return`${n.name==='Archées'||n.name==='Eucaryotes'?`<p>${DEUX}</p>`:''}${f?.c?`<p><b>${f.t==='S'?(plus(f)?'Caractères':'Caractère')+' du groupe':'Pour le reconnaître'} :</b> ${esc(f.c)}</p>`:''}${typeof ETY=='function'?ETY(n.name):''}${d?`<p><b>Apparition estimée :</b> ${d[1]}</p>`:''}${f?.w?`<p>${wiki(f.w)}</p>`:lien(n.name)}`}});
  window.CARTE=C;id('fermer').focus();
  if(voir?.length===3){const[x,y,z]=voir.map(v=>de0.get(v));C.trio({opts:[x,y,z],good:[x,y],odd:z,P:C.lca(x,y),T:C.lca(x,z)})}else if(voir)C.show(de0.get(voir[0]))}
function fermerCarte(){window.CARTE?.fin();window.CARTE=null;$('#explore').hidden=true;$('#explore').replaceChildren();M.inert=false;document.body.style.overflow='';if(retourCarte?.isConnected)retourCarte.focus({preventScroll:true})}
$('#explore').addEventListener('keydown',e=>{if(e.key==='Escape'&&e.target.tagName!=='INPUT')fermerCarte()});
const bTrio=(f,q)=>`<p><button class="b" data-carte="${f.a}|${q.map(x=>ESP[f.a].indexOf(x)).join('|')}">Voir dans l'arbre</button></p>`,bGroupe=f=>`<p><button class="b" data-groupe="${esc(f.id)}">Voir ce groupe dans l'arbre</button></p>`;
document.addEventListener('click',e=>{const t=e.target.closest('[data-carte]'),g=e.target.closest('[data-groupe]');
  if(t){const[a,...l]=t.dataset.carte.split('|');ouvrirCarte(a,l.map(i=>ESP[a][i]))}else if(g){const f=FI[g.dataset.groupe];ouvrirCarte(f.a,[f.g])}});
/* ── Tutoriel animé : la page se rejoue elle-même dans un cadre, sans toucher à la progression ── */
const PAS=[
 {say:"Bienvenue dans l'entraînement. Le but : apprendre à reconnaître les groupes, et t'en souvenir longtemps.",at:'h1'},
 {say:"Choisis un domaine. La barre montre combien de groupes tu as déjà vus.",at:'.jeux'},
 {say:"La séance du jour réunit les groupes à revoir et quelques nouveaux.",at:'.appel',go:'#go'},
 {say:"Trois organismes. Lesquels partagent l'ancêtre commun le plus récent ? Attention, la ressemblance peut tromper.",at:'.trio'},
 {say:"Bloqué ? Demande un indice. Le groupe reviendra alors un peu plus tôt en révision.",at:'#aide',go:'#aide'},
 {say:"Touche les deux plus proches parents, puis valide.",at:'.trio',go:()=>[...document.querySelectorAll('.esp')].filter(e=>!/requin/i.test(e.textContent))},
 {say:"Ta réponse est vérifiée tout de suite.",at:'#val',go:'#val'},
 {say:"Dauphin et vache sont réunis dans un groupe plus petit, donc plus récent. Cette parenté repose sur de nombreux caractères, pas sur un seul.",at:'#par'},
 {say:"« Voir dans l'arbre » replace les trois espèces dans l'arbre du vivant. Tu peux aussi l'explorer librement depuis l'accueil.",at:'#par [data-carte]'},
 {say:"L'arbre est connu. Cherche maintenant la nouveauté apparue chez l'ancêtre commun de ce groupe.",at:'.car'},
 {say:"Un mot inconnu ? Ouvre « Comprendre ce caractère » : tu y trouves une explication et un lien.",at:()=>document.querySelector('.op'),go:()=>[document.querySelector('.op summary')]},
 {say:"Choisis ta réponse.",at:'.car',go:()=>[[...document.querySelectorAll('[data-o]')].find(b=>/lactéales/.test(b.textContent))]},
 {say:"Les autres caractères sont expliqués aussi : l'un est plus ancien, l'autre appartient à une autre lignée.",at:'.car'},
 {say:"La fiche rappelle le caractère, le piège et un mémo. Tu peux écrire le tien.",at:'#mm'},
 {say:"La prochaine révision est calculée d'après ta réponse : plus tu sais, plus elle est éloignée.",at:'#nx',go:()=>[document.querySelector('#nx'),()=>document.querySelector('#ac')]},
 {say:"Ta progression reste dans ce navigateur. Une sauvegarde permet de la reprendre ailleurs.",at:'#sv',go:'#sv summary'},
 {say:"C'est tout ! Dix minutes de temps en temps valent mieux qu'une longue séance."}];
function tutoriel(at,run){document.getElementById('cadre')?.remove();const c=document.createElement('iframe');c.id='cadre';c.title='Tutoriel';
  const fin='</'+'script>',avant=`<script>window.TUTO=1;let _s=7;Math.random=()=>{_s=_s+0x6D2B79F5|0;let t=Math.imul(_s^_s>>>15,1|_s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};try{Storage.prototype.setItem=()=>{};Storage.prototype.getItem=()=>null}catch(e){}${fin}`,
   apres=`<script>const TOUR=PAS,TOUR_AT=${at},TOUR_RUN=${run},graine=()=>{};${JSON.parse(document.getElementById('tour').textContent)}${fin}`;
  c.srcdoc=('<!DOCTYPE html>'+document.documentElement.outerHTML).replace('<head>',()=>'<head>'+avant).replace(/<\/body>(?![^]*<\/body>)/,()=>apres+'</body>');document.body.append(c);document.body.style.overflow='hidden';c.focus()}
if(!window.TUTO)addEventListener('message',e=>{const c=document.getElementById('cadre');if(!c||e.source!==c.contentWindow)return;if(e.data?.tuto!==undefined)tutoriel(e.data.tuto,e.data.run);else{c.remove();document.body.style.overflow='';accueil()}});
if(!reprendreSeance())accueil();
