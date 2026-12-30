/* Étymologies : r = racines (mot, sens, source, langue), g = groupes, e = espèces, z = posts Étymozoo, c = noms courants */
const ET="%%ETYM%%";
/* Transcription du grec en lettres latines */
const GL={α:'a',β:'b',γ:'g',δ:'d',ε:'e',ζ:'z',η:'ê',θ:'th',ι:'i',κ:'k',λ:'l',μ:'m',ν:'n',ξ:'x',ο:'o',π:'p',ρ:'r',σ:'s',ς:'s',τ:'t',υ:'y',φ:'ph',χ:'kh',ψ:'ps',ω:'ô'};
const lat=w=>{if(!/[α-ω]/.test(w.normalize('NFD').toLowerCase()))return'';const d=w.normalize('NFD'),rude=/^[^\s]{1,2}[\u0300-\u036f]*\u0314/.test(d)&&!/^[Ρρ]/.test(d),c=w[0]!==w[0].toLowerCase();
  let t=d.replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/γ(?=[γκχξ])/g,'ν').replace(/([αεο])υ/g,'$1u').replace(/^ρ/,'ρh').replace(/[α-ω]/g,x=>GL[x]);if(rude)t='h'+t;return c?t[0].toUpperCase()+t.slice(1):t};
const mot=r=>{const t=lat(r[0]);return t?`${r[0]}</i> (<i>${t}</i>)`:`${r[0]}</i>`};
/* Racines qui se ressemblent : note affichée dès que l'une d'elles apparaît */
const FX=[[['arché','archo','archi'],'«\u00a0Arch-\u00a0» cache deux mots grecs\u00a0: ἀρχαῖος (<i>arkhaios</i>), «\u00a0ancien\u00a0», dans Archées et <i>Archaeopteryx</i>, et ἄρχων (<i>arkhôn</i>), «\u00a0chef\u00a0», dans Archosaures. Ils sont de la même famille qu\'ἀρχή (<i>arkhê</i>), à la fois «\u00a0commencement\u00a0» et «\u00a0pouvoir\u00a0».'],[['chéli','chélon'],'χηλή (<i>khêlê</i>), «\u00a0pince\u00a0», dans Chélicérates, et χελώνη (<i>khelônê</i>), «\u00a0tortue\u00a0», dans Chéloniens.'],[['pan','pan2'],'πᾶς (<i>pas</i>), «\u00a0tout\u00a0», dans Pancrustacés, et Πάν (<i>Pan</i>), le dieu des bergers, dans <i>Pan</i>, le genre du chimpanzé.'],[['dino','dinos'],'δεινός (<i>deinos</i>), «\u00a0terrible\u00a0», dans Dinosaures, et δῖνος (<i>dinos</i>), «\u00a0tourbillon\u00a0», dans Dinoflagellés.'],[['?salmon','salmo'],'<i>salmo</i>, «\u00a0saumon\u00a0», dans Salmoniformes, et le vétérinaire Daniel Salmon, dans <i>Salmonella</i>.']];
const FAUX=l=>FX.filter(f=>l.some(i=>f[0].includes(i))).map(f=>f[1]);
/* Origine du nom, collée au mémo quand celui-ci explique le nom. ok(groupe) : sa fiche, s'il existe dans le jeu en cours */
const BANAL=new Set(['εἶδος','forma','μορφή','fero','φέρω','εὖ','ζῷον','φυτόν','βακτήριον','ἀ-']);
/* Groupes au nom courant : les racines expliquent leur nom savant, pas le mot français */
const SAV={Simiens:'Simiiformes','Algues rouges':'Rhodophyta','Algues brunes':'Phaeophyceae','Prêles':'Equisetopsida',Raies:'Batoidea',Lamproies:'Petromyzontida',Mousses:'Bryophyta','Fougères':'Polypodiopsida','Tortues marines':'Chelonioidea',Oiseaux:'Aves','Ciliés':'Ciliophora'};
function ORIGINE(n,ok){const v=ET.g[n];if(!v||!v[0].length)return'';const l=v[0].map(i=>ET.r[i]).filter(Boolean),u=l.filter((r,i)=>!BANAL.has(r[0])&&l.findIndex(q=>q[0]===r[0])===i);
  const m=u.map(r=>[r,Object.keys(ET.g).filter(k=>k!==n&&ok(k)&&ET.g[k][0].some(j=>ET.r[j]&&ET.r[j][0]===r[0])).sort((a,b)=>(ok(b).l===1)-(ok(a).l===1)).slice(0,3)]).filter(x=>x[1].length).slice(0,2);
  return`<p class="nl"><b>D'où vient ${SAV[n]?`le nom savant, <i>${SAV[n]}</i>`:'ce nom'}\u00a0:</b> ${l.map(r=>`<i lang="${r[3]=='grec ancien'?'grc':r[3]=='latin'?'la':''}">${mot(r)}, ${r[1].replace(/« ?/g,'«\u00a0').replace(/ ?»/g,'\u00a0»')}`).join(' + ')}.${m.length?` Même racine\u00a0: ${m.map(([r,k])=>`<i>${lat(r[0])||r[0]}</i> dans ${k.map(x=>x.replace(/ \(.*/,'')).join(', ')}`).join('\u00a0; ')}.`:''}</p>`}
/* Origine du nom courant, quand le nom latin raconte autre chose */
const EPONGE='<b>Éponge</b> : du grec <i lang="grc">σπόγγος</i> ou <i lang="grc">σφόγγος</i> (<i>sphongos</i>), l\'éponge. Le latin <i>fungus</i>, « champignon », est de la même famille : on le retrouve dans « fongique ».',COURANT={...ET.c,'Clathrina clathrus':EPONGE,'Spongia officinalis':EPONGE,'Prêles':'<b>Prêle</b>\u00a0: du latin <i lang="la">asper</i>, «\u00a0rugueux\u00a0», à cause de sa tige rêche. On disait autrefois «\u00a0asprêle\u00a0» (CNRTL).','Fougères':'<b>Fougère</b>\u00a0: du latin <i lang="la">filix</i>, «\u00a0fougère\u00a0» (CNRTL).',Oiseaux:'<b>Oiseau</b>\u00a0: du bas latin <i lang="la">aucellus</i>, diminutif de <i lang="la">avis</i>, «\u00a0oiseau\u00a0» (CNRTL).'};
/* Épisodes d'Étymothèque : note propre au nom, sinon celle d'une de ses racines ; puis les liens vers les posts */
const LIEN=(u,t)=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
function EPI(n,l){const v=ET.n[n]||ET.q[l.find(i=>ET.q[i])],z=ET.z[n],r=v?v[0].split(' ').filter(Boolean).map(k=>{const h=ET.h[k];return LIEN(h[1],`Étymothèque : ${h[0]}`)+(h[2]?` (${LIEN(h[2],'vidéo')})`:'')}):[];if(z)r.push(LIEN(z[0],`Post Étymozoo : ${z[1]}`));
  return[[COURANT[n],v&&v[1]].filter(Boolean).join(' '),r.join(' · ')]}
/* court : le sens et les racines sont déjà donnés avec le mémo, on ne garde que les compléments */
function ETY(n,sp,court){const v=sp?ET.e[n]:ET.g[n];if(!v)return'';let douteux=0;
  const rac=l=>l.map(i=>ET.r[i]).filter(Boolean).map(r=>{if(!r[2])douteux=1;return`<i lang="${r[3]=='grec ancien'?'grc':r[3]=='latin'?'la':''}">${mot(r)}, ${r[1]}`}).join(' + ');
  const un=(t,l,s)=>{s=s.replace(/« ?/g,'“').replace(/ ?»/g,'”');const x=rac(l);return`${t}«\u00a0${s}\u00a0»${x?(l.every(i=>ET.r[i]&&ET.r[i][3]=='personne')?`, ${ET.r[l[0]][1]}`:`, de ${x}`):''}`};
  let c=sp?v.map(w=>un(`<i>${w[0]}</i>\u00a0: `,w[1],w[2])).join('. '):un(SAV[n]?`<i>${SAV[n]}</i>\u00a0: `:'',v[0],v[1]);
  if(court)c='';else c+='.';
  const ep=EPI(n,sp?v.flatMap(w=>w[1]):v[0]),fin=`${douteux?' Origine à confirmer.':''}${FAUX(sp?v.flatMap(w=>w[1]):v[0]).filter(t=>t.includes('Arch-')).map(t=>` ${t}`).join('')}${ep[0]?`<br>${ep[0]}`:''}${ep[1]?`<br>${ep[1]}`:''}`;
  return c||fin?`<p class="ety"><strong>Étymologie\u00a0:</strong> ${c}${c?fin:fin.trim().replace(/^<br>/,'')}</p>`:''}
