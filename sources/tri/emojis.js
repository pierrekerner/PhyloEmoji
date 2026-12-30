/* ══ EMOJIS DE SECOURS ══
   Quelques appareils ne savent pas dessiner les emojis récents. À l'ouverture, chaque emoji de la liste est dessiné en rouge puis en bleu :
   un vrai emoji garde ses couleurs, une case vide prend celle qu'on lui donne. Les emojis absents sont alors remplacés par ceux de
   phyloemoji-emojis.webp, chargé seulement dans ce cas. Liste, dans l'ordre de la planche (10 par rangée) : tri/planche/emojis.txt. */
const EMO='%%EMOJIS%%'.split(' ');
function emojisManquants(){try{
  const c=document.createElement('canvas');c.width=60;c.height=30;const x=c.getContext('2d',{willReadFrequently:true});x.font='20px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';x.textBaseline='middle';
  const vu=(e,k)=>{x.clearRect(0,0,60,30);x.fillStyle=k;x.fillText(e,2,15);return x.getImageData(0,0,60,30).data};
  const absent=e=>{const a=vu(e,'#f00'),b=vu(e,'#00f');let n=0,d=0;for(let i=0;i<a.length;i+=4)if(a[i+3]>99){n++;if(Math.abs(a[i]-b[i])>99&&Math.abs(a[i+2]-b[i+2])>99)d++}return n<9||d>n*.5};
  if(absent('🐸'))return[];                                  // test impossible sur cet appareil : on ne touche à rien
  const l=x.measureText('🐸').width;return EMO.filter(e=>absent(e)||e.length>3&&x.measureText(e).width>l*1.4)}catch(e){return[]}}
/* Exécutée dans chaque page concernée. L = liste, M = emojis absents, u = adresse de la planche */
function secours(L,M,u){
  const re=new RegExp(M.join('|'),'gu'),im=new Image;im.src=u;im.onload=()=>{document.documentElement.classList.add('emo');dispatchEvent(new Event('resize'))};
  const st=document.createElement('style');st.textContent=`.emo e-mo{display:inline-block;width:1.2em;height:1.2em;line-height:1.2em;vertical-align:-.24em;overflow:hidden;white-space:nowrap;text-indent:2em;pointer-events:none;background:url("${u}") 0 0/12em auto no-repeat}`;document.head.append(st);
  const NON=/^(SCRIPT|STYLE|OPTION|TEXTAREA|TITLE|E-MO)$/;
  const texte=t=>{const p=t.parentNode;
    if(p?.nodeName==='text'&&M.includes(t.data)){                // dessin SVG de l'accueil : une case de la planche à la place du texte
      const i=L.indexOf(t.data),s=1.17*(p.getAttribute('font-size')||16),x=p.getAttribute('x')-s/2,y=p.getAttribute('y')-s*.84,g=document.createElementNS(p.namespaceURI,'g');
      g.setAttribute('class',p.getAttribute('class')||'');g.innerHTML=`<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="${i%10*96} ${Math.floor(i/10)*96} 96 96"><image href="${u}" width="960" height="480"/></svg>`;return p.replaceWith(g)}
    if(!p||NON.test(p.nodeName)||p.namespaceURI!=='http://www.w3.org/1999/xhtml'||t.data.search(re)<0)return;
    const f=document.createDocumentFragment();let k=0;for(const m of t.data.matchAll(re)){const e=document.createElement('e-mo'),i=L.indexOf(m[0]);if(m.index>k)f.append(t.data.slice(k,m.index));
      e.textContent=m[0];e.style.backgroundPosition=`${-1.2*(i%10)}em ${-1.2*Math.floor(i/10)}em`;f.append(e);k=m.index+m[0].length}
    if(k<t.data.length)f.append(t.data.slice(k));
    if(f.childNodes.length>1){const w=document.createElement('e-ms');w.append(f);t.replaceWith(w)}else t.replaceWith(f)};
  const lire=n=>{if(n.nodeType===3)return texte(n);if(n.nodeType!==1||NON.test(n.nodeName))return;const w=document.createTreeWalker(n,4),l=[];while(w.nextNode())l.push(w.currentNode);l.forEach(texte)};
  new MutationObserver(l=>{for(const m of l)if(m.type==='characterData')texte(m.target);else m.addedNodes.forEach(lire)}).observe(document,{childList:true,characterData:true,subtree:true});lire(document.documentElement);
  /* arbre en éventail : dessiné sur un canvas */
  const P=CanvasRenderingContext2D.prototype,f0=P.fillText;P.fillText=function(t,x,y,...r){const i=M.includes(t)?L.indexOf(t):-1;if(i<0)return f0.call(this,t,x,y,...r);
    const s=1.17*parseFloat(this.font.match(/([\d.]+)px/)[1]);if(im.naturalWidth){this.imageSmoothingQuality='high';this.drawImage(im,i%10*96,Math.floor(i/10)*96,96,96,x-s/2,y-s/2,s,s)}else{this.beginPath();this.arc(x,y,s*.42,0,7);this.fill()}}}
const EMU='phyloemoji-emojis.webp%%EMV%%',MANQUE=/[?&]emojis=secours/.test(location.search)?EMO:emojisManquants(),SECOURS=MANQUE.length?`(${secours})(${JSON.stringify(EMO)},${JSON.stringify(MANQUE)},${JSON.stringify(EMU)});`:'';
if(MANQUE.length)secours(EMO,MANQUE,EMU);
