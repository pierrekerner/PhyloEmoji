const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const R=n=>Math.floor(Math.random()*n),pick=a=>a[R(a.length)],shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=R(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const N=['',"La notion d'espèce","La nomenclature binominale","La notion d'homologie","La cladistique","Représenter la parenté avec des arbres","Groupes mono-, para- et polyphylétiques","Remplir et coder une matrice","Méthode hennigienne et parcimonie","Enraciner un arbre","Formules parenthésées","Nombre d'arbres possibles","Polariser un caractère","Définir un groupe externe","Les différentes représentations d'une phylogénie","Les étapes de la construction d'une phylogénie","Les critères de sélection d'un arbre","Lire un arbre et y placer des événements","Le contexte historique de la théorie de l'évolution","La sélection naturelle","Génétique et théorie synthétique","La théorie neutraliste","La théorie étendue","Les erreurs classiques sur l'évolution","Les grands domaines du vivant"];
/* ── arbres : feuille = nom, nœud = [enfant, enfant] ── */
const EM={},TREE=JSON.parse($('#tree').textContent);
const leavesT=n=>Array.isArray(n)?[n]:n.k.flatMap(leavesT);
const ALL=leavesT(TREE).filter(x=>x[0].length<22);for(const x of ALL)EM[x[0]]=x[1];
const nodesT=[];(function w(n){if(!Array.isArray(n)){nodesT.push(n);n.k.forEach(w)}})(TREE);
const L=t=>typeof t=='string'?[t]:t.flatMap(L);
const canon=t=>typeof t=='string'?t:'('+t.map(canon).sort().join(',')+')';
const same=(a,b)=>canon(a)==canon(b);
const clades=t=>typeof t=='string'?[]:[t,...t.flatMap(clades)];
const every=t=>typeof t=='string'?[t]:[t,...t.flatMap(every)];
const spin=t=>typeof t=='string'?t:(Math.random()<.5?[spin(t[0]),spin(t[1])]:[spin(t[1]),spin(t[0])]);
const form=t=>typeof t=='string'?t:'('+t.map(form).join(', ')+')';
const mrca=(t,s)=>{for(;;){if(typeof t=='string')return t;const c=t.find(x=>s.every(y=>L(x).includes(y)));if(!c)return t;t=c}};
const key=s=>[...s].sort().join('|');
const cut=(n,S)=>{if(Array.isArray(n))return S.has(n[0])?n[0]:null;const k=n.k.map(x=>cut(x,S)).filter(Boolean);return k.length<2?k[0]||null:k};
const bin=t=>typeof t=='string'||t.length==2&&t.every(bin);
function real(k,out){for(let g=0;g<4000;g++){const n=pick(nodesT),l=leavesT(n).filter(x=>x[0]in EM);if(l.length<k)continue;
  const t=cut(n,new Set(shuf(l).slice(0,k).map(x=>x[0])));if(!t||!bin(t))continue;if(out&&!t.some(x=>typeof x=='string'))continue;
  if(!out&&k>3&&t.every(x=>typeof x!='string')&&Math.random()<.2)continue;return spin(t)}throw Error('tirage')}
const randT=l=>{l=shuf(l);while(l.length>1){l=shuf(l);l=[[l[0],l[1]],...l.slice(2)]}return l[0]};
const ren=(t,m)=>typeof t=='string'?m[t]:t.map(x=>ren(x,m));
/* variantes fausses : même jeu de feuilles, topologie différente mais voisine */
function wrong(t,n,ok=()=>true){const l=L(t),res=[];for(let g=0;g<900&&res.length<n;g++){let u;if(Math.random()<.75){const[a,b]=shuf(l),m={};l.forEach(x=>m[x]=x==a?b:x==b?a:x);u=ren(t,m)}else u=randT(l);
  if(!same(u,t)&&!res.some(v=>same(v,u))&&ok(u))res.push(u)}return res}
function type(t,S){const c=mrca(t,S),miss=[];(function w(x){const l=L(x),i=l.filter(y=>S.includes(y)).length;if(!i)miss.push(x);else if(i<l.length)x.forEach(w)})(c);
  return{miss,k:miss.length?miss.length==1?1:2:0,c}}
const TY=['monophylétique','paraphylétique','polyphylétique'];
/* ── dessin ── */
const nm=x=>(EM[x]?EM[x]+' ':'')+x;
const li=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' et '+a.at(-1);
const W=x=>[...nm(x)].length*8.3+12;
function draw(t,st='rect',o={}){
  if(st=='box')return `<div class="nest" role="img" aria-label="${esc(form(t))}">${(function b(x){return typeof x=='string'?`<span>${esc(nm(x))}</span>`:`<div>${x.map(b).join('')}</div>`})(t)}</div>`;
  const l=L(t),n=l.length,H=34,hl=o.hl||[],D=x=>typeof x=='string'?0:1+Math.max(...x.map(D)),dm=D(t),pos=new Map();let i=0,s='',num='',br=0;const lw=Math.max(...l.map(W));
  const vert=st=='vert',X0=26,XW=Math.max(170,dm*42),sl=st=='slant';
  (function p(x){if(typeof x=='string'){pos.set(x,[X0+XW,18+H*i++]);return}x.forEach(p);const f=L(x),a=pos.get(f[0])[1],b=pos.get(f.at(-1))[1];
    const y=sl?(a+b)/2:(pos.get(x[0])[1]+pos.get(x[1])[1])/2;pos.set(x,[X0+XW-(sl?XW*(f.length-1)/(n-1):XW*D(x)/dm),y])})(t);
  const P=vert?([x,y])=>[y,(o.vh=XW+X0+lw*.84+18)-x-8]:a=>a,ln=(a,b)=>{a=P(a);b=P(b);return`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`};
  const seg=(a,b)=>sl?ln(a,b):ln(a,[a[0],b[1]])+ln([a[0],b[1]],b);
  s+=ln([X0-18,pos.get(t)[1]],pos.get(t));
  (function e(x){if(typeof x=='string')return;x.forEach(c=>{const a=pos.get(x),b=pos.get(c);s+=seg(a,b);const id=br++;if(o.num){const m=P([(a[0]+b[0])/2,sl?(a[1]+b[1])/2:b[1]]);num+=`<g class="br" data-b="${id}" tabindex="0" role="button" aria-label="Branche ${id+1}"><circle cx="${m[0]}" cy="${m[1]}" r="12"/><text x="${m[0]}" y="${m[1]+5}" text-anchor="middle">${id+1}</text></g>`}e(c)})})(t);
  let tx='';for(const x of l){const[a,b]=P(pos.get(x)),h=hl.includes(x);tx+=vert?`<text transform="translate(${a+4} ${b-8}) rotate(-52)">${esc(nm(x))}</text>`:`${h?`<rect class="hl" x="${a+3}" y="${b-14}" width="${W(x)+18}" height="28" rx="7"/>`:''}<text class="${h?'ht':''}" x="${a+9}" y="${b+5}">${h?'● ':''}${esc(nm(x))}</text>`}
  const w=vert?H*n+lw*.62+20:X0+XW+lw+30,h=vert?o.vh:H*n+4;
  return `<svg class="tr" viewBox="0 0 ${w.toFixed(0)} ${h.toFixed(0)}" style="max-width:${Math.round(w*1.1)}px" role="${o.num?'group':'img'}" aria-label="Arbre : ${esc(form(t))}"><path d="${s}"/>${tx}${num}</svg>`}
/* arbre non enraciné : adjacence puis disposition angulaire */
function graph(t){const E=[];let id=0;const nam=[];const v=x=>{const me=id++;nam[me]=typeof x=='string'?x:null;if(typeof x!='string')x.forEach(c=>E.push([me,v(c)]));return me};const a=v(t[0]),b=v(t[1]);E.push([a,b]);return{E,nam}}
const adj=(g,v)=>g.E.filter(e=>e.includes(v)).map(e=>e[0]==v?e[1]:e[0]);
const sub=(g,v,p)=>g.nam[v]||adj(g,v).filter(x=>x!=p).map(x=>sub(g,x,v));
const rootAt=(g,e)=>[sub(g,e[0],e[1]),sub(g,e[1],e[0])];
const splits=t=>{const l=L(t).sort();return[...new Set(every(t).slice(1).map(L).filter(s=>s.length>1&&s.length<l.length-1).map(s=>s.includes(l[0])?key(l.filter(x=>!s.includes(x))):key(s)))].sort().join('/')};
function drawU(g,o={}){const c=g.nam.findIndex(x=>!x),n=g.nam.filter(Boolean).length,P=[];P[c]=[0,0];const cnt=(v,p)=>g.nam[v]?1:adj(g,v).filter(x=>x!=p).reduce((s,x)=>s+cnt(x,v),0);
  (function w(v,p,a0){let a=a0;for(const x of adj(g,v).filter(y=>y!=p)){const d=cnt(x,v)/n*2*Math.PI,m=a+d/2,r=g.nam[x]?74:82;P[x]=[P[v][0]+r*Math.cos(m),P[v][1]+r*Math.sin(m)];w(x,v,a);a+=d}})(c,-1,.35);
  let s='',t='',q='',x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;g.E.forEach(([a,b],i)=>{s+=`M${P[a]}L${P[b]}`;if(o.num){const m=[(P[a][0]+P[b][0])/2,(P[a][1]+P[b][1])/2];q+=`<g class="br" data-b="${i}" tabindex="0" role="button" aria-label="Branche ${i+1}"><circle cx="${m[0]}" cy="${m[1]}" r="12"/><text x="${m[0]}" y="${m[1]+5}" text-anchor="middle">${i+1}</text></g>`}});
  g.nam.forEach((x,i)=>{const w=x?W(x):0,[a,b]=P[i];let l=a,r=a;if(x){const an=Math.abs(a-P[adj(g,i)[0]][0])<30?'middle':a>P[adj(g,i)[0]][0]?'start':'end',dy=an=='middle'?(b>P[adj(g,i)[0]][1]?20:-10):5,dx=an=='start'?7:an=='end'?-7:0;t+=`<text x="${a+dx}" y="${b+dy}" text-anchor="${an}">${esc(nm(x))}</text>`;l=an=='end'?a-w-8:an=='middle'?a-w/2:a;r=an=='start'?a+w+8:an=='middle'?a+w/2:a}x0=Math.min(x0,l);x1=Math.max(x1,r);y0=Math.min(y0,b-26);y1=Math.max(y1,b+26)});
  return `<svg class="tr" viewBox="${x0-4} ${y0} ${x1-x0+8} ${y1-y0}" style="max-width:${Math.round((x1-x0)*1.15)}px" role="${o.num?'group':'img'}" aria-label="Arbre non enraciné"><path d="${s}"/>${t}${q}</svg>`}
/* ── créatures imaginaires ── */
const CH=[['Antennes','absentes','présentes'],['Queue','absente','présente'],['Pelage','uni','rayé'],['Yeux','deux','un seul'],['Pattes','deux','quatre'],['Ailes','absentes','présentes'],['Oreilles','rondes','pointues'],['Crocs','absents','présents']];
const NO=['Bolu','Drako','Fibi','Gomo','Kipu','Lumo','Nilo','Rumi','Tavi','Vulo','Zami','Mok'],HU=[150,200,30,330,265,95];
function beast(b,out,h){const c=`hsl(${h} 55% 68%)`,d=`hsl(${h} 45% 34%)`,z=[];
  if(b[1])z.push(`<path d="M88 78q24 4 20-20q-1-10-10-6" fill="none" stroke="${d}" stroke-width="6" stroke-linecap="round"/>`);
  if(b[5])z.push(`<path d="M28 60Q2 34 4 66q8 12 26 8zM92 60q26-26 24 6q-8 12-26 8z" fill="#fff" stroke="${d}" stroke-width="3"/>`);
  for(const x of b[4]?[36,51,69,84]:[45,75])z.push(`<path d="M${x} 90v16h6" fill="none" stroke="${d}" stroke-width="6" stroke-linecap="round"/>`);
  z.push(b[6]?`<path d="M34 42L36 14L54 32zM86 42L84 14L66 32z" fill="${c}" stroke="${d}" stroke-width="3"/>`:`<g fill="${c}" stroke="${d}" stroke-width="3"><circle cx="38" cy="33" r="9"/><circle cx="82" cy="33" r="9"/></g>`);
  if(b[0])z.push(`<path d="M54 30Q52 12 47 8M66 30Q68 12 73 8" fill="none" stroke="${d}" stroke-width="3"/><circle cx="47" cy="7" r="4" fill="${d}"/><circle cx="73" cy="7" r="4" fill="${d}"/>`);
  z.push(out?`<rect x="28" y="28" width="64" height="66" rx="5" fill="${c}" stroke="${d}" stroke-width="3"/>`:`<ellipse cx="60" cy="61" rx="33" ry="34" fill="${c}" stroke="${d}" stroke-width="3"/>`);
  if(b[2])z.push(`<path d="M38 80v8M49 78v13M60 78v14M71 78v13M82 80v8" stroke="${d}" stroke-width="5"/>`);
  z.push(b[3]?`<circle cx="60" cy="49" r="10" fill="#fff" stroke="${d}" stroke-width="2"/><circle cx="60" cy="50" r="5" fill="#111"/>`:`<g fill="#fff" stroke="${d}" stroke-width="2"><circle cx="48" cy="49" r="7"/><circle cx="72" cy="49" r="7"/></g><circle cx="48" cy="50" r="3.5" fill="#111"/><circle cx="72" cy="50" r="3.5" fill="#111"/>`);
  z.push(`<path d="M48 66q12 7 24 0" fill="none" stroke="#222" stroke-width="3" stroke-linecap="round"/>`);if(b[7])z.push(`<path d="M51 68l3 9 3-7zM63 70l3 7 3-9z" fill="#fff" stroke="#222" stroke-width="1.5"/>`);
  return `<svg viewBox="0 0 120 112">${z.join('')}</svg>`}
const fitch=(t,s)=>{let n=0;const f=x=>{if(typeof x=='string')return 1<<s[x];const a=f(x[0]),b=f(x[1]);return a&b||(n++,a|b)};f(t);return n};
const allT=l=>{let T=[l[0]];for(const x of l.slice(1))T=T.flatMap(t=>(function ins(u){const r=[[u,x]];if(typeof u!='string'){for(const a of ins(u[0]))r.push([a,u[1]]);for(const b of ins(u[1]))r.push([u[0],b])}return r})(t));return T};
/* jeu de données : arbre vrai, synapomorphie(s) pour chaque clade, une homoplasie, une autapomorphie ; l'arbre le plus parcimonieux doit être unique */
function data(k,nc=5){for(let g=0;g<3000;g++){const names=shuf(NO).slice(0,k+1),og=names[0],ing=names.slice(1),t=randT(ing),cl=clades(t).slice(1),S=cl.map(L);
  S.push([pick(ing)]);if(S.length<nc&&k>3){let h;do h=shuf(ing).slice(0,2);while(cl.some(c=>key(L(c))==key(h)));S.push(h)}while(S.length<nc)S.push(L(pick(cl)));if(S.length!=nc)continue;
  const ch=shuf(CH.map((_,i)=>i)).slice(0,nc),pol=ch.map(()=>R(2));if(!pol.some(x=>x))pol[R(nc)]=1;const der=shuf(S),bits={};
  for(const x of names){const b=CH.map(()=>0);ch.forEach((c,i)=>b[c]=pol[i]^(der[i].includes(x)?1:0));bits[x]=b}
  const st=der.map(s=>Object.fromEntries(names.map(x=>[x,+s.includes(x)]))),len=u=>st.reduce((n,s)=>n+fitch([og,u],s),0);
  const T=allT(ing).map(u=>[u,len(u)]).sort((a,b)=>a[1]-b[1]);if(T[0][1]==T[1][1])continue;
  const hue=pick(HU);return{og,ing,names,t:T[0][0],best:T[0][1],T,len,ch,pol,der,bits,st,inf:der.map(s=>s.length>1&&s.length<k),hue}}throw Error('data')}
const full=(d,u)=>[d.og,u];
const zoo=d=>`<div class="zoo">${d.names.map(x=>`<figure>${beast(d.bits[x],x==d.og,x==d.og?(d.hue+150)%360:d.hue)}<figcaption>${x}${x==d.og?'<small>groupe externe</small>':''}</figcaption></figure>`).join('')}</div>`;
const cname=(d,i)=>CH[d.ch[i]][0],sname=(d,i,v)=>CH[d.ch[i]][1+(d.pol[i]^v)];
const mat=(d,cols=d.ch.map((_,i)=>i))=>`<div class="scr" tabindex="0" role="region" aria-label="Matrice de caractères"><table class="mx"><tr><th></th>${cols.map(i=>`<th scope="col">${cname(d,i)}</th>`).join('')}</tr>${d.names.map(x=>`<tr><th scope="row">${x}${x==d.og?' <small>(groupe externe)</small>':''}</th>${cols.map(i=>`<td>${d.st[i][x]}</td>`).join('')}</tr>`).join('')}</table></div><p class="leg">0 = même état que le groupe externe ; 1 = état différent.</p>`;
const ST=['rect','slant','vert','box'];let LV=1;
const K=()=>[4,5,6][LV];
/* ── générateurs d'exercices ── */
const G={
lire:{n:[17,5],f(){const t=real(K()),st=pick(ST),l=L(t);let a,b,c,x,y;const eq=Math.random()<.3;for(let g=0;g<500;g++){[a,b,c]=shuf(l);x=L(mrca(t,[a,b])).length;y=L(mrca(t,[a,c])).length;if(eq?x==y:x!=y)break}
  const o=['Aussi proche des deux',nm(b),nm(c)],ok=x==y?0:x<y?1:2,bo=[o[ok],...o.filter((_,i)=>i!=ok)];
  return{t:'qcm',q:`D'après cet arbre, de qui <b>${nm(a)}</b> est-il le plus proche ?`,h:draw(t,st),o:bo,e:x==y?`${b} et ${c} rejoignent ${a} au même nœud : leur dernier ancêtre commun avec ${a} est le même.`:`Le dernier ancêtre commun de ${a} et ${x<y?b:c} est plus récent que celui de ${a} et ${x<y?c:b}. Suis les branches jusqu'aux nœuds : l'ordre des feuilles ne compte pas.`,p:2}}},
frere:{n:[5,17],f(){const t=real(K()+1),c=clades(t).filter(x=>x.length==2),n=pick(c),i=R(2),a=n[i],b=n[1-i],S=x=>li(L(x).map(nm)),rest=every(t).slice(1).filter(x=>x!=b&&!L(x).some(y=>L(a).includes(y))&&key(L(x))!=key(L(b))),o=[S(b)];for(const x of shuf(rest.map(S)))if(!o.includes(x)&&o.length<4)o.push(x);
  if(o.length<3)return this.f();return{t:'qcm',q:`Quel est le groupe frère de : <b>${S(a)}</b> ?`,h:draw(t,pick(ST)),o,e:`Deux groupes frères partagent un ancêtre commun qui n'est celui de personne d'autre : ils partent du même nœud.`,p:2}}},
meme:{n:[14,5],f(){const t=real(K()),s=shuf(ST),w=wrong(t,2);return{t:'qcm',pic:1,q:'Quel arbre montre <b>les mêmes relations de parenté</b> que celui-ci ?',h:draw(t,s[0]),o:[draw(spin(t),s[1]),draw(w[0],s[2]),draw(w[1],s[3])],e:`Cladogramme droit, en diagonale, vertical ou boîtes emboîtées : seule compte la façon dont les espèces sont emboîtées. Ici : <code>${form(t)}</code>. Les nœuds tournent librement.`,p:2}}},
f2t:{n:[10,14],f(){const t=real(K()),w=wrong(t,2);return{t:'qcm',pic:1,q:'Quel arbre correspond à cette formule ?',h:`<p class="fo">${form(t)}</p>`,o:[t,...w].map(x=>draw(spin(x),'rect')),e:'Commence par les paires les plus internes. Chaque virgule correspond à un nœud.',p:2}}},
intrus:{n:[10],f(){const t=real(K()),w=wrong(t,1),s=[form(w[0])];for(let g=0;g<200&&s.length<4;g++){const f=form(spin(t));if(!s.includes(f))s.push(f)}return{t:'qcm',q:'Trois de ces formules décrivent le même arbre. Laquelle en décrit un <b>autre</b> ?',o:s.map(x=>`<code>${x}</code>`),e:`Intervertir les deux côtés d'une virgule fait seulement tourner un nœud. Les trois autres formules décrivent cet arbre :${draw(t)}`,p:2}}},
ecrire:{n:[10],f(){const t=real(K());return{t:'formule',tree:t,q:'Code cet arbre en formule parenthésée.',h:draw(t,pick(ST)),e:`Une solution possible : <code>${form(t)}</code>. Toute formule obtenue en faisant tourner les nœuds est juste aussi.`,p:2}}},
tracer:{n:[10,5],f(){const t=real(K());return{t:'build',tree:t,q:'Construis l\'arbre décrit par cette formule.',h:`<p class="fo">${form(t)}</p>`,e:`L'arbre attendu :${draw(t)}`,p:2}}},
groupe:{n:[6],f(){const t=real(K()+1),want=R(3),l=L(t);let S,r;for(let g=0;g<800;g++){S=shuf(l).slice(0,2+R(l.length-3));r=type(t,S);if(r.k==want)break}
  const m=r.miss.map(x=>li(L(x)));return{t:'qcm',q:'Dans cet arbre, quel type de groupe forment les espèces surlignées ?',h:draw(t,Math.random()<.5?'rect':'slant',{hl:S}),o:[TY[r.k],...TY.filter((_,i)=>i!=r.k)],e:[`Le groupe contient un ancêtre commun et tous ses descendants : un seul coup de ciseaux suffit.`,`Il manque un seul taxon pour obtenir un groupe monophylétique : ${m[0]}.`,`Il manque plusieurs taxons pour obtenir un groupe monophylétique : ${m.join(' ; ')}.`][r.k]+(r.k?' Un taxon peut réunir plusieurs espèces, à condition d\'être lui-même monophylétique.':''),p:6}}},
completer:{n:[6],f(){const t=real(K()+1),l=L(t);let S,r;for(let g=0;g<800;g++){S=shuf(l).slice(0,2+R(2));r=type(t,S);if(r.k&&L(r.c).length<l.length)break}
  if(!r.k||L(r.c).length==l.length)return this.f();const add=L(r.c).filter(x=>!S.includes(x)),no=l.filter(x=>!L(r.c).includes(x));return{t:'multi',q:'Quelles espèces faut-il ajouter, au minimum, pour que le groupe surligné devienne <b>monophylétique</b> ?',h:draw(t,'rect',{hl:S}),o:[...add,...no].map(nm),ok:add.length,e:`Repère le dernier ancêtre commun des espèces surlignées, puis prends tous ses descendants : ${li(L(r.c))}.`,p:6}}},
raciner:{n:[9,13],f(){const t=real(K(),1),og=t.find(x=>typeof x=='string'),g=graph(t),u=[t];for(const e of shuf(g.E)){const r=rootAt(g,e);if(u.length<3&&!u.some(v=>same(v,r)))u.push(r)}return{t:'qcm',pic:1,q:`Voici un arbre non enraciné. On choisit <b>${nm(og)}</b> comme groupe externe. Quel arbre enraciné obtient-on ?`,h:drawU(g),o:u.map(x=>draw(spin(x))),e:`La racine se place sur la branche qui mène au groupe externe. ${og} se sépare donc en premier, et tous les autres forment l'ingroup. Les deux autres arbres viennent du même arbre non enraciné, mais avec une autre racine.`,p:2}}},
ouracine:{n:[9],f(){const t=real(K(),1),g=graph(t),e=R(g.E.length),r=rootAt(g,g.E[e]);return{t:'branche',ok:e,q:'Sur quelle branche de l\'arbre non enraciné faut-il placer la racine pour obtenir l\'arbre enraciné ci-contre ou ci-dessous ?',h:`<div class="duo">${drawU(g,{num:1})}${draw(spin(r))}</div>`,e:`Dans l'arbre enraciné, la racine sépare ${r.map(x=>li(L(x))).join(' d\'un côté, et ')} de l'autre. C'est la branche qui sépare ces deux ensembles.`,p:2}}},
incompatible:{n:[9],f(){const t=real(5,1),g=graph(t),sp=splits(t),w=wrong(t,1,u=>splits(u)!=sp),u=[w[0]];for(const e of shuf(g.E)){const r=rootAt(g,e);if(u.length<4&&!u.some(v=>same(v,r)))u.push(r)}return{t:'qcm',pic:1,q:'Lequel de ces arbres <b>ne peut pas</b> être obtenu en enracinant celui-ci ?',h:drawU(g),o:u.map(x=>draw(spin(x))),e:'Déplacer la racine ne change pas les regroupements de l\'arbre non enraciné. L\'intrus sépare les espèces autrement.',p:2}}},
compter:{n:[11],f(){const r=Math.random()<.6,n=r?3+R(LV+3):4+R(LV+2),f=[];for(let i=r?2:3;i<=n;i++)f.push(r?2*i-3:2*i-5);const v=f.reduce((a,b)=>a*b,1);return{t:'num',v,q:`Combien d'arbres <b>${r?'enracinés':'non enracinés'}</b> et entièrement résolus peut-on dessiner avec <b>${n} taxons</b> ?`,e:`${f.join(' × ')} = ${v.toLocaleString('fr')}. ${r?`Un arbre enraciné à 2 taxons offre 3 emplacements pour ajouter le 3ᵉ, puis 5 pour le 4ᵉ, puis 7…`:`Il n'existe qu'un arbre non enraciné à 3 taxons. Il offre 3 emplacements pour ajouter le 4ᵉ, puis 5 pour le 5ᵉ, puis 7…`}`}}},
ajouter:{n:[11],f(){const n=3+R(4);return{t:'num',v:2*n-1,q:`On a un arbre enraciné de <b>${n} taxons</b>. En combien d'endroits différents peut-on brancher un taxon de plus ?`,e:`L'arbre compte ${2*n-2} branches, plus la racine : ${2*n-2} + 1 = ${2*n-1} emplacements. C'est ainsi que l'on passe du nombre d'arbres à ${n} taxons à celui à ${n+1} taxons.`}}},
coder:{n:[7,12,13],f(d=data(LV?4:3,3),cols){cols=cols||d.ch.map((_,i)=>i);return{t:'grille',d,cols,q:'Observe ces créatures imaginaires, puis code la matrice.',h:zoo(d)+`<p class="leg">${cols.map(i=>`<b>${cname(d,i)}</b> : ${CH[d.ch[i]][1]} ou ${CH[d.ch[i]][2]}`).join(' · ')}</p>`,e:(()=>{const i=cols.find(i=>d.pol[i]);return `On code 0 l'état du groupe externe, ${d.og}, et 1 l'état différent.`+(i!=null?` Piège : pour « ${cname(d,i)} », ${d.og} montre l'état « ${CH[d.ch[i]][2]} ». C'est donc lui qui vaut 0.`:'')})()+mat(d,cols),p:8}}},
informatif:{n:[7,16],f(d=data(4,5)){const a=d.ch.map((_,i)=>i),y=a.filter(i=>d.inf[i]),z=a.filter(i=>!d.inf[i]);return{t:'multi',q:'Quels caractères de cette matrice sont <b>informatifs</b> ?',h:mat(d),o:[...y,...z].map(i=>cname(d,i)),ok:y.length,e:`Chaque état doit être présent chez au moins deux taxons, groupe externe compris. ${z.map(i=>`« ${cname(d,i)} » n'a l'état 1 que chez ${d.der[i][0]}`).join(' ; ')} : tous les arbres demandent alors un seul événement.`,p:8}}},
evenements:{n:[8,16],f(d=data(4,5)){const u=Math.random()<.5?d.t:pick(d.T.slice(1,8))[0],i=pick(d.ch.map((_,i)=>i).filter(i=>d.inf[i])),t=full(d,u),v=fitch(t,d.st[i]);return{t:'qcm',keep:1,q:`Combien d'événements évolutifs faut-il, au minimum, pour expliquer le caractère « <b>${cname(d,i)}</b> » sur cet arbre ?`,h:draw(t)+mat(d,[i]),o:['1','2','3'],oki:v-1,e:v==1?`Un seul : ${li(d.der[i])} forment un groupe monophylétique. Le changement a lieu une fois, sur la branche qui mène à leur ancêtre commun.`:`${v} : les porteurs de l'état 1 (${li(d.der[i])}) ne forment pas un groupe monophylétique. Il faut une convergence ou une réversion.`,p:9}}},
parcimonie:{n:[16,8],f(d=data(4,5)){const w=shuf(d.T.slice(1,9)).slice(0,2),o=[[d.t,d.best],...w];return{t:'qcm',pic:1,q:'Quel arbre faut-il retenir selon le principe de <b>parcimonie</b> ?',h:mat(d),o:o.map(x=>draw(full(d,x[0]))),after:o.map(x=>`${x[1]} événements`),e:`L'arbre retenu demande ${d.best} événements ; les deux autres en demandent ${w[0][1]==w[1][1]?w[0][1]+' chacun':w[0][1]+' et '+w[1][1]}. ${d.T.length} arbres enracinés sont possibles pour ces ${d.ing.length} taxons, et celui-ci est le plus parcimonieux de tous.`,p:9}}},
reconstruire:{n:[8,16,15],f(d=data(4,5)){return{t:'build',tree:full(d,d.t),d,q:'Construis l\'arbre <b>le plus parcimonieux</b> pour cette matrice.',h:mat(d),e:`L'arbre le plus parcimonieux demande ${d.best} événements :${draw(full(d,d.t))}`,p:8}}},
qualifier:{n:[3,12,4],f(d=data(4,5)){const t=full(d,d.t),i=pick(d.ch.map((_,i)=>i).filter(i=>fitch(t,d.st[i])==1||d.der[i].length>1)),s=d.der[i],one=fitch(t,d.st[i])==1,T4=['Une synapomorphie','Une symplésiomorphie','Une homoplasie','Une autapomorphie'];let k,who,v=1,e;
  const z=d.ing.filter(x=>!s.includes(x));if(one&&s.length>1&&z.length>1&&Math.random()<.45){k=1;who=z;v=0;e='C\'est l\'état du groupe externe, donc l\'état ancestral. Le partager ne dit rien d\'une parenté exclusive.'}
  else if(s.length==1){k=3;who=s;e='L\'état dérivé n\'est présent que chez un seul taxon : il ne permet pas de regrouper.'}else if(one){k=0;who=s;e='L\'état dérivé est partagé par tous les membres d\'un groupe monophylétique et n\'est apparu qu\'une fois.'}else{k=2;who=s;e='Sur cet arbre, l\'état dérivé demande plus d\'un événement : la ressemblance n\'est pas héritée d\'un ancêtre commun exclusif (convergence ou réversion).'}
  return{t:'qcm',q:`Voici l'arbre retenu. « ${cname(d,i)} : ${sname(d,i,v)} » chez <b>${li(who)}</b> : de quoi s'agit-il ?`,h:draw(t)+mat(d,[i]),o:[T4[k],...T4.filter((_,j)=>j!=k)],e,p:8}}},
placer:{n:[17,8],f(d=data(4,5)){const t=full(d,spin(d.t)),i=pick(d.ch.map((_,i)=>i).filter(i=>fitch(t,d.st[i])==1)),e=every(t).slice(1),id=[];let b=0;(function w(x){if(typeof x!='string')x.forEach(c=>{id[b++]=key(L(c));w(c)})})(t);return{t:'branche',ok:id.indexOf(key(d.der[i])),q:`« ${cname(d,i)} » passe de l'état « ${sname(d,i,0)} » à l'état « ${sname(d,i,1)} ». Sur quelle branche placer cet événement ?`,h:mat(d,[i])+draw(t,'rect',{num:1}),e:`L'état 1 est présent chez ${li(d.der[i])} et eux seuls : le changement a lieu sur la branche qui mène ${d.der[i].length>1?'à leur ancêtre commun':'à ce taxon'}.`,p:9}}},
externe:{n:[13],f(d=data(4,5)){const c=cname(d,0);return{t:'qcm',q:`On étudie ces ${d.ing.length} créatures au corps rond. Pourquoi peut-on prendre <b>${d.og}</b> comme groupe externe ?`,h:zoo(d)+`<p class="leg">Caractères étudiés : ${d.ch.map((_,i)=>cname(d,i)).join(', ')}.</p>`,o:['Son corps anguleux le place hors du groupe, et la forme du corps n\'est pas étudiée',`Son caractère « ${c} » le distingue, et c'est justement un caractère étudié`,pick(['Il est moins évolué que les autres et ressemble à leur ancêtre','Il est moins évolué que les autres : il ressemble donc davantage à leur ancêtre commun']),pick(['Il possède l\'état dérivé de chacun des caractères étudiés','Il possède l\'état dérivé de tous les caractères étudiés, à la différence des autres'])],e:'Le groupe externe est choisi à l\'extérieur du groupe étudié, sur des critères autres que ceux de l\'étude. On suppose ensuite qu\'il a conservé l\'état ancestral des caractères.',p:8}}}
};
const quest=()=>{const d=data(4,5);return['externe','coder','informatif','parcimonie','placer','qualifier'].map(k=>mk(k,d))};
const mk=(k,...a)=>({...G[k].f(...a),n:G[k].n,g:k});
const TH=[
 ['🔎','Lire un arbre','Parenté, groupes frères, événements, représentations',['lire','frere','meme','placer'],[5,17]],
 ['✍️','Formules parenthésées','Coder un arbre, tracer un arbre',['f2t','intrus','ecrire','tracer'],[]],
 ['✂️','Types de groupes','Mono-, para- et polyphylétique',['groupe','groupe','completer'],[6]],
 ['🌱','Enraciner et compter','Racine, groupe externe, nombre d\'arbres',['raciner','ouracine','incompatible','compter','ajouter'],[13]],
 ['🔢','Matrice et polarisation','Coder 0 et 1, repérer l\'informatif',['coder','informatif','externe'],[7,12,13]],
 ['⚖️','Parcimonie','Compter les événements, choisir et construire l\'arbre',['evenements','parcimonie','reconstruire','qualifier'],[16]],
 ['🧬','Espèce, homologie, cladistique','Les notions de base du cours',[],[1,2,3,4,15]],
 ['🏛️','Histoire et théories','De Lamarck à la synthèse étendue',[],[18,19,20,21,22]],
 ['🚫','Idées reçues','Finalisme, fossiles vivants, échelle des êtres',[],[23]],
 ['🌍','Domaines du vivant','Eubactéries et archées, dont les eucaryotes',[],[24]]];
/* ── séance ── */
let S={},P={};try{P=JSON.parse(localStorage.getItem('deov-exos')||'{}')}catch(e){}
const bankQ=ns=>shuf(BANK.filter(q=>q.n.some(x=>ns.includes(x)))).map(q=>({...q}));
function mix(gens,ns,n=10){const b=bankQ(ns),out=[];let i=0;gens=shuf(gens);for(;out.length<n;i++){if(gens.length&&(!b.length||i%5<(gens.length>1?4:3)))out.push(mk(gens[i%gens.length]));else if(b.length)out.push(b.pop());else break}return shuf(out)}
/* « quoi » dit comment refaire des questions ; la séance en cours est gardée sur l'appareil */
const QUOI={enq:()=>quest(),mel:()=>shuf([...shuf(Object.keys(G)).slice(0,6).map(g=>mk(g)),...shuf(BANK).slice(0,4).map(q=>({...q}))])},refaire=q=>QUOI[q]||(q[0]=='t'?()=>mix(TH[+q.slice(1)][3],TH[+q.slice(1)][4]):byN(+q.slice(1)));
const CLP='deov-exos-partie',partie=()=>{if(window.PAUSE&&!S.qs)return null;try{const p=JSON.parse(localStorage.getItem(CLP));return p&&p.i<p.qs.length?p:null}catch(e){return null}};
function sauver(){try{const i=S.res.length;i&&i<S.qs.length?localStorage.setItem(CLP,JSON.stringify({t:Date.now(),title:S.title,quoi:S.quoi,lv:LV,i,res:S.res,qs:S.qs})):localStorage.removeItem(CLP)}catch(e){}}
function reprendre(){const p=partie();if(!p)return;LV=p.lv;S={title:p.title,quoi:p.quoi,make:refaire(p.quoi),qs:p.qs,i:p.i,res:p.res};show('play');next()}
function start(title,quoi){LV=+($('input[name=lv]:checked')||{value:1}).value;const make=refaire(quoi);S={title,quoi,make,qs:make(),i:0,res:[]};show('play');next()}
function show(id){for(const x of['home','play','end'])$('#'+x).hidden=x!=id;scrollTo(0,0)}
const TYP={qcm:'Une seule réponse',vf:'Vrai ou faux ?',multi:'Plusieurs réponses possibles',assoc:'Associe',ordre:'Touche les éléments dans l\'ordre',trous:'Complète',num:'Écris un nombre',grille:'Touche une case pour changer sa valeur',build:'Touche deux éléments pour les réunir',formule:'Compose la formule',branche:'Touche le numéro d\'une branche'};
const nb=s=>typeof s=='string'?s.replace(/ ([?!:;»])/g,'\u00a0$1').replace(/« /g,'«\u00a0'):s;
function next(){const q=S.qs[S.i];q.q=nb(q.q);q.e=nb(q.e);if(q.o&&q.t!='assoc')q.o=q.o.map(nb);$('#bar').innerHTML=`<span>${S.title}</span><span>${S.i+1} / ${S.qs.length}</span>`;$('#prog i').style.width=S.i/S.qs.length*100+'%';
  $('#kind').textContent=TYP[q.t];$('#ask').innerHTML=q.q;$('#fig').innerHTML=q.h||'';$('#fb').hidden=true;const z=$('#zone'),ok=$('#ok');z.innerHTML='';z.className=q.pic?'pics':'';ok.hidden=false;ok.disabled=true;
  const A=UI[q.t](q,z,v=>ok.disabled=!v,()=>ok.click());ok.onclick=()=>{ok.hidden=true;const r=A();q.r=r;S.res.push(r);for(const x of q.n){const p=P[x]=P[x]||[0,0];p[0]+=r;p[1]++}try{localStorage.setItem('deov-exos',JSON.stringify(P))}catch(e){}sauver();
    const f=$('#fb');f.hidden=false;f.className='card '+(r?'yes':'nope');f.innerHTML=`<h3 tabindex="-1">${r?pick(['Exact !','Bien vu !','C\'est ça !']):'Pas tout à fait'}</h3><div>${q.fx||''}${q.e}</div>${q.p?`<p class="leg">Polycopié, p. ${q.p}</p>`:''}<button class="go" id="nx">${S.i+1<S.qs.length?'Question suivante':'Voir mon bilan'}</button>`;
    $('#nx').onclick=()=>{S.i++;S.i<S.qs.length?next():end()};$('h3',f).focus({preventScroll:true});f.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  scrollTo(0,0)}
const btn=(h,c='')=>{const b=document.createElement('button');b.innerHTML=h;b.className=c;return b};
const UI={
qcm(q,z,rd){const good=q.keep?q.oki:0,ix=q.o.map((_,i)=>i),o=q.keep?ix:shuf(ix);let s=-1;const B=o.map(i=>{const b=btn(q.o[i],'op');b.setAttribute('aria-pressed',false);b.onclick=()=>{s=i;B.forEach(x=>{x.classList.toggle('sel',x==b);x.setAttribute('aria-pressed',x==b)});rd(1)};z.append(b);return b});
  return()=>{B.forEach((b,j)=>{b.disabled=true;if(o[j]==good)b.classList.add('good');else if(o[j]==s)b.classList.add('bad');if(q.after)b.insertAdjacentHTML('beforeend',`<em>${q.after[o[j]]}</em>`)});return s==good}},
vf(q,z,rd){return UI.qcm(Object.assign(q,{o:['Vrai','Faux'],keep:1,oki:q.v?0:1}),z,rd)},
multi(q,z,rd){const o=shuf(q.o.map((_,i)=>i)),s=new Set,B=o.map(i=>{const b=btn(q.o[i],'op ck');b.setAttribute('aria-pressed',false);b.onclick=()=>{s.has(i)?s.delete(i):s.add(i);b.classList.toggle('sel',s.has(i));b.setAttribute('aria-pressed',s.has(i));rd(s.size)};z.append(b);return b});
  return()=>{let r=true;B.forEach((b,j)=>{b.disabled=true;const g=o[j]<q.ok,c=s.has(o[j]);if(g!=c)r=false;b.classList.add(g?'good':c?'bad':'z');if(g&&!c)b.insertAdjacentHTML('beforeend','<em>oubliée</em>')});return r}},
assoc(q,z,rd){const opts=shuf(q.o.map(x=>x[1])),S_=q.o.map((x,i)=>{const l=document.createElement('label');l.className='as';l.innerHTML=`<span>${x[0]}</span><select><option value="">Choisir…</option>${opts.map(o=>`<option>${o}</option>`).join('')}</select>`;z.append(l);const s=$('select',l);s.onchange=()=>rd($$('select',z).every(y=>y.value));return s});
  return()=>{let r=true;S_.forEach((s,i)=>{const g=s.value==q.o[i][1];r=r&&g;s.disabled=true;s.parentNode.classList.add(g?'good':'bad');if(!g)s.insertAdjacentHTML('afterend',`<em>${q.o[i][1]}</em>`)});return r}},
ordre(q,z,rd){let s=[];const o=shuf(q.o.map((_,i)=>i)),B=o.map(i=>{const b=btn('<b class="nb"></b><span>'+q.o[i]+'</span>','op or');b.onclick=()=>{s.includes(i)?s=s.filter(x=>x!=i):s.push(i);B.forEach((x,j)=>{const k=s.indexOf(o[j]);$('.nb',x).textContent=k<0?'':k+1;x.classList.toggle('sel',k>=0)});rd(s.length==q.o.length)};z.append(b);return b});
  return()=>{const r=s.every((x,i)=>x==i);B.forEach((b,j)=>{b.disabled=true;b.classList.add(s.indexOf(o[j])==o[j]?'good':'bad')});if(!r)q.fx=`<p>Le bon ordre :</p><ol>${q.o.map(x=>`<li>${x}</li>`).join('')}</ol>`;return r}},
trous(q,z,rd){const a=[...q.s.matchAll(/\[(.*?)\]/g)].map(m=>m[1]),o=shuf([...a,...q.x]);z.innerHTML='<p class="tx">'+q.s.replace(/\[(.*?)\]/g,`<select aria-label="Mot manquant"><option value="">…</option>${o.map(x=>`<option>${x}</option>`).join('')}</select>`)+'</p>';const s=$$('select',z);s.forEach(x=>x.onchange=()=>rd(s.every(y=>y.value)));
  return()=>{let r=true;s.forEach((x,i)=>{const g=x.value==a[i];r=r&&g;x.disabled=true;x.classList.add(g?'good':'bad')});if(!r)q.fx=`<p><b>${q.s.replace(/[\[\]]/g,'')}</b></p>`;return r}},
num(q,z,rd,go){z.innerHTML='<input id="nu" inputmode="numeric" autocomplete="off" aria-label="Ta réponse" placeholder="Ta réponse">';const i=$('#nu'),v=()=>i.value.replace(/\s/g,'');i.oninput=()=>rd(/^\d+$/.test(v()));i.onkeydown=e=>{if(e.key=='Enter'&&/^\d+$/.test(v()))go()};return()=>{const r=+v()==q.v;i.disabled=true;i.classList.add(r?'good':'bad');return r}},
grille(q,z,rd){const d=q.d,c=q.cols;z.innerHTML=`<div class="scr" tabindex="0" role="region" aria-label="Matrice de caractères"><table class="mx"><tr><th></th>${c.map(i=>`<th scope="col">${cname(d,i)}</th>`).join('')}</tr>${d.names.map(x=>`<tr><th scope="row">${x}</th>${c.map(i=>`<td><button data-v="${d.st[i][x]}" aria-label="${x}, ${cname(d,i)}">?</button></td>`).join('')}</tr>`).join('')}</table></div>`;const B=$$('button',z);B.forEach(b=>b.onclick=()=>{b.textContent=b.textContent=='0'?'1':'0';rd(B.every(x=>x.textContent!='?'))});
  return()=>{let r=true;B.forEach(b=>{const g=b.textContent==b.dataset.v;r=r&&g;b.disabled=true;b.classList.add(g?'good':'bad')});return r}},
branche(q,z,rd){let s=-1;const g=$$('#fig .br');g.forEach(b=>{b.onclick=()=>{s=+b.dataset.b;g.forEach(x=>x.classList.toggle('on',x==b));z.innerHTML=`<p>Ta réponse : <b>branche ${s+1}</b></p>`;rd(1)};b.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();b.onclick()}}});z.innerHTML='<p>Aucune branche choisie.</p>';
  return()=>{g.forEach(b=>{b.onclick=b.onkeydown=null;b.removeAttribute('tabindex');b.classList.toggle('gd',+b.dataset.b==q.ok);b.classList.toggle('bd',+b.dataset.b==s&&s!=q.ok)});if(s!=q.ok)q.fx=`<p>Il fallait choisir la branche ${q.ok+1}.</p>`;return s==q.ok}},
build(q,z,rd){let st=[shuf(L(q.tree))],sel=-1;const pa=()=>{const g=st.at(-1);z.innerHTML='';const w=document.createElement('div');w.className='bu';g.forEach((t,i)=>{const b=btn(typeof t=='string'?esc(nm(t)):draw(t),'op'+(i==sel?' sel':''));b.setAttribute('aria-pressed',i==sel);b.onclick=()=>{if(sel<0)sel=i;else if(sel==i)sel=-1;else{st.push([[g[sel],g[i]],...g.filter((_,j)=>j!=i&&j!=sel)]);sel=-1}pa()};w.append(b)});z.append(w);if(st.length>1){const u=btn('↶ Défaire');u.onclick=()=>{st.pop();sel=-1;pa()};z.append(u)}rd(g.length==1)};pa();
  return()=>{const t=st.at(-1)[0],r=same(t,q.tree);z.lastChild.remove();const b=$('.op',z);b.disabled=true;b.classList.add(r?'good':'bad');if(!r&&q.d){const og=q.d.og,n=q.d.st.reduce((s,x)=>s+fitch(t,x),0),ro=t.includes(og);q.fx=`<p>${ro?`Ton arbre demande ${n} événements.`:`Le groupe externe, ${og}, doit se séparer en premier.`}</p>`}return r}},
formule(q,z,rd){let a=[];const l=shuf(L(q.tree));z.innerHTML='<p class="fo" id="fo" aria-live="polite"></p><div class="ks"></div>';const k=$('.ks',z),up=()=>{$('#fo').textContent=a.join('').replace(/,/g,', ')||'…';$$('button[data-s]',z).forEach(b=>b.disabled=a.includes(b.dataset.s));rd(l.every(x=>a.includes(x)))};
  for(const x of['(',')',',']){const b=btn(x,'ky');b.setAttribute('aria-label',{'(':'Parenthèse ouvrante',')':'Parenthèse fermante',',':'Virgule'}[x]);b.onclick=()=>{a.push(x);up()};k.append(b)}for(const x of l){const b=btn(esc(nm(x)));b.dataset.s=x;b.onclick=()=>{a.push(x);up()};k.append(b)}const u=btn('⌫ Effacer');u.onclick=()=>{a.pop();up()};k.append(u);up();
  return()=>{$$('button',k).forEach(b=>b.disabled=true);const n=x=>a.filter(y=>y==x).length;let t=null,m='';try{let i=0;const p=()=>{if(a[i]=='('){i++;const r=[p()];while(a[i]==','){i++;r.push(p())}if(a[i++]!=')')throw 0;return r}if(!l.includes(a[i]))throw 0;return a[i++]};t=p();if(i<a.length)throw 0}catch(e){t=null}
    if(!t)m=n('(')!=n(')')?`Tu as ouvert ${n('(')} parenthèse${n('(')>1?'s':''} et tu en as fermé ${n(')')}.`:'La formule est mal formée : chaque paire s\'écrit (A, B), et la formule entière est entre parenthèses.';else if(!bin(t))m='Une paire de parenthèses doit réunir exactement deux éléments : ici, un nœud est resté non résolu ou une parenthèse est en trop.';
    const r=!!t&&bin(t)&&same(t,q.tree);if(!r)q.fx=m?`<p>${m}</p>`:`<p>Ta formule décrit un autre arbre :</p>${draw(t)}`;$('#fo').classList.add(r?'good':'bad');return r}}
};
function end(){show('end');const n=S.res.filter(Boolean).length,by={};S.qs.forEach(q=>q.n.forEach(x=>{const b=by[x]=by[x]||[0,0];b[0]+=q.r;b[1]++}));
  $('#end').innerHTML=`<div class="card"><h2>${S.title}</h2><p id="score">${n} / ${S.qs.length}</p><h3>Par notion</h3>${Object.entries(by).sort((a,b)=>a[1][0]/a[1][1]-b[1][0]/b[1][1]).map(([k,v])=>row(k,v)).join('')}<div class="row"><button class="go" id="re">Recommencer avec de nouvelles questions</button><button id="hm">Choisir un autre entraînement</button></div></div>`;
  $('#re').onclick=()=>start(S.title,S.quoi);$('#hm').onclick=home;notes()}
const row=(k,v)=>`<button class="no" data-n="${k}"><span>${N[k]}</span><i><b style="width:${v[1]?v[0]/v[1]*100:0}%"></b></i><small>${v[1]?`${v[0]} / ${v[1]}`:'à découvrir'}</small></button>`;
const byN=k=>()=>mix(Object.keys(G).filter(g=>G[g].n.includes(k)),[k],10);
function notes(){$$('.no').forEach(b=>b.onclick=()=>start(N[b.dataset.n],'n'+b.dataset.n))}
function home(){show('home');const p=partie();$('#rp').hidden=!p;if(p)$('#rp').textContent=`Reprendre : ${p.title} (question ${p.i+1} sur ${p.qs.length})`;$('#nl').innerHTML=N.slice(1).map((_,i)=>row(i+1,P[i+1]||[0,0])).join('');$('#rz').hidden=!Object.keys(P).length;notes()}
$('#th').innerHTML=TH.map((t,i)=>`<button data-t="${i}"><i>${t[0]}</i><span><b>${t[1]}</b><small>${t[2]}</small></span></button>`).join('');
$$('#th button').forEach(b=>b.onclick=()=>{start(TH[b.dataset.t][1],'t'+b.dataset.t)});
$('#enq').onclick=()=>start('L\'enquête complète','enq');
$('#mel').onclick=()=>start('Mélange','mel');
$('#rp').onclick=reprendre;$('#quit').onclick=home;$('#logo').onclick=home;$('#rz').onclick=()=>{P={};try{localStorage.removeItem('deov-exos')}catch(e){}home()};
home();if(window.REPRENDRE)reprendre();
addEventListener('message',e=>{if(e.source===parent&&e.data==='reprendre'&&$('#play').hidden)reprendre()});
window.CONTEXTE=()=>$('#play').hidden?'':[$('#kind'),$('#ask')].map(e=>e.innerText.trim()).join(' : ').replace(/\s+/g,' ').slice(0,600);
