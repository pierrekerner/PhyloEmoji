/* ══ TUTORIEL ANIMÉ ══ joue le vrai jeu : chaque étape montre un élément (at), l'explique (say), puis agit (go) */
(()=>{
const css=`#tR{position:fixed;z-index:100001;border-radius:14px;box-shadow:0 0 0 4px #ffd23f,0 0 0 200vmax rgba(18,10,40,.58);pointer-events:none;transition:left .5s,top .5s,width .5s,height .5s}
#tV{position:fixed;inset:0;z-index:100000;cursor:default}
#tC{position:fixed;z-index:100003;left:0;top:0;width:44px;height:44px;pointer-events:none;transition:transform .75s cubic-bezier(.4,0,.2,1);filter:drop-shadow(0 3px 5px #0008)}
#tC.tap svg{animation:tap .35s}@keyframes tap{50%{transform:scale(.72)}}
#tO{position:fixed;z-index:100002;width:20px;height:20px;margin:-10px;border-radius:50%;border:4px solid #ffd23f;pointer-events:none;opacity:0}#tO.tap{animation:onde .55s ease-out}@keyframes onde{0%{opacity:1;transform:scale(.4)}100%{opacity:0;transform:scale(4)}}
#tB{position:fixed;z-index:100004;left:50%;transform:translateX(-50%);bottom:12px;width:min(620px,calc(100% - 20px));background:#fff;color:#211642;border-radius:18px;padding:14px 16px 12px;box-shadow:0 10px 40px #0007;font:16px/1.45 Nunito,"Segoe UI",sans-serif;text-align:left}
#tB.up{bottom:auto;top:12px}#tB p{margin:0 0 10px;font-size:17px;min-height:2.9em}#tB div{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#tB button{font:700 15px Nunito,sans-serif;min-height:44px;padding:6px 14px;border-radius:12px;border:2px solid #d8d0ee;background:#fff;color:#211642;cursor:pointer;width:auto;margin:0}#tB button.go{background:#ffd23f;border-color:#ffd23f}#tB button:disabled{opacity:.4}#tB button:focus-visible{outline:3px solid #6a4bc9;outline-offset:2px}
#tB small{margin-left:auto;color:#5d5380;font-size:14px}#tP{height:4px;border-radius:4px;background:#e6e0f6;margin:0 0 10px;overflow:hidden}#tP i{display:block;height:100%;width:0;background:#6a4bc9}
@media(max-width:480px){#tB button{padding:6px 10px}#tB p{font-size:16px}}
@media(prefers-reduced-motion:reduce){#tR,#tC{transition:none}#tC.tap svg,#tO.tap{animation:none}}`;
const T=TOUR,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,el=(h)=>{const d=document.createElement('div');d.innerHTML=h;return d.firstElementChild};
let i=-1,run=TOUR_RUN&&!calm,busy=false,tgt=null,left=0,span=1,last=0,over=false;
document.head.append(el(`<style>${css}</style>`));
const kids=[...document.body.children].filter(x=>!/^(SCRIPT|STYLE)$/.test(x.tagName));
const V=el('<div id="tV"></div>'),Rg=el('<div id="tR" hidden></div>'),O=el('<div id="tO"></div>'),
 C=el('<div id="tC" aria-hidden="true"><svg viewBox="0 0 44 44" width="44" height="44"><path d="M8 4l27 16-12 3-6 12z" fill="#fff" stroke="#211642" stroke-width="3" stroke-linejoin="round"/></svg></div>'),
 B=el('<div id="tB" role="dialog" aria-label="Tutoriel"><p id="tS" aria-live="polite"></p><span id="tP" style="display:block"><i></i></span><div><button id="tA">Précédent</button><button id="tH"></button><button id="tN" class="go">Suivant</button><small id="tK"></small></div></div>');
document.body.append(V,Rg,O,C,B);kids.forEach(k=>k.inert=true);document.body.style.paddingBottom='260px';
const q=s=>B.querySelector(s),say=m=>parent.postMessage(m,'*'),W=ms=>new Promise(r=>setTimeout(r,ms));
const find=a=>{const e=typeof a=='function'?a():a?document.querySelector(a):null;return e&&e.getClientRects().length?e:null};
const box=e=>{const r=e.getBoundingClientRect(),v=innerHeight,p=6;return{x:Math.max(4,r.left-p),y:Math.max(4,r.top-p),w:Math.min(innerWidth-8,r.width+2*p),h:Math.min(v-8,r.height+2*p),cx:r.left+Math.min(r.width/2,r.width-8),cy:Math.min(Math.max(r.top+r.height/2,20),v-20)}};
function seat(){const e=tgt;if(!e){Rg.hidden=true;return}const b=box(e);Rg.hidden=false;Object.assign(Rg.style,{left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px'});
  const H=B.offsetHeight+24;if(b.h>innerHeight-H-12)return B.classList.remove('up');const low=b.y+b.h>innerHeight-H,high=b.y<H;B.classList.toggle('up',low&&(!high||b.cy>innerHeight/2))}
function aim(e){const b=box(e);C.style.transform=`translate(${b.cx-6}px,${b.cy-3}px)`;return b}
async function look(a){tgt=find(a);if(!tgt)return;const r=tgt.getBoundingClientRect(),H=B.offsetHeight+30;
  if(r.top<10||r.bottom>innerHeight-H)scrollTo({top:scrollY+r.top-Math.max(16,(innerHeight-H-r.height)/2),behavior:'instant'});await W(40);seat();const b=box(tgt);C.style.transform=`translate(${Math.min(b.x+b.w-22,innerWidth-34)}px,${Math.min(b.y+b.h-16,innerHeight-40)}px)`}
async function press(e){const b=aim(e);await W(calm?0:780);C.classList.remove('tap');O.classList.remove('tap');O.style.left=b.cx+'px';O.style.top=b.cy+'px';void O.offsetWidth;C.classList.add('tap');O.classList.add('tap');await W(calm?0:260)}
const hit=e=>{if(e.tagName=='SELECT'||!e.click)e.dispatchEvent(new MouseEvent('click',{bubbles:true}));else e.click()};
async function act(s,fast){if(s.seed)graine(s.seed);if(!s.go)return;const L=typeof s.go=='function'?s.go():[].concat(s.go);for(const a of L){const e=typeof a=='string'?find(a):typeof a=='function'?find(a):a;if(!e){console.warn('tuto : cible absente',s.say);continue}
  if(!fast){const r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight-B.offsetHeight-20&&!B.classList.contains('up'))await look(()=>e);await press(e)}hit(e);if(!fast){await W(180);if(tgt&&!tgt.isConnected)tgt=find(s.at);seat()}else await W(0)}if(!fast)await W(250)}
function end(){over=true;run=false;tgt=null;seat();C.style.opacity=0;q('#tS').textContent=T.at(-1).say;q('#tK').textContent='';q('#tP i').style.width='100%';q('#tA').textContent='Revoir';q('#tH').textContent='Accueil';const n=q('#tN');n.textContent='Jouer';n.disabled=false;q('#tA').disabled=false;n.focus()}
async function step(k){busy=true;i=k;if(k>=T.length-1)return end();const s=T[k];q('#tS').textContent=s.say;q('#tK').textContent=`${k+1} / ${T.length-1}`;q('#tA').disabled=!k;await look(s.at);left=span=1300+s.say.length*52;busy=false;ui()}
async function fwd(){if(busy||over)return;busy=true;ui();await act(T[i]);await step(i+1)}
const ui=()=>{if(over)return;q('#tH').textContent=run?'Pause':'Lecture';q('#tN').disabled=busy};
q('#tN').onclick=()=>over?say('jouer'):fwd();q('#tH').onclick=()=>{if(over)return say('accueil');run=!run;ui()};q('#tA').onclick=()=>say({tuto:over?0:Math.max(0,i-1),run:over?true:run});
addEventListener('keydown',e=>{if(e.key=='Escape')say('accueil')});addEventListener('resize',seat);
setInterval(()=>{const n=performance.now(),d=Math.min(400,n-last);last=n;if(over)return;if(tgt)seat();if(!run||busy||document.hidden)return;left-=d;q('#tP i').style.width=100*(1-left/span)+'%';if(left<=0)fwd()},120);
(async()=>{await (document.fonts?.ready);for(let k=0;k<TOUR_AT;k++)await act(T[k],true);await W(60);await step(TOUR_AT)})();
window.__tour={fwd,get i(){return i},get busy(){return busy},get over(){return over},ok:()=>!!tgt};
})();
