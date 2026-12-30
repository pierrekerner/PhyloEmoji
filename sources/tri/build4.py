"""Copie du jeu avec un quatrième volet, « S'entraîner ». Les trois jeux existants restent octet pour octet ceux de phyloemoji.html.
Les fiches (critères, pièges, mémos, explications) sont dans un bloc JSON à part, id="g-fiches"."""
import re,json,gzip,sys
sys.argv=['x'];src=open('build.py').read();src=src[:src.index("# 1. jeu d'origine")]
src=src.split("PL=json.load")[0];exec(src)            # outils : rep, js, css, page, FONT
H=open('phyloemoji.html').read();E=open('../ent/entrainement.html').read()
# --- page d'entraînement
ETJ_=lambda:open('../etym/ety.js').read()+open('../etym/photo.js').read()
fo=open('../at/font.html').read();E=rep(E,fo,'%%FONT%%')
m=re.search(r'const DATA=(\{.*\}),PL=(\{.*?\});\n',E);DATA=json.loads(m[1]);DATES=DATA.pop('dates');E=E[:m.start()]+'const DATA="%%FICHES%%",PL='+m[2]+';DATA.dates="%%DATES%%";\n'+E[m.end():]
E=rep(E,'<span class="maq">Maquette à essayer</span>','');E=rep(E,"PhyloEmoji : maquette de l'entraînement","PhyloEmoji : s'entraîner")
E=rep(E,'/* ── Mémoire ── */',ETJ_()+'/* ── Mémoire ── */');E=rep(E,'phyloemoji-entrainement-maquette','phyloemoji-entrainement');
a=E.index('  <details><summary>Outils de test');b=E.index('</details>',a)+10;E=E[:a]+E[b:].lstrip('\n')
E=rep(E,'<p class="dit" id="dit" role="status"></p></div></details>','<p class="dit" id="dit" role="status"></p><button class="b l" id="zero">Effacer ma progression</button></div></details>')
E=re.sub(r"  M\.querySelectorAll\('\[data-s\]'\).*?\n",'',E)
E=rep(E,'<button class="b l" id="stop">Arrêter</button>','<span><button class="b l" data-signaler>Signaler</button><button class="b l" id="stop">Arrêter</button></span>')
E=rep(E,"\nif(!reprendreSeance())accueil();\n","""
let enCours=null;const suite0=suite;suite=function(){enCours=file[0]?.f||null;suite0()};
window.CONTEXTE=()=>enCours&&document.querySelector('#stop,#res')?`Fiche ${enCours.n} (${enCours.j})`+(document.querySelector('.esp')?' : '+[...document.querySelectorAll('.esp b')].map(b=>b.textContent).join(', '):''):'';
document.addEventListener('click',e=>{if(e.target.closest('[data-signaler]')&&!window.TUTO)parent.postMessage({avis:1},'*')});
if(window.DEPART_TUTO||window.CIBLE||!reprendreSeance())accueil();
if(!window.TUTO){addEventListener('message',e=>{if(e.source===parent&&has(JEUX,e.data?.domaine)&&!$('#stop')&&!$('#res')){S.r.jeu=e.data.domaine;sauver();accueil()}});addEventListener('message',e=>{if(e.source===parent&&e.data==='tutoriel'&&!document.getElementById('cadre'))tutoriel(0,true)});if(window.DEPART_TUTO)tutoriel(0,true);else if(window.CIBLE)cibler(window.CIBLE);addEventListener('message',e=>{if(e.source===parent&&Array.isArray(e.data?.groupes)&&!document.getElementById('cadre'))cibler(e.data.groupes)})}
""")
assert not re.search(r'maquette|Maquette',E),re.findall(r'.{60}[Mm]aquette.{40}',E)
i=E.index('<script>/*CARTE*/');E=E[:i]+'<!--%%-->'.replace('<!--%%-->','<i id="ICI"></i>')+E[E.index('/*FINCARTE*/</script>')+21:]
E=page(E);E=rep(E,'<i id="ICI"></i>','<script>%%CARTE%%</script>')
assert E.count('"%%FICHES%%"')==1
J=lambda x:json.dumps(x,ensure_ascii=False,separators=(',',':')).replace('</','<\\/').replace('<!--','\\u003c!--').replace('\u2028','\\u2028')
# --- jeu d'origine : dates d'apparition des espèces et des groupes (seule différence avec la version en ligne)
def dater(o):
    LI='Pour une espèce\u00a0: séparation de sa lignée d\'avec ses plus proches parents connus\u00a0; l\'espèce elle-même peut être plus récente.'
    o=rep(o,'racine=(()=>','DATES="%%DATES%%",dE=e=>DATES.e[e.latin]?`<p class="date"><strong>Apparition estimée\u00a0:</strong> ${DATES.e[e.latin][1]}</p>`:"",dG=e=>DATES.g[e.nom||e.name]?`<p class="date"><strong>Apparition estimée\u00a0:</strong> ${DATES.g[e.nom||e.name][1]}</p>`:"",pli=h=>h&&innerWidth<601?`<details class="fait"><summary><strong>Nom et apparition du groupe</strong></summary><div>${h}</div></details>`:h,racine=(()=>')
    o=rep(o,'<p>${e.desc}${lien(e.wiki)}</p></details>`','<p>${e.desc}${lien(e.wiki)}</p>${dE(e)}</details>`')
    o=rep(o,'${lien(a.P.wiki)}</p>`:""}','${lien(a.P.wiki)}</p>`:""}${pli(dG(a.P))}')
    o=rep(o,'<p>${e.o.desc}</p>`,corps:','<p>${e.o.desc}</p>${dE(e.o)}`,corps:')
    o=rep(o,'${e.o.desc?`<p>${e.o.desc}</p>`:""}${e.un?','${e.o.desc?`<p>${e.o.desc}</p>`:""}${dG(e.o)}${e.un?')
    o=rep(o,'Ce sont des estimations, révisées régulièrement.','Ce sont des estimations, révisées régulièrement.</p><p>Apparition d\'un groupe\u00a0: entre la séparation d\'avec sa lignée sœur et le dernier ancêtre commun de ses membres. '+LI+' Dates d\'espèces\u00a0: '+str(NET)+' arbres datés publiés, réunis par <a href="https://github.com/phylotastic/datelife">DateLife</a>, cités dans chaque fiche. Quand aucune date propre n\'a été trouvée, la fiche le dit et donne un âge maximal.</p><p>')
    return o
NET=len(open('../dates_sources.txt').read().split('\n'))
# --- étymologies : aide commune, ajoutée au jeu d'origine, à DEOV et à l'entraînement, et jeu PhyloÉtymo
ETJ=ETJ_();ETD=json.load(open('../etym/etym.json'))
def etym(o):
    o=rep(o,'DATES="%%DATES%%",dE=e=>','DATES="%%DATES%%",dE=e=>ETY(e.latin,1)+dE0(e),dG=e=>ETY(e.nom||e.name)+dG0(e),dE0=e=>');o=rep(o,'dG=e=>DATES.g','dG0=e=>DATES.g')
    k=o.index('<script>');return o[:k]+'<script>'+ETJ+'</script>'+o[k:]
EP=open('../etym/page.html').read();EP=rep(EP,'%%JS%%',ETJ+open('../etym/jeu.js').read());EP=page(EP)
assert '"%%ETYM%%"' in EP
# --- accueil
i=H.index('<script>',H.rindex('type="application/json"'));i=H.index('<script>',H.index('</script>',H.rindex('type="application/json"')));h,s=H[:i],H[i:]
g0=re.search(r'<script type="application/json" id="g-origine">(.*?)</script>',h,re.S)[1];h=rep(h,g0,J(etym(dater(json.loads(g0)))))
g1=re.search(r'<script type="application/json" id="g-deov">(.*?)</script>',h,re.S)[1];d1=json.loads(g1);k=d1.index('<script>');h=rep(h,g1,J(d1[:k]+'<script>'+ETJ+'</script>'+d1[k:]))
ref=re.findall(r'<script type="application/json" id="(g-[^"]+)">(.*?)</script>',h,re.S);avant=dict(ref);assert len(avant)==5,avant.keys()
h=h.replace('"Trois jeux pour','"Quatre jeux et un entraînement pour',1) if '"Trois jeux pour' in h else h
h=rep(h,"KIKEPLUPROCHDEKI ? Trois jeux pour s'entraîner à lire l'arbre du vivant.","KIKEPLUPROCHDEKI ? Quatre jeux et un entraînement guidé pour lire l'arbre du vivant.")
h=rep(h,'‹ Les trois jeux','‹ Accueil')
n=len(DATA['fiches'])
ART='''<svg class="art" viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#d9f3ea"/><g font-size="15" font-weight="800" text-anchor="middle" fill="#124a3c"><text class="a d1" x="160" y="25">Jour 1</text><text class="a d2" x="160" y="25">Jour 12</text></g><rect class="a g1" x="16" y="38" width="190" height="90" rx="20" fill="#ffd9d4"/><rect class="a g2" x="114" y="38" width="190" height="90" rx="20" fill="#bfeac9"/><g font-size="54" text-anchor="middle"><text x="62" y="103">🦈</text><text x="160" y="103">🐬</text><text x="258" y="103">🐄</text></g><g fill="none" stroke-width="5"><rect class="a t1" pathLength="1" stroke-dasharray="1" x="16" y="38" width="190" height="90" rx="20" stroke="#d92d20"/><rect class="a t2" pathLength="1" stroke-dasharray="1" x="114" y="38" width="190" height="90" rx="20" stroke="#1f9d55"/></g><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><g class="a m1"><circle cx="111" cy="128" r="14" fill="#d92d20" stroke-width="3"/><path d="M106 123l10 10m0-10l-10 10"/></g><g class="a m2"><circle cx="209" cy="128" r="14" fill="#1f9d55" stroke-width="3"/><path d="M202.500 128.500l5 5 8.500-9.500"/></g></g><g fill="#8fc7b4"><circle cx="61" cy="150" r="3"/><circle cx="79" cy="150" r="3"/><circle cx="97" cy="150" r="3"/><circle cx="115" cy="150" r="3"/><circle cx="133" cy="150" r="3"/><circle cx="151" cy="150" r="3"/><circle cx="169" cy="150" r="3"/><circle cx="187" cy="150" r="3"/><circle cx="205" cy="150" r="3"/><circle cx="223" cy="150" r="3"/><circle cx="241" cy="150" r="3"/><circle cx="259" cy="150" r="3"/></g><circle class="a jr" cx="61" cy="150" r="6.500" fill="#124a3c"/></svg>'''
CARD=f'''<article class="ent">{ART}<div><h2>S'entraîner</h2><p>Apprends à reconnaître {n} groupes, avec des critères, des pièges à éviter et des mémos. Les révisions s'espacent à mesure que tu retiens.</p><div class="b"><button class="go" data-j="entrainement">Commencer</button><button data-t="entrainement">Tutoriel</button></div></div></article>'''
ART2='''<svg class="art" viewBox="0 0 320 170" aria-hidden="true"><rect width="320" height="170" fill="#ffe9c7"/><g font-weight="900" text-anchor="middle"><g class="a y1"><rect x="22" y="30" width="130" height="56" rx="14" fill="#fff" stroke="#9a3d12" stroke-width="5"/><text x="87" y="67" font-size="26" fill="#9a3d12">di-</text></g><g class="a y2"><rect x="168" y="30" width="130" height="56" rx="14" fill="#fff" stroke="#0b6157" stroke-width="5"/><text x="233" y="67" font-size="26" fill="#0b6157">-ptère</text></g><g class="a y3" font-size="19" fill="#4b2a10"><text x="87" y="112">deux</text><text x="233" y="112">aile</text></g><text class="a y4" x="160" y="152" font-size="34">🪰</text></g></svg>'''
CARD2=f'''<article class="ent ety"><div><h2>PhyloÉtymo</h2><p>Que veulent dire Diptères, Mammifères ou <i>Drosophila</i> ? Retrouve le sens des noms de {len(ETD['g'])} groupes et {len(ETD['e'])} espèces à partir de leurs racines grecques et latines.</p><div class="b"><button class="go" data-j="etymo">Jouer</button><button data-t="etymo">Tutoriel</button></div></div>{ART2}</article>'''
k=h.index('</div><footer>') if '</div><footer>' in h else h.index('</article></div>')+10
h=h[:k]+CARD2+CARD+h[k:]
k=h.rindex('</style>');h=h[:k]+css('.d1{animation-name:d1!important}@keyframes d1{0%{opacity:0}3%,42%{opacity:1}45%,100%{opacity:0}}.d2{animation-name:d2!important}@keyframes d2{0%,48%{opacity:0}51%,95%{opacity:1}100%{opacity:0}}.g1{animation-name:g1!important}@keyframes g1{0%,20%{opacity:0}28%,40%{opacity:1}45%,100%{opacity:0}}.g2{animation-name:g2!important}@keyframes g2{0%,62%{opacity:0}70%,93%{opacity:1}98%,100%{opacity:0}}.jr{animation-name:jr!important}@keyframes jr{0%,41%{transform:none}51%,97%{transform:translateX(198px)}100%{transform:none}}@media(prefers-reduced-motion:reduce){.d1,.g1{opacity:0}.jr{transform:translateX(198px)}}.y1{animation-name:y1!important}@keyframes y1{0%,55%,100%{transform:none}62%,94%{transform:translateX(9px)}}.y2{animation-name:y2!important}@keyframes y2{0%,55%,100%{transform:none}62%,94%{transform:translateX(-9px)}}.y3{animation-name:y3!important}@keyframes y3{0%,20%{opacity:0}28%,94%{opacity:1}100%{opacity:0}}.y4{animation-name:y4!important}@keyframes y4{0%,62%{opacity:0;transform:scale(.4)}70%,94%{opacity:1;transform:none}100%{opacity:0}}.y4{transform-box:fill-box;transform-origin:center}@media(max-width:900px){.ent.ety{flex-direction:column-reverse}}.ent.ety>svg.art{background:#ffe9c7}.ent{grid-column:1/-1}@media(max-width:900px){.ent.ety{grid-column:auto}.ent.ety>div{flex:1}.ent.ety .b{margin-top:auto}}@media(min-width:601px){.ent:not(.ety){flex-direction:row}}@media(min-width:601px) and (max-width:900px){.ent:not(.ety)>svg.art{width:46%;height:auto;aspect-ratio:auto;flex:none;background:#d9f3ea}}@media(min-width:901px){.ent{flex-direction:row}.ent>svg.art{width:38%;height:auto;aspect-ratio:auto;flex:none;background:#d9f3ea}.ent>div{padding:24px 28px}.ent .b{max-width:420px;width:100%}.ent p{font-size:18px}}')+h[k:]
h+=f'<script type="application/json" id="g-etymo">{J(EP)}</script>\n<script type="application/json" id="g-etym">{J(ETD)}</script>\n'
h+=f'<script type="application/json" id="g-entrainement">{J(E)}</script>\n<script type="application/json" id="g-fiches">{J(DATA)}</script>\n<script type="application/json" id="g-dates">{J(DATES)}</script>\n'
# --- script d'accueil : repris de hub.html, non minifié
NBE_=len(re.findall(r'(?m)^\s*\*',open('arbre.txt').read()));z=open('hub.html').read();z=z[z.index('<script>\n/* Chaque')+8:z.rindex('</script>')]
z=rep(z,"""atelier:"L'Atelier phylogénie"}""","""atelier:"L'Atelier phylogénie",entrainement:"S'entraîner",etymo:"PhyloÉtymo"}""")
z=rep(z,".replace('%%CARTE%%',()=>lire('g-carte'));",".replace('%%CARTE%%',()=>lire('g-carte')).replace('\"%%FICHES%%\"',()=>$('#g-fiches').textContent).replace('\"%%DATES%%\"',()=>$('#g-dates').textContent).replace('\"%%ETYM%%\"',()=>$('#g-etym').textContent);")
z=rep(z,"window.PAUSE=${!!tuto};","window.PAUSE=${!!tuto};${departEnt?'window.DEPART_TUTO=1;':''}${!tuto&&repr===j?'window.REPRENDRE=1;':''}${!tuto&&cible&&j=='entrainement'?`window.CIBLE=${JSON.stringify(cible)};`:''}")
z=rep(z,"catch(e){}`:'')+end;","catch(e){}`:'')+SECOURS+end;")
z=rep(z,"function route(){const[j,t]=location.hash.slice(1).split('/'),","""let departEnt=false,repr='',cible=null; // l'entraînement joue son tutoriel lui-même, par-dessus sa page
function route(){let[j,t]=location.hash.slice(1).split('/');departEnt=j=='entrainement'&&!!t;if(departEnt){t='';history.replaceState(null,'','#entrainement');if(F.entrainement){dire('entrainement','tutoriel');departEnt=false}}
  const """)
z=rep(z,"depart={tuto:0,run:true}}\nconst va","depart={tuto:0,run:true};departEnt=false;repr='';cible=null}\nconst va")
# révisions à faire aujourd'hui, annoncées dès l'accueil (lues dans la progression de l'entraînement)
h=rep(h,'<div id="jeux">','<section id="reprise" class="ruban" hidden><p><strong id="repriseN"></strong><span id="repriseD"></span></p><button class="go" id="continuer">Reprendre</button></section><section id="revoir" class="ruban" aria-live="polite" hidden><p><strong id="revoirN"></strong><span id="revoirD"></span></p><button class="go" id="reviser">Réviser</button></section><section id="guide"><h2>Par où commencer ?</h2><div><button id="debuter"><b>Je découvre</b><span>Un parcours guidé, avec 24 groupes connus</span></button><button data-j="deov"><b>Je révise le cours</b><span>Les espèces et les groupes de DEOV</span></button><button data-j="origine"><b>Je joue</b><span>Des parties rapides sur tout le vivant</span></button></div></section><section id="garde" class="ruban"><p><strong id="gardeN"></strong><span id="gardeD"></span></p><button id="garder">Sauvegarder ou reprendre</button></section><h2 id="tous">Tous les jeux</h2><div id="jeux">')
k=h.rindex('</style>');h=h[:k]+css('#guide{margin:0 0 26px}#guide h2,#tous{color:#fff;margin:0 0 12px}#guide>div{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}#guide button{text-align:left;padding:14px 18px;line-height:1.3}#guide b{display:block;font-size:20px;font-weight:900}#guide span{font-weight:600;font-size:16px;color:var(--soft)}@media(max-width:700px){#guide>div{grid-template-columns:1fr;gap:8px}#guide button{padding:10px 16px}}.ruban{display:flex;align-items:center;gap:14px 20px;flex-wrap:wrap;background:var(--card);color:var(--ink);border-radius:18px;padding:14px 18px;margin:0 0 18px}.ruban p{margin:0;flex:1 1 220px}.ruban strong{display:block;font-size:20px;font-weight:900}.ruban span{color:var(--soft)}.ruban button{flex:0 1 200px}@media(max-width:600px){.ruban button{flex:1 1 100%}}.ruban+.ruban{margin-top:-6px}.pr{margin:10px 0 12px!important;font-size:15px;color:var(--soft)}.pr i{display:block;height:7px;border-radius:7px;background:var(--line);overflow:hidden;margin-bottom:5px}.pr i b{display:block;height:100%;background:#6a4bc9}')+h[k:]
z=rep(z,"addEventListener('hashchange',route);route();","""function aRevoir(){let c={},p=0;try{const t=JSON.parse(localStorage.getItem('phyloemoji-entrainement'));if(t&&t.v===1)c=t.c||{}}catch(e){}
  const jour=d=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5),j=jour(new Date),n={};
  if(Object.keys(c).length)for(const f of JSON.parse($('#g-fiches').textContent).fiches)if(c[f.id]&&jour(new Date(c[f.id][2]))<=j){n[f.j]=(n[f.j]||0)+1;p++}
  $('#revoir').hidden=!p;$('#revoirN').textContent=`${p} groupe${p>1?'s':''} à revoir aujourd'hui`;$('#revoirD').textContent=Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${k} : ${v}`).join(', ')}
const domaine=d=>{if(F.entrainement)dire('entrainement',{domaine:d});else try{const t=JSON.parse(localStorage.getItem('phyloemoji-entrainement'));if(t){t.r.jeu=d;localStorage.setItem('phyloemoji-entrainement',JSON.stringify(t))}}catch(e){}va('entrainement')};
$('#reviser').onclick=()=>domaine($('#revoirD').textContent.split(' : ')[0]);$('#debuter').onclick=()=>domaine('Débuter');   // « Réviser » ouvre le domaine qui a le plus de révisions
/* Où en est-on dans chaque jeu ? Lu dans ce que chaque jeu garde sur l'appareil. */
const lu=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}},s1=(n,m)=>`${n} ${m}${n>1?'s':''}`;
function bilanDe(lu){const o=lu('phyloemoji-origine'),d=lu('phyloemoji-deov'),x=lu('deov-exos'),y=lu('phyloemoji-etymo'),e=lu('phyloemoji-entrainement'),T={},cle=k=>Object.keys(k||{}).length;
  const jour=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5),part=(v,t)=>t?Math.min(100,v/t*100):0;
  if(cle(o.especes))T.origine=[part(cle(o.especes),NBE),`${s1(cle(o.especes),'espèce')} rencontrée${cle(o.especes)>1?'s':''} sur ${NBE}`+(o.erreurs?.length?`, ${s1(o.erreurs.length,'erreur')} à revoir`:'')];
  if(d.n)T.deov=[part(d.bons,d.n),`${s1(d.bons,'bonne réponse').replace('bonne réponses','bonnes réponses')} sur ${d.n}`+(d.err?.length?`, ${s1(d.err.length,'erreur')} à revoir`:'')];
  if(cle(x))T.atelier=[part(cle(x),24),`${s1(cle(x),'notion')} travaillée${cle(x)>1?'s':''} sur 24`];
  if(y.n){const n=Object.values(y.rev||{}).filter(r=>r[1]<=jour).length;T.etymo=[part(y.ok,y.n),`${s1(y.ok,'bonne réponse').replace('bonne réponses','bonnes réponses')} sur ${y.n}`+(n?`, ${s1(n,'nom')} à revoir aujourd'hui`:'')]}
  if(cle(e.c)){const b=Object.values(e.c).filter(c=>c[0]>=21).length;T.entrainement=[part(cle(e.c),NBF),`${s1(cle(e.c),'groupe')} vu${cle(e.c)>1?'s':''} sur ${NBF}`+(b?`, ${b} bien retenu${b>1?'s':''}`:'')]}
  return T}
function bilans(){const T=bilanDe(lu),o=lu('phyloemoji-origine'),d=lu('phyloemoji-deov'),y=lu('phyloemoji-etymo'),a=lu('deov-exos-partie'),v=!!Object.keys(T).length;
  $('#gardeN').textContent=v?'Ta progression':'Tu as déjà joué ailleurs ?';$('#gardeD').textContent=v?"Elle n'existe que dans ce navigateur. Sauvegarde-la pour ne pas la perdre ou la reprendre ailleurs.":'Reprends ta progression avec un lien, un code ou un fichier.';$('#garder').textContent=v?'Sauvegarder ou reprendre':'Reprendre';
  document.querySelectorAll('.pr').forEach(z=>z.remove());
  for(const j in T){const b=$(`article [data-j=${j}]`)?.closest('.b');if(!b)continue;const p=document.createElement('p');p.className='pr';p.innerHTML='<i><b></b></i><span></span>';p.querySelector('b').style.width=T[j][0]+'%';p.lastChild.textContent=T[j][1];b.before(p)}
  const P=[['origine',o.partie,o.partie&&o.partie.total],['deov',d.p,d.p&&d.p.i],['etymo',y.p,y.p&&y.p.r],['atelier',a.qs&&a,a.i]].filter(z=>z[1]).sort((u,v)=>(v[1].t||0)-(u[1].t||0))[0];
  $('#reprise').hidden=!P;if(P){$('#repriseN').textContent='Partie en cours : '+NOM[P[0]];$('#repriseD').textContent=`Question ${P[2]+1}`;$('#continuer').onclick=()=>{repr=P[0];if(F[P[0]]){dire(P[0],'reprendre');repr=''}va(P[0])}}}
const maj=()=>{aRevoir();bilans()};addEventListener('hashchange',()=>{if(!location.hash.slice(1))maj()});document.addEventListener('visibilitychange',()=>{if(!document.hidden)maj()});maj();
%%COFFRE%%/* « M'entraîner sur ces groupes », demandé par un jeu à la fin d'une partie */
addEventListener('message',e=>{const k=Object.keys(F).find(x=>F[x].contentWindow===e.source);if(!k||k.endsWith('/t')||!Array.isArray(e.data?.entrainer))return;const l=e.data.entrainer.filter(x=>typeof x=='string').slice(0,30);if(F.entrainement)dire('entrainement',{groupes:l});else cible=l;va('entrainement')});
addEventListener('hashchange',()=>{location.hash.startsWith('#progression=')?lienRecu():route()});location.hash.startsWith('#progression=')?lienRecu():route();""")
z=rep(z,'%%COFFRE%%',open('coffre.js').read())
import hashlib;EMS=open('emojis.js').read().replace('%%EMOJIS%%',open('planche/emojis.txt').read().strip()).replace('%%EMV%%','?v='+hashlib.md5(open('planche/phyloemoji-emojis.webp','rb').read()).hexdigest()[:8])
z='const NBE=%d,NBF=%d;\n'%(NBE_,n)+EMS+z
s='<script>'+js(z)+'</script>'+s[s.index('</script>')+9:]
out=h+s
ap=dict(re.findall(r'<script type="application/json" id="(g-[^"]+)">(.*?)</script>',out,re.S))
assert all(ap[k]==v for k,v in avant.items());print('blocs existants inchangés',list(avant))
open('../jeu4/phyloemoji.html','w').write(out)
print('total',len(out.encode()),'gzip',len(gzip.compress(out.encode())),'fiches',n,len(ap['g-fiches']))
