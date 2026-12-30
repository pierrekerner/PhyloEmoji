const $=s=>document.querySelector(s),M=$('#m'),pick=a=>a[Math.random()*a.length|0],mel=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const pl=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(),CLE='phyloemoji-etymo';
const SRC={G:['Liddell-Scott-Jones','https://github.com/PerseusDL/lexica'],L:['Lewis et Short','https://github.com/PerseusDL/lexica'],W:['GCIDE','https://gcide.gnu.org.ua/'],J:['Jobling, Helm Dictionary of Scientific Bird Names (2010)'],M:['Walter et Avenas, Histoire des noms des mammifères (2003)'],O:['Walter et Avenas, Histoire du nom des oiseaux (2010)'],P:['Walter et Avenas, Histoire du nom des poissons (2011)'],B:['Walter et Avenas, Histoire du nom des arbres (2017)'],Y:['Yancey, Origins from Mythology of Biological Names (1945)']};
const PER=n=>k=>`https://www.perseus.tufts.edu/hopper/text?doc=Perseus%3Atext%3A1999.04.00${n}%3Aentry%3D`+encodeURIComponent(k).replace(/[()'*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase()),ART={G:PER(57),L:PER(59),W:k=>'https://gcide.gnu.org.ua/?q='+encodeURIComponent(k)+'&define=Define'};
const src=r=>{const s=SRC[r[2]];if(!r[2])return'origine à confirmer';if(s&&!s[1])return s[0];const u=s?r[4]?ART[r[2]](r[4]):s[1]:r[2],n=s?s[0]:/cnrtl/.test(u)?'CNRTL':/wiktionary/.test(u)?'Wiktionnaire en anglais':/en\.wikipedia/.test(u)?'Wikipédia en anglais':/etyfish/.test(u)?'ETYFish':/indexgenerum/.test(u)?'Palmer, Index generum mammalium (1904)':/doris/.test(u)?'DORIS':/biodiversitylibrary/.test(u)?'Agassiz, Nomenclator zoologicus (BHL)':/doi\.org/.test(u)?'Article d’origine':/plazi/.test(u)?'Duellman et al. (2016), Plazi':/ebeltz/.test(u)?'Beltz, noms des reptiles et amphibiens':/numerabilis/.test(u)?'Histoire des sciences médicales, 1997':'Source en ligne';return`<a href="${u}" target="_blank" rel="noopener" aria-label="${n}, article ${s&&r[4]?r[0]:''}">${n}${s&&r[4]?' : '+(r[2]=='W'?r[4]:r[0]):''}</a>`};
let S={mode:'g',niv:'',err:[],rev:null,n:0,ok:0,p:null};try{const t=JSON.parse(localStorage.getItem(CLE));if(t&&Array.isArray(t.err))S={...S,...t}}catch(e){}
/* Noms ratés : ils reviennent après 1, 3, 7, 16 puis 35 jours. rev = { nom : [étape, jour prévu] } */
const PAL=[1,3,7,16,35],jour=()=>{const d=new Date;return Math.floor((d-d.getTimezoneOffset()*6e4)/864e5)};
if(S.rev&&S.rev['Euryarchées']){S.rev.Methanobacteriati??=S.rev['Euryarchées'];delete S.rev['Euryarchées']}
if(S.rev&&S.rev['Crénarchées']){S.rev.Thermoproteota??=S.rev['Crénarchées'];delete S.rev['Crénarchées']}
if(!S.niv)S.niv=S.n?'e':'d';if(!S.rev){S.rev={};for(const k of S.err)S.rev[k]=[0,jour()]}
const sauver=()=>{try{localStorage.setItem(CLE,JSON.stringify(S))}catch(e){}};
/* Entrées : un groupe, ou un mot d'un nom d'espèce. Le quiz ne prend que les racines attestées par un dictionnaire. */
/* Groupes dont le nom français ne montre pas la racine : on affiche aussi leur nom savant */
const E=[],vus={};
for(const n in ET.g){const[ids,sens]=ET.g[n];E.push({k:'g:'+n,t:'g',n:n.replace(/ \(.*/,''),cle:n,ids,sens,sav:SAV[n]})}
for(const l in ET.e)ET.e[l].forEach(([mot,ids,sens],i)=>{const k='e:'+mot+(i?'':'*');if(vus[k])return;vus[k]=1;E.push({k,t:'e',n:mot,cle:l,ids,sens,em:ET.i[l]})});
for(const x of E)x.sens=x.sens.replace(/« ?/g,'“').replace(/ ?»/g,'”');
const tr=r=>{const t=lat(r[0]);return t?`<em class="tr">${t}</em>`:''};
const FLOU=/discut|sais pas|selon toute/,sur=x=>x.ids.length&&!FLOU.test(x.sens)&&x.ids.every(i=>ET.r[i]&&ET.r[i][2]&&!FLOU.test(ET.r[i][1]));
/* Trop facile si le sens reprend le nom : « famille de la vipère » pour Vipéridés. */
const transparent=x=>{const m=pl(x.n);return pl(x.sens).split(/[^a-z]+/).some(w=>w.length>3&&m.startsWith(w.slice(0,Math.max(4,Math.min(5,w.length)))))};
const J=E.filter(x=>sur(x)&&!transparent(x)&&!/^(famille|sous-famille|ordre|groupe) /.test(x.sens)),PAR={};for(const x of J)PAR[x.k]=x;
const FAM={};for(const x of E)for(const i of new Set(x.ids))if(ET.r[i])(FAM[i]=FAM[i]||[]).push(x);
/* un même mot (Felis, felis) n'est cité qu'une fois */
const uniques=(l,deja=[])=>{const v=new Set(deja.map(y=>pl(y.n)));return l.filter(y=>!v.has(pl(y.n))&&v.add(pl(y.n))).map(y=>parle(y))};
const noms=(i,sauf,n=6)=>{const l=uniques(FAM[i],sauf?[sauf]:[]);return l.length>n?l.slice(0,n).join(', ')+'…':l.join(', ')};
const parle=x=>x.t!='g'?`<i>${x.n}</i>`:x.sav?`${x.n} (<i>${x.sav}</i>)`:x.n;
/* En Découverte, on s'en tient aux racines qui servent dans plusieurs noms */
const courant=x=>x.ids.some(i=>new Set(FAM[i].map(y=>y.n)).size>2);
const dues=()=>Object.keys(S.rev).filter(k=>PAR[k]&&S.rev[k][1]<=jour());
function noter(x,ok,ind){const r=S.rev[x.k],j=jour();if(!ok){S.rev[x.k]=[0,j+1];const l=Object.keys(S.rev);if(l.length>150)delete S.rev[l[0]]}
  else if(r&&r[1]<=j){if(ind)r[1]=j+PAL[r[0]];else if(r[0]>=PAL.length-1)delete S.rev[x.k];else{r[0]++;r[1]=j+PAL[r[0]]}}S.err=Object.keys(S.rev)}
const prochaine=()=>{const l=Object.keys(S.rev).filter(k=>PAR[k]).map(k=>S.rev[k][1]).filter(d=>d>jour());if(!l.length)return'';const d=Math.min(...l),n=l.filter(x=>x===d).length;return`Prochaine révision ${d-jour()===1?'demain':`dans ${d-jour()} jours`} : ${n} nom${n>1?'s':''}.`};
/* ── Accueil ── */
function accueil(){Q=null;const du=dues().length,P=S.p;M.innerHTML=`<h1>PhyloÉtymo</h1><p>Chaque nom savant raconte quelque chose. Retrouve ce que veulent dire les noms des groupes et des espèces du jeu.</p>
  <div class="opt trois" id="modes">${[['g','Groupes','Arthropodes, Diptères…'],['e','Espèces','Noms en latin'],['t','Tout','Groupes et espèces']].map(([k,b,s])=>`<button data-m="${k}" aria-pressed="${S.mode==k}"><b>${b}</b><span>${s}</span></button>`).join('')}</div>
  <div class="opt deux" id="niv">${[['d','Découverte','Racines courantes, sens affichés'],['e','Expert','Toutes les racines, sens cachés']].map(([k,b,s])=>`<button data-n="${k}" aria-pressed="${S.niv==k}"><b>${b}</b><span>${s}</span></button>`).join('')}</div>
  <button class="go" id="start">Jouer 10 questions</button>
  <div class="opt">${P?`<button id="repr">Reprendre (question ${P.r+1} sur ${P.k.length})</button>`:''}${du?`<button id="err">Revoir les noms ratés (${du} aujourd'hui)</button>`:''}<button id="rac">Explorer les ${Object.keys(FAM).length} racines</button></div>
  ${S.n?`<p class="note">Depuis le début : ${S.ok} bonne${S.ok>1?'s':''} réponse${S.ok>1?'s':''} sur ${S.n}. ${prochaine()}</p>`:''}
  <details><summary>D'où viennent ces étymologies ?</summary><p>Le sens des mots grecs et latins a été contrôlé dans deux dictionnaires : <a href="${SRC.G[1]}" target="_blank" rel="noopener">Liddell-Scott-Jones</a> pour le grec, <a href="${SRC.L[1]}" target="_blank" rel="noopener">Lewis et Short</a> pour le latin, tous deux diffusés par la Perseus Digital Library. Les mots d'autres langues viennent surtout du <a href="${SRC.W[1]}" target="_blank" rel="noopener">GCIDE</a>, du CNRTL, du Wiktionnaire, de DORIS et de la Biodiversity Heritage Library. La source de chaque racine est indiquée sur sa fiche.</p><p>En décembre 2026, environ 370 noms ont aussi été comparés à des sources spécialisées : LPSN pour les bactéries et les archées, la clé de Jobling (Birds of the World) pour les oiseaux, ETYFish pour les poissons, Reptile Database pour les reptiles, l'<i>Index generum mammalium</i> de Palmer (1904) pour les mammifères, California Plant Names pour les plantes, First Nature pour les champignons et le Dictionnaire de l'Académie française pour les noms courants. Les racines ont été relues dans deux autres dictionnaires, le Gaffiot pour le latin (<a href="https://gaffiot.fr/" target="_blank" rel="noopener">gaffiot.fr</a>) et le Bailly pour le grec (<a href="https://bailly.app/" target="_blank" rel="noopener">bailly.app</a>). AmphibiaWeb et Beltz ont servi pour les amphibiens. La formation des noms d'animaux a été comparée au <i>Nomenclator zoologicus</i> d'Agassiz (1842-1846), <a href="https://summagallicana.it/Agassiz_nomenclator_zoologicus/Agassiz_nomenclator_zoologicus_indice.htm" target="_blank" rel="noopener">transcrit par Elio Corti</a>, puis au Wiktionnaire en anglais pour les noms plus récents.</p><p>Le découpage des noms et leur traduction ont été rédigés par Claude et restent à relire. Une origine non vérifiée est signalée, et n'est jamais posée en question.</p><p>Les liens « Post Étymozoo » mènent aux articles et vidéos de Pierre Kerner.</p><p>Les liens « Étymothèque » mènent à sa série de vidéos, réalisée avec Aliciane Guitard. Alexa Sadier participe à l'épisode sur les chauves-souris, Eléa Héberlé à celui sur les couleurs. Les anecdotes sont résumées de leurs scripts.</p></details>`;
  M.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{S.mode=b.dataset.m;sauver();M.querySelectorAll('[data-m]').forEach(z=>z.setAttribute('aria-pressed',z===b))});
  M.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{S.niv=b.dataset.n;sauver();M.querySelectorAll('[data-n]').forEach(z=>z.setAttribute('aria-pressed',z===b))});
  $('#start').onclick=()=>partie();if($('#repr'))$('#repr').onclick=reprendre;if($('#err'))$('#err').onclick=()=>partie(mel(dues()).slice(0,10));$('#rac').onclick=racines;scrollTo(0,0)}
/* ── Questions ── */
/* Nom qui se devine : son sens en reprend un morceau (« vraies bactéries » pour Eubactéries). On ne pose alors que des questions sur ses racines. */
const devine=x=>{const n=pl(x.n);return pl(x.sens).split(/[^a-z]+/).some(w=>w.length>3&&!VIDE.test(w)&&n.includes(w.slice(0,Math.max(4,Math.min(6,w.length-1)))))},
 communes=x=>x.ids.filter(i=>new Set(FAM[i].map(y=>pl(y.n))).size>2&&!evident(ET.r[i])),
 enBlocs=x=>x.ids.length==2&&x.ids[0]!=x.ids[1]&&x.t=='g';
let Q=null,file=[],rang=0,bons=0,rates=[];
const bassin=()=>J.filter(x=>(S.mode=='t'||x.t==S.mode)&&(S.niv=='e'||courant(x))&&(!devine(x)||enBlocs(x)||communes(x).length));
const garder=()=>{S.p=rang&&rang<file.length?{t:Date.now(),k:file.map(x=>x.k),r:rang,b:bons,x:rates.map(x=>x.k)}:null;sauver()};
function reprendre(){const p=S.p;if(!p)return;const l=p.k.map(k=>PAR[k]);if(!l.every(Boolean)){S.p=null;sauver();return accueil()}file=l;rang=p.r;bons=p.b;rates=p.x.map(k=>PAR[k]).filter(Boolean);poser()}
function partie(l){file=l?l.map(k=>PAR[k]):[];rang=bons=0;rates=[];const B=mel(bassin()),pris=new Set,A=l?[]:mel(dues()).map(k=>PAR[k]).filter(x=>B.includes(x)).slice(0,3);B.unshift(...A);if(!l)for(const x of B){if(file.length>9)break;if(x.ids.some(i=>pris.has(i)))continue;x.ids.forEach(i=>pris.add(i));file.push(x)}if(!l)file=mel(file);poser()}
/* Deux réponses se confondent : même mot à la majuscule près, mêmes racines, ou sens dont l'un est contenu dans l'autre (« chat », « du chat ») */
const VIDE=/^(les?|la|l|un|une|des?|du|d|aux?|a|en|et|ou|qui|que|dont|son|sa|ses|dans|par|pour|tres|sorte|petite?s?|grande?s?|nom|forme|semblables?|sans|doute|selon)$/,
 cles=t=>new Set(pl(t.replace(/, (selon|en espagnol).*/,'')).split(/[^a-z]+/).filter(w=>w&&!VIDE.test(w)).map(w=>w.slice(0,5))),
 confus=(x,y)=>{if(pl(x.n)===pl(y.n)||x.ids.length&&[...new Set(x.ids)].sort().join()===[...new Set(y.ids)].sort().join())return true;
  const a=cles(x.sens),b=cles(y.sens),dans=(p,q)=>p.size>0&&[...p].every(w=>q.has(w));return dans(a,b)||dans(b,a)};
const proche=(x,champ)=>{const deja=new Set([x[champ]]),out=[],l=J.filter(y=>y!==x&&y.t==x.t&&y.sens!=x.sens&&!confus(x,y));
  for(const y of[...mel(l.filter(y=>y.ids.some(i=>x.ids.includes(i)))).slice(0,2),...mel(l)])if(out.length<3&&!deja.has(y[champ])&&!out.some(z=>pl(z.n)===pl(y.n))){deja.add(y[champ]);out.push(y)}return out};
/* Racine trop facile : forma, « forme » */
const evident=r=>{const m=pl(lat(r[0])||r[0]).slice(0,4);return pl(r[1]).split(/[^a-z]+/).some(w=>w.slice(0,4)===m)};
function poser(){if(rang>=file.length)return fin();const x=file[rang],ty=devine(x)?[]:/^mot /.test(x.sens)?['sens']:['sens','nom'];
  if(enBlocs(x))ty.push('blocs','blocs');
  const com=communes(x);if(com.length)ty.push('racine');if(!ty.length)ty.push('sens');
  const t=window.TYPE||pick(ty.filter(t=>t!=Q?.t).length?ty.filter(t=>t!=Q?.t):ty);Q={x,t};let h='',o=[];
  if(t=='sens'){o=mel([x,...proche(x,'sens')]).map(y=>({t:y.sens,ok:y===x}));h=`<h2>Que veut dire ce nom${x.t=='e'?(x.k.endsWith('*')?' de genre':", dans le nom de l'espèce"):''} ?</h2>${x.em?`<div class="em" aria-hidden="true">${x.em}</div>`:''}<p class="nom">${parle(x)}</p>${x.t=='e'?`<p class="sous"><i>${x.cle}</i>, ${ET.f[x.cle].toLowerCase()}</p>`:''}`}
  if(t=='nom'){o=mel([x,...proche(x,'n')]).map(y=>({t:parle(y),ok:y===x}));h=`<h2>${x.t=='g'?'Quel groupe porte':'Quel mot latin porte'} ce sens ?</h2><p class="nom" style="font-size:clamp(22px,6vw,32px)">« ${x.sens} »</p>`}
  if(t=='racine'){const i=pick(com),r=ET.r[i],d=new Set([r[1]]),l=[];for(const k of mel(Object.keys(FAM)))if(l.length<3&&ET.r[k][2]&&k!==i&&!ET.p.some(p=>p[0].includes(k)&&p[0].includes(i))&&!d.has(ET.r[k][1])&&!pl(ET.r[k][1]).split(/[^a-z]+/).some(w=>w.length>3&&pl(r[1]).includes(w))){d.add(ET.r[k][1]);l.push(k)}
    Q.i=i;{const vu=new Set([pl(x.n)]);Q.m=mel([x,...mel(FAM[i]).filter(y=>!vu.has(pl(y.n))&&vu.add(pl(y.n))).slice(0,2)])}o=mel([i,...l]).map(k=>({t:ET.r[k][1],ok:k===i}));h=`<h2>Ces noms ont une racine en commun. Que veut-elle dire ?</h2><p class="nom" style="font-size:clamp(22px,6vw,32px)">${Q.m.map(parle).join(', ')}</p><p class="sous">Racine : <b lang="${r[3]=='latin'?'la':'grc'}">${r[0]}</b> ${tr(r)} (${r[3]})</p>`}
  Q.o=o;M.innerHTML=`<div class="haut"><span>Question ${rang+1} sur ${file.length}</span><button id="stop">Arrêter</button></div><div class="bar"><i style="width:${rang/file.length*100}%"></i></div>`+(t=='blocs'?blocs(x):h+`<div class="opt rep" id="rep">${o.map((y,i)=>`<button data-o="${i}">${y.t}</button>`).join('')}</div>`)+'<div id="ind" aria-live="polite"></div><button class="aide" id="aide">Un indice</button><div id="res" aria-live="polite"></div>';
  Q.ind=0;$('#aide').onclick=()=>{Q.ind=1;$('#aide').remove();$('#ind').innerHTML=indice(x,t,o)};
  $('#stop').onclick=()=>rang?fin():accueil();
  M.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const ok=!!o[b.dataset.o].ok;M.querySelectorAll('[data-o]').forEach(z=>{z.disabled=true;if(o[z.dataset.o].ok)z.className='ok';else if(z===b)z.className='ko'});repondre(ok)});
  if(t=='blocs')jouerBlocs(x);scrollTo(0,0)}
/* Indice : une racine et son sens ; pour un nom d'une seule racine, deux mauvaises réponses en moins */
function indice(x,t,o){const dit=i=>`<b>${ET.r[i][0]}</b> ${tr(ET.r[i])} veut dire « ${ET.r[i][1].replace(/« ?/g,'“').replace(/ ?»/g,'”')} »`;
  if(t=='blocs'){if(S.niv=='d'){const i=pick(x.ids);M.querySelector(`.tu[data-i="${i}"]`).classList.add('piste');return`<p class="note">L'une des deux racines est entourée.</p>`}M.querySelectorAll('.tu').forEach(b=>{if(!b.querySelector('small'))b.insertAdjacentHTML('beforeend',`<small>${ET.r[b.dataset.i][1]}</small>`)});return'<p class="note">Le sens de chaque racine est affiché.</p>'}
  if(t=='racine'){const y=Q.m.find(y=>y!==x)||x;return`<p class="note">${parle(y)} veut dire « ${y.sens} ».</p>`}
  if(new Set(x.ids).size>1&&!(t=='nom'&&0)){const l=x.ids.filter(i=>!evident(ET.r[i]));return`<p class="note">${t=='nom'?'Ce nom contient une racine : ':'Une de ses racines : '}${dit((l.length?l:x.ids)[0])}.</p>`}
  const f=mel(o.map((y,i)=>y.ok?-1:i).filter(i=>i>=0)).slice(0,2);M.querySelectorAll('[data-o]').forEach(b=>{if(f.includes(+b.dataset.o)){b.disabled=true;b.classList.add('ote')}});return'<p class="note">Deux mauvaises réponses en moins.</p>'}
function blocs(x){const d=new Set(x.ids.map(i=>ET.r[i][0])),l=[...x.ids];for(const y of mel(J.filter(y=>y.t=='g')))for(const i of y.ids)if(l.length<6&&!d.has(ET.r[i][0])&&!x.ids.some(k=>ET.r[k][1]==ET.r[i][1])){d.add(ET.r[i][0]);l.push(i)}Q.l=mel(l);
  return`<h2>Assemble le nom qui veut dire :</h2><p class="nom" style="font-size:clamp(22px,6vw,32px)">« ${x.sens} »</p><p class="sous">Choisis deux racines.</p><div class="tuiles" id="tuiles">${Q.l.map(i=>`<button class="tu" data-i="${i}" aria-pressed="false"><span>${ET.r[i][0]}</span>${tr(ET.r[i])}${S.niv=='d'?`<small>${ET.r[i][1]}</small>`:''}</button>`).join('')}</div><button class="go coll" id="val" disabled>Assembler</button>`}
function jouerBlocs(x){let sel=[];const T=[...M.querySelectorAll('.tu')];T.forEach(b=>b.onclick=()=>{const i=b.dataset.i;sel=sel.includes(i)?sel.filter(k=>k!=i):[...sel.slice(-1),i];T.forEach(z=>z.setAttribute('aria-pressed',sel.includes(z.dataset.i)));$('#val').disabled=sel.length<2});
  $('#val').onclick=()=>{const ok=sel.every(i=>x.ids.includes(i));T.forEach(z=>{z.disabled=true;const i=z.dataset.i;if(!z.querySelector('small'))z.insertAdjacentHTML('beforeend',`<small>${ET.r[i][1]}</small>`);if(x.ids.includes(i))z.classList.add('ok');else if(sel.includes(i))z.classList.add('ko')});$('#val').remove();repondre(ok)}}
const carte=i=>{const r=ET.r[i];return`<div class="bloc"><b lang="${r[3]=='latin'?'la':r[3]=='grec ancien'?'grc':''}">${r[0]}</b>${tr(r)}${r[1]}<small>${r[3]}. ${src(r)}</small></div>`};
/* Autour du mot demandé : racines parentes, anecdote et posts, seulement si elles éclairent ce mot.
   Un post ou une note sur le nom courant n'accompagne que le nom de genre, et l'annonce ; jamais une épithète (« simum »). */
const AUTOUR=x=>{const R=Q.t=='racine',ids=R?[Q.i]:x.ids,P=t=>t?`<p>${t}</p>`:'',a=pl(x.n);
  let h=ET.p.filter(p=>p[0].length>1&&p[0].some(i=>ids.includes(i))).slice(0,ids.some(i=>ET.q[i])?1:2).map(p=>`<p class="fam"><b>Même famille.</b> ${p[1]}</p>`).join('');
  if(R)return h+EPI('',ids).map(P).join('');
  if(x.t=='g'){const[t,l]=EPI(x.cle,ids),c=ET.n[x.cle]&&x.cle.match(/\((.+)\)/);return h+P(c?`<b>Et le nom courant, « ${c[1]} »\u00a0?</b> ${t}`:t)+P(l)}
  const z=ET.z[x.cle],genre=x.k.endsWith('*'),titre=z?pl(z[1]):'',du=titre.split(' ').some(w=>w.length>3&&w.slice(0,4)===a.slice(0,4));
  if(!genre){const[t,l]=EPI('',ids);return h+P(t)+P([l,du?LIEN(z[0],`Post Étymozoo\u00a0: ${z[1]}`):''].filter(Boolean).join(' · '))}
  const n=ET.n[x.cle],propre=(n||COURANT[x.cle])&&DIT.has(x.n);
  if(propre||!n&&!COURANT[x.cle]&&(du||!z))return h+EPI(x.cle,ids).map(P).join('');
  const[t,l]=EPI(x.cle,[]),[t2,l2]=EPI('',ids);
  const fr=`« ${ET.f[x.cle].replace(/^† | †$/g,'')} »`;
  return h+P(t2)+P(l2)+(t?`<p><b>Et le nom courant, ${fr}\u00a0?</b> ${t}</p>${P(l)}`:P(`Sur le nom courant, ${fr}\u00a0: ${l}`))};
/* genres dont la note explique aussi le nom latin */
const DIT=new Set(['Hippopotamus','Ceratotherium','Salamandra','Corvus','Vanilla','Sepia','Balaenoptera','Ichthyophis','Hypsibius']);
/* Correction de « une racine en commun » : la racine, puis les trois noms de la question */
const corRacine=()=>{const i=Q.i,l=uniques(FAM[i],Q.m);return`<p>Leur racine commune :</p><div class="blocs">${carte(i)}</div><p>Elle est dans les trois noms :</p>${Q.m.map(y=>`<p class="fam"><b>${parle(y)}</b> : « ${y.sens} »</p>`).join('')}${FAUX([i]).map(t=>`<p class="fam"><b>À ne pas confondre.</b> ${t}</p>`).join('')}${l.length?`<p class="fam">Aussi dans ${l.slice(0,6).join(', ')}${l.length>6?'…':'.'}</p>`:''}`};
function repondre(ok){const x=Q.x;S.n++;if(ok){bons++;S.ok++}else rates.push(x);noter(x,ok,Q.ind);$('#aide')?.remove();rang++;garder();
  const f=[...new Set(x.ids)].map(i=>[i,noms(i,x)]).filter(y=>y[1]);
  $('#res').innerHTML=`<div class="res ${ok?'':'non'}"><h2>${ok?'Bien vu !':'Pas cette fois'}</h2>${Q.t=='racine'?corRacine():`<p><b>${parle(x)}</b> : « ${x.sens} »${x.t=='e'?`, dans <i>${x.cle}</i> (${ET.f[x.cle]})`:''}.</p><div class="blocs">${x.ids.map(carte).join('')}</div>${FAUX(x.ids).map(t=>`<p class="fam"><b>À ne pas confondre.</b> ${t}</p>`).join('')}${f.map(([i,l])=>`<p class="fam">Aussi avec <b>${ET.r[i][0]}</b> ${tr(ET.r[i])} : ${l}</p>`).join('')}`}${AUTOUR(x)}</div><button class="go coll" id="next">${rang<file.length?'Question suivante':'Voir mon score'}</button>`;
  if(x.t=='e'&&Q.t!='racine')PHOTOS(M.querySelector('.res .fam')||$('#next'),[[ET.f[x.cle],x.cle]]);$('#next').onclick=poser;const b=$('.res').getBoundingClientRect();if(b.top>innerHeight*.6)$('.res').scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
function fin(){Q=null;S.p=null;sauver();const gr=[...new Set(rates.filter(x=>x.t=='g').map(x=>'o:'+x.cle))];M.innerHTML=`<h1 style="text-align:center">Partie terminée</h1><p class="score">${bons} / ${rang}</p><p style="text-align:center">${bons==rang?'Sans faute !':bons>=rang*.7?'Beau score.':'Les noms ratés reviendront demain, puis de moins en moins souvent.'}</p>${rates.length?`<h2 style="margin-top:20px">À retenir</h2>${rates.map(ligne).join('')}`:''}<div class="opt"><button class="go" id="again">Nouvelle partie</button>${rates.length?'<button id="encore">Rejouer mes erreurs maintenant</button>':''}${gr.length?'<button id="entrer">M\'entraîner sur ces groupes</button>':''}<button id="home">Accueil du jeu</button></div>`;{const r=rates.map(x=>x.k);if($('#encore'))$('#encore').onclick=()=>partie(mel(r))}if($('#entrer'))$('#entrer').onclick=()=>parent.postMessage({entrainer:gr},'*');$('#again').onclick=()=>partie();$('#home').onclick=accueil;scrollTo(0,0)}
const ligne=x=>`<div class="ligne"><h3>${parle(x)}</h3><p>« ${x.sens} »</p><p class="note">${x.ids.map(i=>ET.r[i]).filter(Boolean).map(r=>`${r[0]} ${tr(r)} : ${r[1]}`).join(' + ')}</p></div>`;
/* ── Toutes les racines ── */
function racines(){const L=Object.keys(FAM).map(i=>({i,r:ET.r[i],n:noms(i,null,8),c:FAM[i].length})).sort((a,b)=>b.c-a.c);for(const x of L)x.q=pl([x.r[0],lat(x.r[0]),x.r[1],...FAM[x.i].map(y=>y.n)].join(' '));
  M.innerHTML=`<div class="haut"><h1>Les racines</h1><button id="home">Retour</button></div><input type="search" id="q" placeholder="Une racine, un sens ou un nom" aria-label="Chercher une racine, un sens ou un nom"><p class="note" id="nb" role="status"></p><div id="l"></div>`;$('#home').onclick=accueil;
  const voir=()=>{const q=pl($('#q').value.trim()),l=q?L.filter(x=>x.q.includes(q)):L;$('#nb').textContent=l.length?`${l.length} racine${l.length>1?'s':''}${l.length>60?', les 60 plus fréquentes sont affichées':''}.`:'Aucune racine trouvée. Essaie un mot plus court.';$('#l').innerHTML=l.slice(0,60).map(({r,n})=>`<div class="ligne"><h3><span lang="${r[3]=='grec ancien'?'grc':r[3]=='latin'?'la':''}">${r[0]}</span> ${tr(r)} : ${r[1]}</h3><p>${n}</p><p class="note">${r[3]}. ${src(r)}</p></div>`).join('')};
  $('#q').oninput=voir;voir();scrollTo(0,0)}
window.CONTEXTE=()=>Q?`${Q.x.n} : ${Q.x.sens} (${Q.t})`:'';window.PT={get Q(){return Q}};
accueil();if(window.REPRENDRE)reprendre();
addEventListener('message',e=>{if(e.source===parent&&e.data==='reprendre'&&!$('#stop'))reprendre()});
