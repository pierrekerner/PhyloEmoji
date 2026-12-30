/* ══ PLANCHE DE SILHOUETTES ══
   Une seule image, chargée à la première silhouette affichée. Une silhouette = [x, y, largeur, hauteur].
   Si l'image manque, REPLI(nom latin), défini par le jeu, donne ce qui la remplace. */
const PLANCHE={src:'%%PLANCHE%%',W:%%PLW%%,H:%%PLH%%};
function planche(f){let i=PLANCHE.img;
  if(!i){i=PLANCHE.img=new Image;i.onerror=()=>{PLANCHE.ko=1;document.querySelectorAll('svg.sil').forEach(s=>s.outerHTML=REPLI(s.dataset.l))};i.src=PLANCHE.src}
  if(f&&!i.complete)i.addEventListener('load',f,{once:true});return i}
function vignette([x,y,w,h],c,l,t){planche();if(PLANCHE.ko)return REPLI(l);
  return`<svg class="sil ${c}" data-l="${l}"${t?` width="${t}" height="${t}"`:''} viewBox="0 0 ${w} ${h}" aria-hidden="true"><svg width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}"><image href="${PLANCHE.src}" width="${PLANCHE.W}" height="${PLANCHE.H}"/></svg></svg>`}
/* ══ CARTE DE L'ARBRE : zoom et déplacement ══
   Deux vues. « nest » : rectangles emboîtés (éléments HTML), un par groupe, qu'on ouvre et
   referme. « fan » : toutes les espèces sur le pourtour, sur un canvas. La rotation autour
   des nœuds étant libre, l'ordre des branches n'a pas de sens. */
function creerMAP({$,TINT,all,WIDE,R,dark,depart,seul,pic,fiche,corps}){
  const root=all[0],species=all.filter(n=>n.sp),groups=all.filter(n=>!n.sp&&!n.un&&n!==root),S={},body=corps,
   path=n=>{const r=[];for(;n;n=n.up)r.unshift(n);return r},has=(g,n)=>{for(;n;n=n.up)if(n===g)return true;return false},
   lca=(a,b)=>{const p=path(a),q=path(b);let i=0;while(p[i]&&p[i]===q[i])i++;return p[i-1]},leaves=n=>n.sp?[n]:n.kids.flatMap(leaves),
   norm=s=>s.toLowerCase().replace(/œ/g,'oe').normalize('NFD').replace(/[\u0300-\u036f]/g,''),ico=s=>pic(s,'ic')+' '+s.name;
  /* quelques espèces d'un groupe, prises dans ses différentes branches */
  const exemples=(n,k)=>{while(n.kids.length===1&&!n.kids[0].sp)n=n.kids[0];const L=(n.sp?[n]:n.kids).map(c=>leaves(c).filter(s=>s.em||s.sil)),o=[];for(let i=0;o.length<k&&L.some(l=>l[i]);i++)for(const l of L)if(l[i]&&o.length<k)o.push(l[i]);return o};
  const photos=(l,max)=>{if(!window.PHOTOS)return;const i=$('infoIn').querySelector('.ici');PHOTOS(i,l.map(s=>[s.name,s.latin]),max,()=>{if(l.length===1&&i.isConnected)i.insertAdjacentHTML('beforebegin',`<div class="grande">${pic(l[0],'gd')}</div>`)})}; // sans photo : le dessin en grand
  const stage=$('stage'),world=$('world');WIDE=new Set(WIDE);
  const cv=$('map'),cx=cv.getContext('2d'),SPAN=Math.PI*1.6;
  const calm=matchMedia('(prefers-reduced-motion:reduce)'),night=matchMedia('(prefers-color-scheme:dark)');
  let W=0,H=0,V={x:0,y:-300,z:.2},sel=null,marks=new Map,duo=null,K='nest',raf=0,anim=0,labels=[],fresh=true;
  /* mise en place de l'éventail : seuls les groupes ouverts (« opened », commun aux deux vues) montrent
     leur contenu. Un groupe fermé occupe une place au bord, comme une espèce. n.T : position visée ;
     n.a, n.r, n.x, n.y : position en cours, animée quand on déplie ou replie. */
  const opened=new Set;let ring=[],shown=[],step=1,was=1,span=SPAN,slide=0,mort=false;
  const tip=n=>n.sp||!opened.has(n),pos=n=>{n.x=n.r*Math.cos(n.a);n.y=n.r*Math.sin(n.a)};
  const size=n=>n.nl=n.sp?1:n.kids.reduce((s,k)=>s+size(k),0);size(root);
  const ang=i=>-Math.PI/2-span/2+i*step;
  for(const n of all){n.col=path(n).reverse().map(p=>TINT[p.name]).find(Boolean)||'#8a6a4f';
    if(typeof n.sil==='string'){n.img=new Image;n.img.onload=()=>draw();n.img.src=n.sil}}
  function spread(now){const old=new Set(shown);ring=[];shown=[];
    (function lay(n){shown.push(n);if(tip(n)){n.i=n.i0=n.i1=ring.push(n)-1;n.h=0;n.w=1;return}
      let k=[...n.kids];if(k.length===2){k.sort((a,b)=>b.nl-a.nl);if(n.d%2)k.reverse()}
      k.forEach(lay);n.w=k.reduce((s,c)=>s+c.w,0);n.h=1+Math.max(...k.map(c=>c.h));n.i=k.reduce((t,c)=>t+c.i*c.w,0)/n.w;n.i0=Math.min(...k.map(c=>c.i0));n.i1=Math.max(...k.map(c=>c.i1))})(root);
    const N=ring.length;was=step;span=Math.min(SPAN,(N-1)*.6);step=N>1?span/(N-1):1;
    for(const n of shown){const a=ang(n.i),r=n===root?0:R*(1-n.h/root.h);n.T={a,r,x:r*Math.cos(a),y:r*Math.sin(a)};
      n.A=old.has(n)?{a:n.a,r:n.r}:n.up?.A||{a,r}}                                    // un nœud qui apparaît part de son parent
    cancelAnimationFrame(slide);const t0=performance.now(),quick=now||calm.matches||document.hidden;
    (function f(){const p=quick?1:Math.min(1,(performance.now()-t0)/600),e=1-(1-p)**3;
      for(const n of shown){n.a=n.A.a+(n.T.a-n.A.a)*e;n.r=n.A.r+(n.T.r-n.A.r)*e;pos(n)}draw();if(p<1)slide=requestAnimationFrame(f)})()}
  const use=k=>K=k;
  const nom=n=>n.sp||narrow()?n.name:`${n.name} (${n.nl})`,coupe=n=>{const t=nom(n);if(!narrow()||t.length<11)return[t];const m=t.search(/[ -]/)+1;return m?[t.slice(0,m).trim(),t.slice(m)]:[t]},
   large=n=>Math.max(...coupe(n).map(t=>cx.measureText(t).width)),few=z=>ring.length<40&&z*R*step*step>=16; // noms à l'horizontale sans chevauchement
  const X=x=>(x-V.x)*V.z+W/2,Y=y=>(y-V.y)*V.z+H/2;
  const narrow=()=>W<700,panel=()=>!$('info').hidden;
  const gap=()=>step*R*V.z;                       // écart entre deux espèces, en pixels
  /* dessin */
  const draw=()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})};
  /* la branche quitte son nœud vers l'enfant, sans longer le tronc : son origine reste lisible */
  function branch(n,c,w){const p=n.up,b=n.bord?Math.max(0,n.bord+w/2-1.5):0,e=Math.max(p.r,n.r-b/V.z),m=p.r+(e-p.r)*.3,C=Math.cos(n.a),Q=Math.sin(n.a);cx.beginPath();cx.moveTo(X(p.x),Y(p.y));
    cx.quadraticCurveTo(X(m*C),Y(m*Q),X(e*C),Y(e*Q));cx.strokeStyle=c;cx.lineWidth=w;cx.stroke()}
  /* dessin d'une espèce, centré en x, y ; s = taille */
  const PO='"Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
  function figure(k,n,im,x,y,s,t){if(n.em){k.font=`${s*.86}px ${PO}`;k.textAlign='center';k.textBaseline='middle';k.fillText(n.em,x,y+s*.05);return}
    const c=n.img?[0,0,im.naturalWidth,im.naturalHeight]:n.sil,q=s*t/Math.max(c[2],c[3]);k.drawImage(im,...c,x-c[2]*q/2,y-c[3]*q/2,c[2]*q,c[3]*q)}
  /* distance du centre au contour du dessin, du côté où arrive la branche : elle s'arrête là et ne se voit pas dans les parties évidées */
  let ck;
  function contour(n,im){if(!n.prof){const T=80,z=64,P=n.prof=[];
      try{if(!ck){const c=document.createElement('canvas');c.width=c.height=T;ck=c.getContext('2d',{willReadFrequently:true})}
        ck.clearRect(0,0,T,T);figure(ck,n,im,T/2,T/2,z,.92);const d=ck.getImageData(0,0,T,T).data;
        for(let i=0;i<64;i++){const a=i*Math.PI/32,c=Math.cos(a),q=Math.sin(a);let r=39;for(;r>0;r-=.5)if([-1,0,1].some(e=>d[4*(Math.floor(T/2+q*r+c*e)*T+Math.floor(T/2+c*r-q*e))+3]>110))break;P.push(r/z)}}
      catch(e){for(let i=0;i<64;i++)P[i]=.32}} // image illisible (fichier ouvert hors ligne)
    return n.prof[Math.round((n.a+Math.PI)*32/Math.PI+128)%64]}
  function paint(){if(!W)return;if(K==='nest'){world.style.transform=`translate(${W/2-V.x*V.z}px,${H/2-V.y*V.z}px) scale(${V.z})`;return}const D=dark(),dp=devicePixelRatio||1,ink=D?'#f1ecff':'#211642',g=gap();
    cx.setTransform(dp,0,0,dp,0,0);cx.fillStyle=D?'#171030':'#eaf4ff';cx.fillRect(0,0,W,H);cx.lineCap='round';cx.textBaseline='middle';
    for(const n of shown)if(!tip(n)&&TINT[n.name]&&!WIDE.has(n.name)){const a=ang(n.i0-.5),b=ang(n.i1+.5),r0=Math.max(0,n.r-26)*V.z,r1=(R+45)*V.z;
      cx.beginPath();cx.arc(X(0),Y(0),r1,a,b);cx.arc(X(0),Y(0),r0,b,a,true);cx.closePath();cx.globalAlpha=D?.25:.17;cx.fillStyle=TINT[n.name];cx.fill();cx.globalAlpha=1}
    const wid=n=>Math.min(3+1.1*Math.sqrt(n.nl),Math.max(1.6,(5+3.2*Math.sqrt(n.nl))*V.z));
    const s=Math.min(few(V.z)?52:76,Math.max(W>600?22:18,g*.92));let last=-99,im;const taken=[],choisi=n=>n===sel||marks.has(n)&&S.see?.includes(n);
    for(const n of ring){const on=choisi(n),x=X(n.x),y=Y(n.y);n.vis=false;n.bord=0;
      if(!on&&n.sp&&((n.i-last)*g<s*.92||g<12&&!n.em))continue;
      last=n.i;if(x<-250||y<-250||x>W+250||y>H+250)continue;
      n.vis=true;im=n.em?0:n.img||n.sil&&planche(draw);if(n.sp&&(n.em||im?.naturalWidth))n.bord=s*(on?.6:D&&!n.em?.48:contour(n,im))}
    for(const n of [...shown].sort((a,b)=>b.nl-a.nl))if(n.up)branch(n,n.col,wid(n)); // les plus fines par-dessus
    const seen=new Set(shown);for(const [n,c] of marks)if(n.up&&seen.has(n))branch(n,D?'#fff':'#211642',wid(n)+7);
    for(const [n,c] of marks)if(n.up&&seen.has(n))branch(n,c,wid(n)+3);
    for(const n of shown)if(!tip(n)){const r=Math.min(9,Math.max(2,Math.max(16*V.z,g*.12)));cx.beginPath();cx.arc(X(n.x),Y(n.y),n===sel?r+4:r,0,7);cx.fillStyle=n===sel?'#ffd23f':D?'#171030':'#fff';cx.fill();cx.strokeStyle=n===sel?ink:n.col;cx.lineWidth=2;cx.stroke();
      if(r>=7&&n!==root){cx.beginPath();cx.moveTo(X(n.x)-4,Y(n.y));cx.lineTo(X(n.x)+4,Y(n.y));cx.strokeStyle=n===sel?'#211642':ink;cx.stroke()}}
    /* espèces */
    const flat=few(V.z),police=flat?narrow()?13:15:0; // peu de branches : noms à l'horizontale, vers l'extérieur
    for(const n of ring){if(!n.vis)continue;const on=choisi(n),x=X(n.x),y=Y(n.y);taken.push([x-s*.45,y-s*.45,s*.9,s*.9]);
      if(on){cx.beginPath();cx.arc(x,y,s*.68,0,7);cx.fillStyle=marks.get(n)||'#ffd23f';cx.fill()}
      if(!n.sp){const r=Math.min(s*.42,20);cx.beginPath();cx.arc(x,y,r,0,7);cx.fillStyle=n.col;cx.fill();cx.strokeStyle='#fff';cx.lineWidth=2;cx.stroke();
        if(r>6){cx.beginPath();cx.moveTo(x-r*.45,y);cx.lineTo(x+r*.45,y);cx.moveTo(x,y-r*.45);cx.lineTo(x,y+r*.45);cx.lineWidth=Math.max(2,r*.16);cx.stroke()}}
      else if(n.em){cx.fillStyle=ink;figure(cx,n,0,x,y,s)}
      else if((im=n.img||n.sil&&planche(draw))?.naturalWidth){if(D){cx.beginPath();cx.arc(x,y,s*.52,0,7);cx.fillStyle='#fff';cx.fill()}figure(cx,n,im,x,y,s,D?.78:.92)}
      else{cx.beginPath();cx.arc(x,y,Math.max(3,s*.16),0,7);cx.fillStyle=n.col;cx.fill()}
      if(flat){cx.font=`800 ${police}px Nunito,sans-serif`;const L=coupe(n),l=large(n),c=Math.cos(n.a),q=Math.sin(n.a),d=(n.sp?s*.5:Math.min(s*.42,20))+7,m=Math.abs(c)<.1,u0=m?x-l/2:c>0?x+c*d:x+c*d-l,u=x>0&&x<W?Math.max(4,Math.min(W-l-4,u0)):u0,v=y+q*(d+(m?6:4))-(L.length-1)*(q<-.3?15:q>.3?0:7);
        cx.textAlign='left';cx.lineWidth=4;cx.lineJoin='round';cx.strokeStyle=D?'#171030':'#fff';L.forEach((t,i)=>{const a=m?u+(l-cx.measureText(t).width)/2:c>0?u:u+l-cx.measureText(t).width;cx.strokeText(t,a,v+i*15)});cx.fillStyle=ink;L.forEach((t,i)=>cx.fillText(t,m?u+(l-cx.measureText(t).width)/2:c>0?u:u+l-cx.measureText(t).width,v+i*15));n.lab=[u,v-12,l,9+15*L.length];taken.push(n.lab)}
      else if(n.lab=null,g>=13||on){const f=Math.min(17,Math.max(12,g*.62)),left=Math.cos(n.a)<0;cx.save();cx.translate(x,y);cx.rotate(left?n.a+Math.PI:n.a);cx.textAlign=left?'right':'left';
        const o=(left?-1:1)*(s*.62+5);cx.font=`${on?900:700} ${f}px Nunito,sans-serif`;cx.lineWidth=4;cx.strokeStyle=D?'#171030':'#fff';cx.lineJoin='round';{const w=cx.measureText(nom(n)).width,c=Math.cos(n.a),q=Math.sin(n.a);for(let d=s*.6+8;d<s*.6+w;d+=16)taken.push([x+c*d-7,y+q*d-7,14,14])}cx.strokeText(nom(n),o,0);cx.fillStyle=ink;cx.fillText(nom(n),o,0);
        if(g>44&&n.sp){cx.font=`italic 13px Nunito,sans-serif`;cx.strokeText(n.latin,o,17);cx.fillText(n.latin,o,17)}cx.restore()}}
    /* noms des groupes : les plus grands d'abord, sans chevauchement */
    labels=[];const names=g>=13;cx.textAlign='center';cx.font='800 14px Nunito,sans-serif';
    const tint=n=>TINT[n.name]&&!WIDE.has(n.name);const order=shown.filter(n=>!tip(n)&&!n.un).sort((a,b)=>(b===sel)-(a===sel)||(b===root)-(a===root)||!!tint(b)-!!tint(a)||b.nl-a.nl);
    for(const n of order){
      if(n!==sel&&!tint(n)&&n.nl<3&&g<30)continue;
      const w=cx.measureText(n.name).width+14,x0=X(n.x),y0=Y(n.y),pos=[];
      if(tint(n)&&V.z<.42){const at=m=>pos.push([X(m*Math.cos(n.a)),Y(m*Math.sin(n.a))]);if(!names)at(R+(s*.6+6+Math.min(w/2/Math.abs(Math.cos(n.a)),11/Math.abs(Math.sin(n.a))))/V.z);at((n.r+R)/2);if(names)at(n.r+(R-n.r)*.3)}
      if(names||!tint(n)||n===sel)pos.push(...(n===root?[[x0,y0+20]]:n.r<R*.45?[[x0+w/2+11,y0],[x0-w/2-11,y0],[x0,y0-20]]:[[x0,y0-20],[x0,y0+20],[x0+w/2+11,y0],[x0-w/2-11,y0]])); // près du tronc, jamais dessous : l'ordre des noms suit celui des nœuds
      const free=([x,y])=>{const l=x-w/2,t=y-11,over=(X,Y,A,B)=>l<X+A&&l+w>X&&t<Y+B&&t+22>Y;return l>2&&t>2&&l+w<W-2&&t+22<H-2&&!labels.some(o=>over(o.x-3,o.y-3,o.w+6,28))&&!taken.some(o=>over(...o))};
      const p=pos.find(free)||(n===sel&&pos.at(-4));if(!p)continue;const [x,y]=p,b={x:x-w/2,y:y-11,w,h:22,n};
      labels.push(b);cx.beginPath();cx.roundRect?cx.roundRect(b.x,b.y,w,22,11):cx.rect(b.x,b.y,w,22);cx.fillStyle=n===sel?'#ffd23f':D?'#2a1f4d':'#fff';cx.fill();cx.strokeStyle=n.col;cx.lineWidth=1.5;cx.stroke();cx.fillStyle=n===sel?'#211642':ink;cx.fillText(n.name,x,y+1)}
  }
  /* ── rectangles emboîtés ── */
  let lean=false; // itinéraire : les groupes hors du chemin sont réduits à un « + »
  /* Petit écran : arbre réduit à une question. On garde les espèces et leurs ancêtres communs ; les groupes
     sautés entre deux sont résumés par une pastille (« via »), qui les affiche quand on la touche. */
  let mire=null;const plan=stage.parentElement,tout=document.createElement('button');tout.id='tout';tout.type='button';tout.textContent="Tout l'arbre";plan.append(tout);
  const base=()=>mire?mire.r:root,bas=n=>mire?mire.k.get(n)||[]:n.kids,haut=n=>mire?mire.h.get(n):n.up,ouvert=n=>n.via||opened.has(n);
  function viser(r,ns,plus=[]){const g=new Set([r,...ns,...plus]);for(const a of ns)for(const b of ns)g.add(lca(a,b));mire={r,ns,g,k:new Map,h:new Map,v:[]};
    (function f(n){const L=[];mire.k.set(n,L);for(const k of n.kids){let c=k,s=[];if(!ns.some(x=>has(c,x)))continue;
        while(!g.has(c)){if(!c.un)s.push(c);c=c.kids.find(q=>ns.some(x=>has(q,x)))}
        let p=n;if(s.length){const v={via:s,un:1,name:'',up:n,d:n.d+1,id:mire.v.length,kids:[c]};mire.v.push(v);mire.k.set(v,[c]);mire.h.set(v,n);L.push(v);p=v}else L.push(c);
        mire.h.set(c,p);f(c)}})(r);plan.classList.add('mire')}
  const quitter=()=>{mire=null;plan.classList.remove('mire')};
  tout.onclick=()=>{const v=mire;quitter();lean=true;reveal(v.ns,1);build();fit([v.r,...v.ns])};
  const els=new Map,HEAD=36,GUT=28,PAD=9,GAP=11,BUS=17;
  const txt=(t,f)=>{cx.font=f+' Nunito,sans-serif';return cx.measureText(t).width};
  const start=()=>{opened.clear();for(const n of depart)opened.add(n)};
  const unfold=n=>{opened.add(n);n.kids.forEach(k=>!k.sp&&(k.un||seul&&n.kids.length===1)&&unfold(k))};                // les nœuds sans nom s'ouvrent avec leur parent
  const fold=n=>{for(const o of [...opened])if(o!==root&&has(n,o))opened.delete(o)};
  const reveal=(ns,only)=>{if(only)opened.clear();for(const n of ns)for(const p of path(n.sp?n.up:n))opened.add(p)};
  /* Chaque rectangle garde ses meilleures formes possibles (largeur × hauteur) ; on choisit
     ensuite celles qui font tenir l'arbre entier le plus grand possible à l'écran. */
  const top5=L=>{L.sort((a,b)=>a.w-b.w||a.h-b.h);const o=[];let m=1e9;for(const f of L)if(f.h<m-1){o.push(f);m=f.h}const k=Math.ceil(o.length/26);return o.filter((_,i)=>i%k===0||i===o.length-1)};
  function shapes(n){
    if(n.sp)return[{w:126,h:112}];
    if(n.via)return shapes(bas(n)[0]).map(f=>({f:[f],per:1,w:Math.max(126,f.w),h:f.h+30}));
    if(!opened.has(n))return lean?[{w:44,h:34}]:[{w:Math.max(136,txt(n.name,'800 16px')+58),h:92}];
    const S=bas(n).map(shapes),head=txt(n.name,n.un?'italic 600 14px':n===root?'900 20px':'900 17px')+GUT+64,out=[],k=S.length;
    const add=(f,per)=>{const rows=[];for(let i=0;i<k;i+=per)rows.push(f.slice(i,i+per));
      out.push({f,per,w:Math.max(head,...rows.map(r=>r.reduce((t,q)=>t+q.w+GAP,-GAP)+GUT+PAD)),h:HEAD+PAD+rows.reduce((t,r)=>t+BUS+Math.max(...r.map(q=>q.h)),0)})};
    if(k===2)for(const a of S[0])for(const b of S[1]){add([a,b],1);add([a,b],2)}
    else for(let per=1;per<=k;per++)for(const t of[0,.25,.5,.75,1])add(S.map(L=>L[Math.round(t*(L.length-1))]),per);
    return top5(out)}
  function measure(){const q=mire&&room(),w=q?q.w-20:W-(narrow()?20:60),h=q?q.h-20:H-(narrow()?76+(($('tools')?.offsetHeight||46)+18):190);
    let best=null,z=0;for(const f of shapes(base())){const q=Math.min(w/f.w,h/f.h);if(q>z)[best,z]=[f,q]}
    (function set(n,f){n.B={w:f.w,h:f.h};if(!f.f)return;n.B.rows=[];const k=bas(n);for(let i=0;i<k.length;i+=f.per)n.B.rows.push(k.slice(i,i+f.per));k.forEach((k,i)=>set(k,f.f[i]))})(base(),best)}
  function place(n,x,y){Object.assign(n.B,{x,y});if(n.sp||!ouvert(n))return;if(n.via)return place(bas(n)[0],x,y+30);let v=y+HEAD;
    for(const r of n.B.rows){let u=x+GUT;v+=BUS;for(const k of r){place(k,u,v);k.B.bus=v-BUS/2;u+=k.B.w+GAP}v+=Math.max(...r.map(k=>k.B.h))}}
  function build(){if(!W)return;measure();place(base(),0,0);const live=new Set;let lines='',bold='';
    (function w(n){live.add(n);let e=els.get(n);const o=n.sp?'sp':n.via?'via':opened.has(n)?'open':lean?'mini':'shut',B=n.B;
      const tint=path(n).reverse().find(p=>TINT[p.name]);
      if(!e){e=document.createElement('div');els.set(n,e);const u=haut(n)?.B||B;Object.assign(e.style,{left:u.x+'px',top:u.y+'px',width:B.w+'px',height:B.h+'px',opacity:0,zIndex:n.d});world.append(e);e.offsetWidth}
      if(e.kind!==o+!!mire){e.kind=o+!!mire;
        e.innerHTML=n.sp?`<button data-pick="${n.id}">${pic(n,'pc')}<b>${n.name}</b><i>${n.latin}</i></button>`
         :o==='via'?`<button data-via="${n.id}" aria-label="Afficher ${n.via.length>1?'les '+n.via.length+' groupes intermédiaires':'le groupe intermédiaire'} : ${n.via.map(v=>v.name).join(', ')}">+ ${n.via.length} groupe${n.via.length>1?'s':''}</button>`
         :o==='open'?`<button class="ttl" data-pick="${n.id}"><u></u>${n.name}</button>${n===root||mire?'':`<button class="tog" data-fold="${n.id}" aria-expanded="true" aria-label="Replier ${n.name}">−</button>`}`
         :o==='mini'?`<button data-open="${n.id}" aria-expanded="false" title="${n.name}" aria-label="Ouvrir ${n.name}">+</button>`:`<button data-open="${n.id}" aria-expanded="false"><b>${n.name}</b><span class="pre">${exemples(n,4).map(s=>pic(s,'px')).join('')}</span><small>${n.nl} espèce${n.nl>1?'s':''}</small><em>+</em></button>`}
      e.className=`bx ${o}${n.un&&!n.via?' un':''}${n===root?' luca':''}${n===sel?' on':''}${n.d%2?' odd':''}${S.see?.includes(n)?' see':''}`;
      e.style.setProperty('--t',tint?TINT[tint.name]:'#8a6a4f');e.style.setProperty('--m',marks.get(n)||'#ffd23f');
      Object.assign(e.style,{left:B.x+'px',top:B.y+'px',width:B.w+'px',height:B.h+'px',opacity:1});
      const up=haut(n);if(up){const p=up.B,c=n.via?bas(n)[0]:n,kx=c.sp?c.B.x+c.B.w/2:c.B.x+17,fin=o==='open'?B.y+18:B.y,d=up.via?`M${kx} ${p.y+27}V${fin}`:`M${p.x+17} ${p.y+18}V${B.bus}H${kx}V${fin}`;lines+=`<path d="${d}" stroke="${tint?TINT[tint.name]:'#8a6a4f'}"/>`;
        if(marks.has(c))bold+=`<path d="${d}" stroke="${dark()?'#fff':'#211642'}" stroke-width="8"/><path d="${d}" stroke="${marks.get(c)}" stroke-width="5"/>`}
      if(ouvert(n)&&!n.sp)bas(n).forEach(w)})(base());
    for(const [n,e] of els)if(!live.has(n)){els.delete(n);if(narrow()){e.remove();continue}e.style.opacity=0;e.style.pointerEvents='none';setTimeout(()=>e.remove(),260)}
    const g=$('wires');g.setAttribute('width',base().B.w);g.setAttribute('height',base().B.h);g.innerHTML=lines+bold;
    if(!calm.matches){g.classList.remove('in');g.getBoundingClientRect();g.classList.add('in')}}
  world.onclick=e=>{const b=e.target.closest('button');if(!b||moved>5)return;const {pick:p,open:o,fold:f,via:v}=b.dataset;
    if(v){const m=mire,n=m.v[v];viser(m.r,m.ns,[...m.g,...n.via]);build();fit([mire.r]);els.get(n.via[0])?.querySelector('button').focus({preventScroll:true})}
    else if(p)pickNode(all[p],true);else if(o){const n=all[o];lean=false;unfold(n);if(narrow()){build();fit([n])}else{pickNode(n)}els.get(n)?.querySelector('button').focus({preventScroll:true})}
    else if(f){const n=all[f];fold(n);if(sel&&has(n,sel)&&sel!==n)clear();build();fit([n.up]);els.get(n)?.querySelector('button').focus({preventScroll:true})}};
  /* mouvements */
  const lim=z=>K==='nest'?Math.min(2.5,Math.max(.07,z)):Math.min(1.6,Math.max(Math.min(W,H)/R*.2,z));
  function go(t,now){cancelAnimationFrame(anim);if(now||calm.matches||document.hidden){V=t;return draw()}
    const a={...V},t0=performance.now(),T=Math.min(1700,550+190*Math.abs(Math.log(t.z/a.z)));(function f(){const p=Math.min(1,(performance.now()-t0)/T),e=p<.5?4*p*p*p:1-(-2*p+2)**3/2;
      const z=a.z*(t.z/a.z)**e,q=Math.abs(t.z/a.z-1)<1e-4?e:(1/z-1/a.z)/(1/t.z-1/a.z);
      V={z,x:a.x+(t.x-a.x)*q,y:a.y+(t.y-a.y)*q};draw();if(p<1)anim=requestAnimationFrame(f)})()}
  function zoom(k,px=W/2,py=H/2,smooth){const z=lim(V.z*k),wx=(px-W/2)/V.z+V.x,wy=(py-H/2)/V.z+V.y,t={z,x:wx-(px-W/2)/z,y:wy-(py-H/2)/z};if(smooth)go(t);else{cancelAnimationFrame(anim);V=t;draw()}}
  const top0=ns=>{const l=ns.reduce((a,b)=>lca(a,b));return l.sp?l.up:l};
  const room=()=>{const side=panel()&&!narrow()?K==='fan'?380:340:0,low=panel()&&narrow()?$('info').offsetHeight:0,top=mire?66:K==='nest'?64:narrow()?60:ring.length<40?50:16,outils=($('tools')?.offsetHeight||46)+18,foot=mire?low?12:outils:!low?K==='nest'?outils:narrow()?Math.max(100,outils):50:0;return{side,low,top,foot,w:W-side,h:H-low-foot-top}};
  function fit(ns,now){ // cadre des nœuds, en laissant la place de la fiche et des noms
    if(K==='fan'){ns=ns.filter(n=>shown.includes(n)).map(n=>n.T);if(!ns.length)ns=shown.map(n=>n.T)}
    if(K==='nest'){const b=(ns.length>1?top0(ns):ns[0]).B;ns=[{x:b.x,y:b.y},{x:b.x+b.w,y:b.y+b.h}]}
    let px=0;if(K==='fan'&&ring.length<40){cx.font=`800 ${narrow()?13:15}px Nunito,sans-serif`;px=34+Math.max(...ring.map(n=>Math.abs(Math.cos(n.T.a))>.45?large(n):40))}
    const xs=ns.map(n=>n.x),ys=ns.map(n=>n.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const {side,low,top,foot,w,h}=room(),pad=K==='nest'?narrow()?10:30:narrow()?ring.length<40?112:46:ring.length<40?150:120;
    const ech=(a,b)=>Math.min(K==='nest'?1.05:.7,lim(Math.min((w-2*a)/Math.max(1,x1-x0),(h-2*b)/Math.max(1,y1-y0))));
    let z=px?ech(px,48):0;if(!px||!few(z))z=ech(pad,Math.min(pad,h*(K==='fan'?.2:.17)));
    go({z,x:(x0+x1)/2+side/2/z,y:(y0+y1)/2+(low+foot-top)/2/z},now)}
  const inside=n=>[n,...ring.filter(l=>has(n,l))];
  const home=now=>fit(K==='nest'?[root]:shown,now),redo=now=>K==='nest'?build():spread(now);
  /* éventail : le zoom choisi est gardé et l'élément touché reste à sa place. La vue ne glisse que si le groupe ouvert déborde,
     ne recule que s'il ne tient pas à l'écran, et n'avance que si les feuilles deviennent trop serrées. */
  function keep(n,ns){if(n===root)return draw();
    const {top,w,h}=room(),px=z=>step*R*z,ease=narrow()?40:56,least=narrow()?20:24,droit=few(V.z),a=!droit?narrow()?90:130:narrow()?64:120,b=droit?52:narrow()?96:120;
    const sx=(n.A.r*Math.cos(n.A.a)-V.x)*V.z,sy=(n.A.r*Math.sin(n.A.a)-V.y)*V.z,xs=ns.map(q=>q.T.x),ys=ns.map(q=>q.T.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    let z=V.z;if(ns.length>1){if(px(z)<ease)z=lim(Math.max(z,Math.min(ease,Math.max(was*R*z,least))/(step*R)));
      const tient=Math.min((w-2*a)/Math.max(1,x1-x0),(h-2*b)/Math.max(1,y1-y0));if(z>tient)z=lim(Math.max(tient,Math.min(z,least/(step*R))))}
    let x=n.T.x-sx/z,y=n.T.y-sy/z;const big=(x1-x0)*z+2*a>w+1||(y1-y0)*z+2*b>h+1;
    if(big&&ns.length>1){x=R*.9*Math.cos(n.T.a)-(w-W)/2/z;y=R*.9*Math.sin(n.T.a)-(top+h/2-H/2)/z}
    else{const l=(x0-x)*z+W/2-a,d=(x1-x)*z+W/2+a,t=(y0-y)*z+H/2-b,f=(y1-y)*z+H/2+b;
      x+=(l<0?l:d>w?d-w:0)/z;y+=(t<top?t-top:f>top+h?f-top-h:0)/z}
    go({z,x,y})}
  /* sélection */
  const chip=n=>`<button data-go="${n.id}">${n.sp?(n.em||'')+' '+n.name:n.name}</button>`;
  function info(h,court){$('info').classList.toggle('court',!!court&&narrow());$('info').hidden=false;$('infoIn').innerHTML=h;$('info').scrollTop=0}
  const trail=n=>{const p=path(n).slice(1,-1).filter(p=>!p.un);return p.length?`<p class="trail">Dans : ${p.reverse().map(chip).join(' ‹ ')}</p>`:''};
  /* itinéraire entre deux espèces */
  function route(a,b){duo=[a||null,b||null];const val=x=>x?x.name.replace(/"/g,'&quot;'):'';
    let h=`<h3>Ancêtre commun</h3><label class="stop"><i style="background:#5fd68a"></i><input id="ra" list="spl" autocomplete="off" aria-label="Première espèce" placeholder="Première espèce" value="${val(a)}"></label><label class="stop"><i style="background:#ff9f45"></i><input id="rb" list="spl" autocomplete="off" aria-label="Deuxième espèce" placeholder="Deuxième espèce" value="${val(b)}"></label>`;
    marks=new Map;S.see=[a,b].filter(Boolean);sel=null;let l;
    if(a&&b&&a!==b){l=lca(a,b);sel=l;for(const [q,c] of[[a,'#5fd68a'],[b,'#ff9f45']])for(const p of path(q))if(p.d>l.d)marks.set(p,c);
      const st=(n,c,k)=>`<li${k?' class="top"':''}><i style="background:${c}"></i><button data-go="${n.id}">${n.sp?ico(n):n.name}</button></li>`,up=q=>path(q).filter(p=>p.d>l.d&&!p.un);
      h+=`<p>${l===root?'Leur dernier ancêtre commun est <strong>LUCA</strong>, celui de tout le vivant.':`Leur dernier ancêtre commun est celui du groupe <strong>${l.name}</strong>.`}</p><ol class="route">${up(a).reverse().map(n=>st(n,'#5fd68a')).join('')}${st(l,'#ffd23f',1)}${up(b).map(n=>st(n,'#ff9f45')).join('')}</ol>${body(l)}`}
    else h+='<p>Écris deux espèces, ou touche-les dans l\'arbre.</p>';
    info(h);const by=v=>species.find(s=>norm(s.name)===norm(v.trim()));
    $('ra').onchange=$('rb').onchange=()=>{const p=by($('ra').value),q=by($('rb').value);if(p&&q&&p!==q)route(p,q);else duo=[p||null,q||null]};
    if(l)reveal([a,b],1);lean=!!l;l&&K==='nest'&&narrow()?viser(l,[a,b]):quitter();redo();l?fit([l,a,b]):draw()}
  function pickNode(n,stay){
    if(stay&&duo&&n.sp&&!(duo[0]&&duo[1])&&!duo.includes(n))return duo[0]?route(duo[0],n):route(n,duo[1]);
    const reste=mire&&stay;duo=null;sel=n;if(!reste){quitter();lean=false;S.see=null;marks=new Map}
    if(n.sp){if(!reste)for(const p of path(n))marks.set(p,'#ffd23f');
      info(`<h3>${pic(n,'ic')} ${n.name}</h3><i class="ici"></i>${fiche(n)}<div class="row"><button data-cmp="${n.id}">Trouver l'ancêtre commun avec…</button></div>${trail(n)}`);
      photos([n],1);if(reste){build();return fit([mire.r])}reveal([n]);redo();if(K==='fan'&&stay)keep(n,[n]);else if(K==='nest'){if(!stay)fit([n.up])}else if(!stay)go({z:Math.min(narrow()?.4:.5,Math.max(V.z,60/(step*R))),x:n.T.x*.93+(panel()&&!narrow()?170/Math.max(V.z,.5):0),y:n.T.y*.93+(narrow()?$('info').offsetHeight/2/Math.max(V.z,.4):0)});else draw()}
    else{const neuf=tip(n),down=[];(function w(k){for(const c of k.kids)c.un?w(c):down.push(c)})(n);
      info(`<h3>${n.name}</h3>${narrow()?'':'<i class="ici"></i>'}${body(n)}${narrow()?'<i class="ici"></i>':''}<p><strong>Contient</strong> ${n.nl} espèce${n.nl>1?'s':''} du jeu :</p><div class="chips">${down.map(chip).join('')}</div>${trail(n)}`);photos(exemples(n,8),narrow()?2:4);if(reste){build();return fit([mire.r])}reveal([n]);unfold(n);redo();K==='nest'?fit([n]):keep(n,stay&&!neuf?[n]:inside(n))}}
  const clear=()=>{quitter();lean=false;sel=duo=null;S.see=null;marks=new Map;$('info').hidden=true};
  let onName=false; // nom d'un groupe ouvert : montre sa fiche ; son nœud : le replie
  function hit(px,py){onName=false;for(const b of labels)if(px>=b.x&&px<=b.x+b.w&&py>=b.y-3&&py<=b.y+(b.h||22)+3){onName=true;return b.n}
    for(const n of ring)if(n.vis&&n.lab){const[x,y,w,h]=n.lab;if(px>=x&&px<=x+w&&py>=y&&py<=y+h)return n}
    let best=null,bd=17;for(const n of shown)if(!n.sp){const d=Math.hypot(X(n.x)-px,Y(n.y)-py)*(tip(n)?.7:1);if(d<bd)[best,bd]=[n,d]}if(best)return best;
    const wx=(px-W/2)/V.z+V.x,wy=(py-H/2)/V.z+V.y,r=Math.hypot(wx,wy)*V.z,s=Math.min(76,Math.max(15,gap()*.92));
    if(r<R*V.z-s*.6||r>R*V.z+s*.6+(gap()>=13?130:4))return;let best2=null,b2=1e9;
    for(const n of ring)if(n.vis){let d=Math.abs(Math.atan2(wy,wx)-n.a)%(2*Math.PI);d=Math.min(d,2*Math.PI-d)*r;if(d<b2)[best2,b2]=[n,d]}
    return b2<Math.max(14,s*.6)?best2:null}
  const P=new Map;let moved=0,pinch=0;
  const at=e=>{const b=stage.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]};
  stage.onpointerdown=e=>{if(K==='fan')stage.setPointerCapture(e.pointerId);P.set(e.pointerId,at(e));if(P.size===1)moved=0;pinch=0;cancelAnimationFrame(anim)};
  stage.onpointermove=e=>{const p=at(e),o=P.get(e.pointerId);
    if(!o){stage.style.cursor=K==='fan'&&hit(...p)?'pointer':'grab';return}
    P.set(e.pointerId,p);const q=[...P.values()];
    if(q.length===1){const dx=p[0]-o[0],dy=p[1]-o[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved>5){if(!stage.hasPointerCapture(e.pointerId))stage.setPointerCapture(e.pointerId);V.x-=dx/V.z;V.y-=dy/V.z;draw()}}
    else{moved=99;const d=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]),mx=(q[0][0]+q[1][0])/2,my=(q[0][1]+q[1][1])/2;
      if(pinch){V.x-=(mx-pinch.x)/V.z;V.y-=(my-pinch.y)/V.z;zoom(d/pinch.d,mx,my)}pinch={d,x:mx,y:my}}};
  stage.onpointerup=e=>{const p=at(e);P.delete(e.pointerId);pinch=0;if(moved<=5&&K==='fan'){const n=hit(...p),nm=onName;if(!n)return;
    if(!n.sp&&tip(n)&&narrow()){clear();unfold(n);spread();return keep(n,inside(n))} // petit écran : la fiche ne recouvre pas l'arbre
    if(n.sp||n===root||nm||tip(n))return pickNode(n,true);
    fold(n);if(sel&&has(n,sel)||S.see)clear();spread();keep(n,[n])}};
  stage.onpointerleave=e=>{if(!stage.hasPointerCapture(e.pointerId))P.delete(e.pointerId)};
  stage.onpointercancel=e=>{P.delete(e.pointerId);pinch=0};
  stage.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*.0028),...at(e))},{passive:false});
  stage.ondblclick=e=>{if(!e.target.closest('button')&&!(K==='fan'&&hit(...at(e))))zoom(2,...at(e),1)};
  stage.onkeydown=e=>{const k={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(k){V.x+=k[0]*90/V.z;V.y+=k[1]*90/V.z;draw()}else if(e.key==='+'||e.key==='=')zoom(1.4,W/2,H/2,1);else if(e.key==='-')zoom(.7,W/2,H/2,1);else if(e.key==='0')reset();else return;e.preventDefault()};
  function reset(){clear();redo();home()}
  $('zin').onclick=()=>zoom(1.6,W/2,H/2,1);$('zout').onclick=()=>zoom(.62,W/2,H/2,1);$('zall').onclick=reset;
  $('infoX').onclick=()=>{if(mire){$('info').hidden=true;build();return fit([mire.r])}clear();if(K==='nest')build();draw()};
  $('info').onclick=e=>{const g=e.target.closest('[data-go]'),c=e.target.closest('[data-cmp]');if(e.target.closest('.voirplus')){$('info').classList.remove('court');if(mire){build();fit([mire.r])}$('infoX').focus({preventScroll:true});return}if(g)pickNode(all[g.dataset.go]);
    if(c)route(all[c.dataset.cmp])};
  $('zduo').onclick=()=>route();
  $('spl').innerHTML=species.map(n=>`<option value="${n.name.replace(/"/g,'&quot;')}">`).join('');
  const mode=k=>{quitter();use(k);stage.classList.toggle('fan',k==='fan');$('zview').textContent=k==='nest'?'Éventail':'Rectangles';
    if(sel||S.see?.length)reveal([...(S.see||[]),...(sel?[sel]:[])]);redo(1);const v=S.see?.length?[...S.see,...(sel?[sel]:[])]:sel?(k==='fan'&&!sel.sp?inside(sel):[sel]):null;v?fit(k==='nest'&&v.length===1&&v[0].sp?[v[0].up]:v,1):home(1)};
  $('zview').onclick=()=>mode(K==='nest'?'fan':'nest');
  $('zopen').onclick=()=>{quitter();for(const n of all)if(!n.sp)opened.add(n);redo();home()};
  $('zshut').onclick=()=>{clear();start();redo();home()};
  /* recherche : espèces, groupes et caractères */
  const F=$('find'),L=$('hits');let res=[];
  F.oninput=()=>{const q=norm(F.value.trim());res=[];if(q)for(const n of all)if(n!==root){const nm=norm(n.name+' '+(n.latin||'')),s=(n.syn||[]).find(s=>norm(s.t).includes(q));
      if(nm.includes(q))res.push([norm(n.name)===q?-1:norm(n.name).startsWith(q)?0:1,n,n.sp?n.latin:'groupe']);else if(s)res.push([2,n,s.t])}
    res.sort((a,b)=>a[0]-b[0]);res=res.slice(0,8);L.hidden=!q;L.innerHTML=res.map(r=>`<li><button data-go="${r[1].id}"><strong>${r[1].em||''} ${r[1].name}</strong> <small>${r[2]}</small></button></li>`).join('')||'<li class="none">Aucun résultat</li>'};
  const take=n=>{L.hidden=true;F.value='';F.blur();pickNode(n)};
  L.onclick=e=>{const b=e.target.closest('button');if(b)take(all[b.dataset.go])};
  F.onkeydown=e=>{if(e.key==='Enter'&&res[0])take(res[0][1]);if(e.key==='Escape'){L.hidden=true;F.value=''}};
  const veille=new ResizeObserver(()=>{const b=stage.getBoundingClientRect();if(!b.width)return;const dp=devicePixelRatio||1;W=b.width;H=b.height;cv.width=W*dp;cv.height=H*dp;if(!els.size){if(!opened.size)start();build()}if(fresh){fresh=false;home(1)}paint()});veille.observe(stage);
  night.addEventListener('change',draw);const teinte=new MutationObserver(draw);teinte.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});document.fonts?.ready.then(()=>{if(els.size)build();draw()});start();
  return{lca,par:o=>species.find(s=>s.latin===o.latin),pick:pickNode,trio(q){ // montre une question : paire en vert, espèce éloignée en jaune
      fresh=false;duo=null;S.see=q.opts;sel=q.P;marks=new Map;for(const s of q.opts)for(const p of path(s))if(p.d>q.T.d)marks.set(p,q.good.includes(s)||has(p,q.good[0])?'#5fd68a':'#ffd23f');
      info(`<h3>${q.opts.map(ico).join(', ')}</h3><p>Groupe de la paire : <strong>${q.P.name}</strong><br>Groupe des trois : <strong>${q.T===root?'tout le vivant (ancêtre commun : LUCA)':q.T.name}</strong></p><button class="voirplus">Voir les caractères</button>${body(q.P)}`,1);requestAnimationFrame(()=>requestAnimationFrame(()=>{if(mort)return;reveal(q.opts,1);lean=true;K==='nest'&&narrow()?viser(q.T,q.opts):quitter();if(!mire)$('info').classList.remove('court');redo();fit([q.T,...q.opts])}))},
    show(n){fresh=false;requestAnimationFrame(()=>requestAnimationFrame(()=>mort||pickNode(n)))},
    /* carte fermée pour de bon : plus d'écouteurs, et la mémoire du canvas est rendue (utile sur iPhone) */
    fin(){mort=true;[raf,anim,slide].forEach(cancelAnimationFrame);veille.disconnect();teinte.disconnect();night.removeEventListener('change',draw);W=0;cv.width=cv.height=0;tout.remove()},hit,at:n=>[X(n.x),Y(n.y)],K:()=>K,opened,shown:()=>shown,view:()=>({...V,W,H,labels:labels.length})}}
