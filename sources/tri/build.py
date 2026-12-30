import re,json,subprocess,glob
S=json.load(open('seeds.json'))
def rep(h,a,b,n=1):
    assert h.count(a)>=1,a[:80]
    return h.replace(a,b,n)
def outil(cmd,x):
    r=subprocess.run(cmd,input=x,capture_output=True,text=True)
    assert r.returncode==0,r.stderr[:900]
    return r.stdout.strip()
def js(x): return outil(['terser','--compress','passes=2','--mangle','--ecma','2020','--format','ascii_only=false'],x)
def css(x): return outil(['esbuild','--loader=css','--minify','--charset=utf8'],x)
def page(h):  # allège une page complète : styles, scripts, blancs entre balises
    h=re.sub(r'<!--.*?-->','',h,flags=re.S)
    k=[]
    def g(m):
        t=css(m[2]) if m[1]=='style' else js(m[2]);k.append(f'<{m[1]}>{t}</{m[1]}>');return f'%%BLOC{len(k)-1}%%'
    h=re.sub(r'<(style|script)>(.*?)</\1>',g,h,flags=re.S)
    h=re.sub(r'\s*\n\s*',' ',h);h=re.sub(r'(?<=>) (?=<(?!b|i|a|s|em|button))','',h)
    return re.sub(r'%%BLOC(\d+)%%',lambda m:k[int(m[1])],h).strip()
FONT=re.search(r'<style>/\* Nunito.*?</style>',open('../index.html').read(),re.S).group(0)
D=open('../index.html').read()
import hashlib
PL=json.load(open('planche/planche.json'));IMG='phyloemoji-silhouettes.webp'
CARTE=open('../carte.js').read().replace('%%PLANCHE%%',IMG+'?v='+hashlib.md5(open('planche/'+IMG,'rb').read()).hexdigest()[:8]).replace('%%PLW%%',str(PL['W'])).replace('%%PLH%%',str(PL['H']))
a=D.index('#stage{position');CSSC=D[a:D.index('</style>',a)]
CSSC=CSSC.replace('#explore{height:calc(100dvh - 150px)}','')
# 1. jeu d'origine
def carte(c,e,n,t,f): return f'<button class="mode-card {c}-card" onclick="{f}"><div class="mode-emoji">{e}</div><div class="mode-name">{n}</div><div class="mode-description">{t}</div></button>'
P,A,T,X='plants','animals','all','explore'
sec=D[D.index('<section id="explore" hidden>')+29:];sec=sec[:sec.index('</section>')].replace("Carte de l'arbre du cours","Carte de l'arbre du vivant").replace('Espèce, groupe ou caractère','Espèce ou groupe').replace('une espèce, un groupe ou un caractère','une espèce ou un groupe')
arbre=open('arbre.txt').read().strip();nb=arbre.count('*');simple=sum(1 for l in arbre.split('\n') if l.lstrip()[0]=='*' and 'x' not in l.split('|')[3])
assert '`' not in arbre and '${' not in arbre and '\\' not in arbre
o=open('jeu.html').read()
for k,v in {'%%PLAN%%':sec,
 '%%MODES%%':carte(P,'🌿','Plantes','Plantes à fleurs, conifères, fougères, mousses…',"selectGameMode('plants')")+carte(A,'🦁','Animaux','Mammifères, oiseaux, reptiles, insectes…',"selectGameMode('animals')")+carte(T,'🌍','Tout le vivant','Plantes, animaux, champignons, bactéries…',"selectGameMode('all')")+carte(X,'🔬',"Explorer l'arbre","L'arbre complet, à parcourir librement","openTreeExplorer()"),
 '%%NIVEAUX%%':carte(P,'🌱','Facile',"Des organismes éloignés : la bonne paire se reconnaît souvent au grand groupe","selectDifficulty('easy')")+carte(A,'🎯','Moyen',"Des organismes plus proches : il faut connaître l'arbre","selectDifficulty('medium')")+carte(T,'🔬','Expert',f'{nb} espèces, avec les silhouettes PhyloPic : bactéries, vers, champignons…',"selectDifficulty('hard')"),
 '%%FORMULES%%':carte(P,'⚡','Rapide','10 questions au niveau choisi',"choisirFormule('rapide')")+carte(A,'📈','Progression',"25 questions. Trois bonnes réponses d'affilée font monter d'un niveau, deux erreurs font redescendre","choisirFormule('progression')")+carte(T,'❤️','Survie',"Trois vies, une de moins à chaque erreur. Jusqu'où iras-tu ?","choisirFormule('survie')"),
 '%%IMAGES%%':'@keyframes wire{0%,45%{opacity:0}}#explore[hidden]{display:none}','%%CSSCARTE%%':re.sub(r'@keyframes \w+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}','',CSSC)}.items(): o=rep(o,k,v)
def fichier(c): return (c[6:]+[''])[0] or re.sub(r'var_|subsp_','',re.sub(r"[.']",'',c[1].lower().replace(' ','_')))
E=[l.strip().split('|') for l in arbre.split('\n') if l.strip()[0]=='*'];E=[c for c in E if not c[2]]
src=open('jeu.js').read().replace('%%CARTE%%\n','').replace('%%PLACES%%',' '.join(','.join(map(str,PL['pos'][fichier(c)])) for c in E))
CR={l.split('\t')[0]:l.rstrip('\n').split('\t')[1:] for l in open('planche/credits.tsv')}
src=rep(src,'%%CREDITS%%','\n'.join('|'.join(['' if CR[fichier(c)][0]==c[1] else CR[fichier(c)][0]]+CR[fichier(c)][1:]) for c in E));o=rep(o,'%%NBSIL%%',str(len(E)))
o=page(o.replace('%%JS%%',src));o=rep(o,'<script>','<script>%%CARTE%%</script><script>');o=rep(o,'"%%ARBRE%%"','`'+arbre+'`')
# 2. DEOV
d=rep(D,FONT,'%%FONT%%');i=d.index('/*CARTE*/');j=d.index('/*FIN CARTE*/')
d=d[:i]+d[j+13:]
d=rep(d,'</head>','<style>header h1{display:none}header{justify-content:center;padding-block:8px}main{padding-top:4px}#explore{height:calc(100dvh - 76px)!important}</style></head>')
d=rep(d,'if(!Q||done||!S.t','if(window.PAUSE||!Q||done||!S.t');d=rep(d,'window.PE={','window.PE={get Q(){return Q},')
d=page(d);k=d.rindex('<script>');d=d[:k]+'<script>%%CARTE%%</script>'+d[k:]
# 3. atelier
a=open('../at/exos.html').read();a=rep(a,FONT,'%%FONT%%')
a=re.sub(r'<header>.*?</header>','',a,count=1,flags=re.S);a=rep(a,"$('#logo').onclick=home;",'')
a=page(rep(a,"b.setAttribute('aria-pressed',i==sel);b.onclick=()=>{if(sel<0)","b.dataset.c=canon(t);b.setAttribute('aria-pressed',i==sel);b.onclick=()=>{if(sel<0)"))
J=lambda x:json.dumps(x,ensure_ascii=False).replace('</','<\\/').replace('<!--','\\u003c!--').replace('\u2028','\\u2028')
t=open('tours.js').read()
for k,v in zip(('SEED_O','SEED_D','SEED_A','SEED_E'),(S['origine'],S['deov'],S['atelier'],S['enquete'])): t=t.replace(k,str(v))
G={'g-origine':o,'g-deov':d,'g-atelier':a,'g-carte':js(CARTE),'g-tuto':{'tours':js(t),'code':open('tour.js').read()}}
G['g-tuto']['code']=js(G['g-tuto']['code'])
blocks='\n'.join(f'<script type="application/json" id="{k}">{J(v)}</script>' for k,v in G.items())
src=re.search(r'function beast.*?\n  return.*?\n?.*?</svg>`\}',open('../at/app.js').read(),re.S).group(0)
b=src+";console.log([[1,0,0,0,0,0,0,0],[0,0,1,0,1,0,1,1],[1,0,1,1,0,0,1,0]].map((b,i)=>beast(b,i==0,[210,30,30][i]).replace('<svg ',`<svg x=\"${12+98*i}\" y=\"14\" width=\"100\" height=\"112\" `)).join(''))"
beasts=subprocess.run(['node','-e',b],capture_output=True,text=True,check=True).stdout.strip()
h=page(open('hub.html').read().replace('%%NB%%',str(nb)).replace('%%NBE%%',str(simple)).replace('%%NBD%%',str(len(re.findall(r'(?m)^ *\*',D[D.index('DATA=`'):D.index('`',D.index('DATA=`')+6)])))))
h=h.replace('%%FONT%%',FONT.replace('<style>','<style id="police">'),1).replace('%%BEASTS%%',beasts).replace('%%GAMES%%',blocks)
open('phyloemoji.html','w').write(h)
import gzip
print('total',len(h.encode()),'gzip',len(gzip.compress(h.encode())),{k:len(J(v).encode()) for k,v in G.items()},'police',len(FONT),nb,simple)
