/* ══ PROGRESSION : une sauvegarde pour tous les jeux ══
   Lien ou fichier = 'PE2.' + JSON compressé en base64 : {v:2,d:date,k:{clé de stockage:données}}. Les anciens codes 'PE1.' (entraînement seul) sont acceptés.
   Un lien peut venir de n'importe qui : on ne garde que les clés connues, de la bonne forme, sans caractère de balisage (sauf les mémos, échappés à l'affichage).
   Les parties en cours sont exclues : celle de l'Atelier contient du HTML. */
const objet=x=>!!x&&typeof x=='object'&&!Array.isArray(x),nombres=(x,n)=>Array.isArray(x)&&x.length===n&&x.every(Number.isFinite),
 COFFRE={'phyloemoji-origine':x=>objet(x.especes)&&Array.isArray(x.paires)&&Array.isArray(x.erreurs)&&objet(x.records),
  'phyloemoji-deov':x=>Array.isArray(x.err)&&objet(x.ok),'deov-exos':x=>Object.values(x).every(v=>nombres(v,2)),
  'phyloemoji-etymo':x=>Array.isArray(x.err)&&(!x.rev||objet(x.rev)&&Object.values(x.rev).every(v=>nombres(v,2))),
  'phyloemoji-entrainement':x=>x.v===1&&objet(x.c)&&objet(x.m)&&objet(x.r)&&Object.values(x.c).every(v=>nombres(v,7))&&Object.values(x.m).every(v=>typeof v=='string'&&v.length<2000)},
 EN_COURS=['deov-exos-partie','phyloemoji-seance'];
const sain=(x,n=0)=>n<9&&(typeof x=='string'?!/[<>"`]/.test(x):x===null||typeof x!='object'||(Array.isArray(x)?x.every(v=>sain(v,n+1)):Object.keys(x).every(k=>k!='__proto__'&&sain(k,n)&&sain(x[k],n+1))));
const correct=(k,x)=>{if(!objet(x)||!COFFRE[k](x))return false;const y={...x};if(k=='phyloemoji-entrainement')delete y.m;return sain(y)};
const etatActuel=()=>{const o={};for(const k in COFFRE)try{const x=JSON.parse(localStorage.getItem(k));if(x&&correct(k,x)){delete x.p;delete x.partie;o[k]=x}}catch(e){}return o};
const passe=async(o,f)=>new Uint8Array(await new Response(new Blob([o]).stream().pipeThrough(f)).arrayBuffer());
/* dates des révisions : à la minute près dans la sauvegarde, pour raccourcir le lien */
const minutes=(k,f)=>{const e=k['phyloemoji-entrainement'];if(e)for(const c in e.c)e.c[c]=e.c[c].map((v,i)=>i==2||i==3?f(v):v);return k};
async function emballer(){const t=JSON.stringify({v:2,mn:1,d:Date.now(),k:minutes(etatActuel(),v=>Math.floor(v/6e4))}),z=typeof CompressionStream=='function';let o=new TextEncoder().encode(t),s='';if(z)o=await passe(o,new CompressionStream('deflate'));
  for(const x of o)s+=String.fromCharCode(x);return(z?'PE2.':'PE3.')+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function deballer(t){try{const m=t.replace(/\s/g,'').match(/PE([123])\.([\w-]+)/);if(!m)return null;let o=Uint8Array.from(atob(m[2].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  if(m[1]!='3')o=await passe(o,new DecompressionStream('deflate'));let x=JSON.parse(new TextDecoder().decode(o));if(m[1]=='1')x={v:2,k:{'phyloemoji-entrainement':x}};
  if(x.v!==2||!objet(x.k))return null;const k={};for(const c in COFFRE)if(Object.hasOwn(x.k,c)&&correct(c,x.k[c])){k[c]=x.k[c];delete k[c].p;delete k[c].partie;if(k[c].saut)k[c].saut=0}if(x.mn)minutes(k,v=>v*6e4);return Object.keys(k).length?{d:Number.isFinite(x.d)?x.d:0,k,ancien:m[1]=='1'}:null}catch(e){return null}}
const resume=k=>{const T=bilanDe(c=>k[c]||{}),l=Object.keys(NOM).filter(j=>T[j]);return l.length?`<ul>${l.map(j=>`<li><strong>${NOM[j]}</strong> : ${T[j][1]}</li>`).join('')}</ul>`:'<p>Rien pour le moment.</p>'};
let pret='',recue=null,avantReprise=null;
const ditC=(t,ok=true)=>{const e=$('#cDit');e.hidden=!t;e.className='dit'+(ok?'':' non');e.textContent=t||'';if(t)e.scrollIntoView({block:'nearest'})};
function coffre(){const k=etatActuel(),v=Object.keys(k).length;recue=null;pret='';emballer().then(x=>pret=x); // prêt avant le clic : Safari refuse une copie qui attend
  $('#cA').hidden=false;$('#cB').hidden=true;$('#cGarder').hidden=!v;$('#cBilan').innerHTML=v?resume(k):'<p>Rien n\'est encore enregistré sur cet appareil.</p>';
  $('#cTexte').hidden=true;$('#cColle').value='';$('#cDefaire').hidden=!avantReprise;ditC('');const j=cle();if(j&&!j.endsWith('/t'))dire(j,'pause');if(!$('#coffre').open)$('#coffre').showModal()}
async function proposer(t){const x=await deballer(t);if(!$('#coffre').open)coffre();if(!x)return ditC('Cette sauvegarde est incomplète ou n\'est pas une sauvegarde PhyloEmoji. Ta progression n\'a pas changé.',false);
  recue=x;const k=etatActuel(),v=Object.keys(k).length;ditC('');$('#cA').hidden=true;$('#cB').hidden=false;$('#cDefaire').hidden=true;$('#cNeuf').innerHTML=resume(x.k);$('#cIci').innerHTML=resume(k);
  $('#cDate').textContent=x.ancien?'Ancien code : il ne contient que l\'entraînement. Le reste ne changera pas.':x.d?'Sauvegarde du '+new Date(x.d).toLocaleString('fr',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})+'.':'';
  $('#cAvis').textContent=v?(x.ancien?'L\'entraînement enregistré ici sera remplacé.':'Elle remplacera la progression de cet appareil.'):'';$('#cOui').focus()}
/* remplace tout ce que contient la sauvegarde ; les jeux ouverts sont fermés pour relire les nouvelles données */
function ecrire(k,tout){for(const f in F){F[f].remove();delete F[f]}for(const c of[...Object.keys(COFFRE),...EN_COURS])if(c in k)localStorage.setItem(c,typeof k[c]=='string'?k[c]:JSON.stringify(k[c]));else if(tout)localStorage.removeItem(c);
  try{sessionStorage.removeItem('phyloemoji-seance')}catch(e){}}
$('#cOui').onclick=()=>{const a={};try{for(const c of[...Object.keys(COFFRE),...EN_COURS]){const v=localStorage.getItem(c);if(v!==null)a[c]=v}ecrire(recue.k,!recue.ancien);avantReprise=a;va('');coffre();maj();ditC('Progression reprise.')}
  catch(e){try{ecrire(a,true)}catch(x){}coffre();ditC('Ce navigateur refuse d\'enregistrer. Rien n\'a changé.',false)}};
$('#cDefaire button').onclick=()=>{ecrire(avantReprise,true);avantReprise=null;va('');coffre();maj();ditC('Ancienne progression retrouvée.')};
$('#cNon').onclick=()=>coffre();$('#fermeC').onclick=()=>$('#coffre').close();$('#coffre').onclose=()=>{const j=cle();if(j&&!j.endsWith('/t'))dire(j,'reprise')};
$('#cLien').onclick=async()=>{const t=location.href.split('#')[0]+'#progression='+(pret||await emballer()),z=$('#cTexte');let ok=true;try{await navigator.clipboard.writeText(t)}catch(e){ok=false}
  if(!ok){z.value=t;z.hidden=false;z.focus();z.select()}ditC((ok?'Lien copié. Envoie-le-toi, puis ouvre-le sur l\'autre appareil.':'Lien prêt : copie-le depuis la case.')+(t.length>8000?' Il est long : si ta messagerie le coupe, prends plutôt le fichier.':''))};
$('#cFichier').onclick=async()=>{const a=document.createElement('a'),d=new Date;a.href=URL.createObjectURL(new Blob([await emballer()],{type:'text/plain'}));a.download=`phyloemoji-progression-${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}.txt`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4e3);ditC('Fichier créé. Garde-le en lieu sûr.')};
$('#cLire').onclick=()=>{const t=$('#cColle').value;t.trim()?proposer(t):ditC('Colle d\'abord un lien ou un code.',false)};$('#cChoisir').onclick=()=>$('#cInput').click();
$('#cInput').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(f)f.size<3e6?proposer(await f.text()):ditC('Ce fichier n\'est pas une sauvegarde PhyloEmoji.',false)};
$('#garder').onclick=coffre;addEventListener('message',e=>{if(e.data?.coffre&&Object.values(F).some(f=>f.contentWindow===e.source))coffre()});
const lienRecu=()=>{const h=location.hash;if(!h.startsWith('#progression='))return;history.replaceState(null,'',location.pathname+location.search);route();proposer(h)};
