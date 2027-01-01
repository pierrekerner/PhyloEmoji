import json,re,sys,hashlib,subprocess
sys.path.insert(0,'../crit')
W=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/';C=W+'crit/'
L=lambda p:[l.split('|') for l in open(C+p).read().strip().split('\n')]
A=json.load(open(W+'tri/planche/planche.json'));POS=A['pos']
def fich(c): return (c[6:]+[''])[0] or re.sub(r'var_|subsp_','',re.sub(r"[.']",'',c[1].lower().replace(' ','_')))
# arbre d'origine
st=[]
for l in open(W+'tri/arbre.txt').read().rstrip().split('\n'):
    d=len(l)-len(l.lstrip());c=l.strip().split('|')
    if c[0][0]=='*': n={'sp':1,'n':c[0][1:],'la':c[1],**({'e':c[2]} if c[2] else {'s':POS[fich(c)]})}
    else: n={'n':'','u':c[0][1:],'k':[]} if c[0][0]=='~' else {'n':c[0],'k':[]}
    if d: st[d-1]['k'].append(n)
    if 'k' in n: st[d:]=[n]
O=st[0]
# arbre DEOV
h=open(W+'index.html').read();i=h.index('SIL=`')+5;SIL={l.split(';')[0].strip():l.split(';')[1] for l in h[i:h.index('`',i)].strip().split('\n')}
man=[]
def cv(x):
    if isinstance(x,list):
        r={'sp':1,'n':x[0],'la':x[2]}
        if x[1]: r['e']=x[1]
        elif x[0] in SIL: r['s']=(lambda z:[int(q) for q in z.split(',')] if re.fullmatch(r'\d+(,\d+){3}',z) else z)(SIL[x[0]])
        else: man.append(x[0])
        return r
    return {'n':x['n'],'k':[cv(y) for y in x['k']]}
T=cv(json.load(open(W+'at/tree.json')));print('silhouettes DEOV manquantes',man)
# noms des nœuds sans nom du cours, retrouvés par la liste de leurs espèces
_st=[];_no=[]
_j=h.index("DATA=`")+6
for l in h[_j:h.index('`',_j)].rstrip().split('\n'):
    if not l.strip():continue
    d=len(l)-len(l.lstrip());c=l.strip().split('|')
    if c[0][0]=='*':
        for x in _st[:d]:x[1].add(c[0][1:].lstrip('!'))
    else:
        x=(c[0],set());_st[d:]=[x];_no.append(x)
_U={frozenset(s):n[1:] for n,s in _no if n[0]=='?'}
def _sp(x):
    if 'sp' in x:return {x['n']}
    s=set().union(*map(_sp,x['k']))
    if not x['n']:x['u']=_U[frozenset(s)]
    return s
_sp(T)
# fiches
exec(re.search(r'^short=.*$',open(C+'build2.py').read(),re.M)[0])
nb=dict(uEG='Egan et al. (2016)',uFC='Flora of China, Phaseoleae',uSI='Smithsonian, fougères',J='Judd et Olmstead (2004)',W='Willner et al. (2014)',P='Pryer et al. (2004)',P1='Pryer et al. (2001)',C='Cole et Hilger (2020)',AP='Stevens, APweb',S='Struwe (2016)',D='Hermsen (2020)',T='Oxford Academic',KE='McNeal, Kennesaw',R='Renzaglia et al. (2018)',SO='document « Angiosperms »',U='UC Davis',B='UC Berkeley, IB168',PZ='PMC7285767',FZ='SEINet',V='KeyBase, Victoria',PO='PMC3721031',DL='Watson et Dallwitz',TB='Tela Botanica (2023)');nb.update({k:v for k,v in short.items() if k[0] in'wxyz'})
G={}
j=h.index("DATA=`")+6
for l in h[j:h.index('`',j)].split('\n'):
    l=l.strip()
    if l and l[0] not in '*?':
        a=(l.split('|')+['']*3)[:4];q=[x for x in a[2].split(';') if x and x[0]!='~']
        if q:G[a[0]]=(q,a[3])
D={r[0]:r for r in L('deov.txt')}
B={}
for r in L('bota.txt'):B[r[0]]=('Botanique',r,nb)
rest=[r[0] for r in L('reste.txt')];ix=rest.index
def jeu(n):
    k=ix(n)
    return 'Mammifères' if ix('Mammifères')<=k<ix('Diaphorétiques') else 'Microbes et champignons' if k<ix('Métazoaires') or k>=ix('Diaphorétiques') else 'Invertébrés' if k<ix('Vertébrés') else 'Vertébrés'
RR={r[0]:r for p in('r1.txt','r2.txt') for r in L(p)}
cap=lambda s:s[0].upper()+s[1:]
F=[]
def add(a,n,jj,c,t,p,m,s,x=None):
    c=re.sub(r' ?\(poly\)','',c)
    for u,v in ((" des mâles d'ornithorynque",' du mâle'),(' (cyprès, genévriers)',''),(' (paléognathe)',''),('Dans le jeu (aloès) : feuilles','Feuilles'),('Pour les lauracées du jeu : feuilles','Feuilles'),('dans le jeu (laitue), capitule','capitule')): c=c.replace(u,v)
    F.append({'id':a+':'+n,'a':a,'n':n,'j':jj,'c':c,'t':t,'p':p,'m':m,'s':s,**({'x':x} if x else {})})
def poly(n,tout=0): q=G[n][0];return cap(' ; '.join(q if tout else q[:2]))
gen=[]
def f(x):
    if 'k' in x:
        if x['n']:gen.append(x['n'])
        for y in x['k']:f(y)
# ordre : du plus large au plus précis
def larg(t):
    q=[t];r=[]
    while q:
        x=q.pop(0)
        if 'k' in x:
            if x['n']:r.append(x['n'])
            q+=x['k']
    return r
for n in larg(O):
    if n=='Equus (chevaux)':continue
    if n=='Oiseaux':
        add('o',n,jeu(n),"Bec corné sans dents.",'S',"Les tortues ont aussi un bec sans dents : convergence. Les plumes ne suffisent pas : le vélociraptor en portait, mais il avait des dents.","Quand les poules auront des dents… : leur ancêtre commun les avait déjà perdues.",'Meredith et al. (2014)');continue
    if n in B: jj,r,S=B[n]
    elif n in RR: jj,r,S=jeu(n),RR[n],short
    elif n in D:
        w,k,y,m=D[n][1:];add('o',n,jeu(n),poly(n),'S',cap(w)+' : '+y[0].lower()+y[1:],m,'poly DEOV');continue
    else: continue
    if r[6]!='O':continue
    add('o',n,jj,'' if r[2]=='N' else r[1],r[2],r[4]if r[2]!='N' or r[1]=='@' else r[4],r[3+1] if 0 else r[4],'') if 0 else add('o',n,jj,'' if r[2]=='N' else r[1],r[2],r[3],r[4],' ; '.join(S[z] for z in r[5].split(',')))
KW={'A':"Les trois en ont hérité, ou il vient de plus loin : il ne départage pas ce groupe."}
for n in larg(T):
    if n in G and n in D:
        w,k,y,m=D[n][1:];add('d',n,'DEOV (cours)',poly(n,1),'S',G[n][1] or cap(w)+' : '+y[0].lower()+y[1:],m,'poly DEOV',[cap(w),y])
for z in F:      # relecture du 28/12 : exception au critère du poly
    if z['n']=='Sauropsidés':z['p']+=" L'acide ornithurique a ses exceptions : le pigeon fabrique surtout de l'acide hippurique.";z['s']+=' ; Bridges et al. (1970)'
    if z['id']=='o:Ascomycètes':z['p']+=" Un lichen est une association : son nom scientifique désigne le champignon, ici un ascomycète. C'est le cas de la plupart des lichens, mais quelques-uns ont pour champignon un basidiomycète.";z['s']+=' ; Kukwa et al. (2020)'
    if z['id']=='o:Archées':z['s']+=' ; modèle à deux domaines : Williams et al. (2020)'
jeux=['Botanique','Microbes et champignons','Invertébrés','Vertébrés','Mammifères','DEOV (cours)']
from collections import Counter;print(Counter(z['j'] for z in F),len(F),Counter(z['t'] for z in F))
IMG='phyloemoji-silhouettes.webp'
nb2=lambda s:re.sub(r'(?<=[\w)»\]°%.]) (?=[:;?!»])|(?<=«) ','\u00a0',s)
def nbs(o):return nb2(o) if isinstance(o,str) else [nbs(v) for v in o] if isinstance(o,list) else {k:(v if k in('id','a','n','j','la','s') and k!='c' else nbs(v)) for k,v in o.items()} if isinstance(o,dict) else o
GL=[l.split('|') for l in open('gloss.txt').read().strip().split('\n')]
assert all(len(g)==4 for g in GL),[g for g in GL if len(g)!=4]
gl=[];gi={};use=set()
def expl(c):
    o=[]
    for r,ti,de,w in GL:
        if re.search(r,c) or re.search(r,c[0].lower()+c[1:]) or re.search(r,c[0].upper()+c[1:]):
            use.add(r)
            if (ti,de) not in gi: gi[ti,de]=len(gl);gl.append([ti,nb2(de),w])
            if all(gl[i][0]!=ti for i in o):o.append(gi[ti,de])
    return o
# une seule nouveauté par réponse : le premier caractère, sauf quand un autre est plus propre au groupe (-1 : tous, indissociables)
UN={'Spirochètes': 1, 'Amœbozoaires': 1, 'Porifères': 1, 'Ciliés': 1, 'Scyphozoaires': 1, 'Hydrozoaires': 1, 'Échinodermes': 1, 'Nématodes': 1, 'Échinozoaires': 1, 'Holothuroïdes': 1, 'Magnoliidées': -1, 'Décapodes': 1, 'Zingibérales': 2, 'Reptantia': 2, 'Broméliacées': 1, 'Cypriniformes': 1, 'Gymnophiones': 3, 'Caryophyllacées': 1, 'Cucurbitales': 2, 'Moracées': 2, 'Cichorioïdées': 1, 'Diptères': -1, 'Siphonaptères': 1, 'Saurischiens': 1, 'Vombatiformes': 1, 'Pilosiens': 1, 'Sauropodomorphes': 1, 'Théropodes': -1, 'Paléognathes': 1, 'Cétancodontes': 2, 'Cétacés': 3, 'Ponginés': 1, 'Apodiformes': 1, 'Strigiformes': 2, 'Coraciiformes': 1, 'Aranéides': 1, 'Cœlacanthes': 1}
_n0={z['n'] for z in F};assert not set(UN)-_n0,set(UN)-_n0
for z in F:
    q=z['c'].split(' ; ')
    if len(q)>1 and z['a']=='o':   # cours DEOV : toutes les synapomorphies du poly sont à connaître
        k=UN.get(z['n'],0);z['u']=cap(', '.join(q) if k<0 else q[k])
EX={}
for z in F:
    for c in [z['c']]+([z['u']] if 'u' in z else [])+([z['x'][0]] if 'x' in z else []):
        if c:
            e=expl(c);EX[nb2(c)]=e
            if not e:print('SANS EXPLICATION',z['id'],c)
            for sg in re.split(r' ; |\. (?=\w)| : ',c):
                if z['a']=='o' and not expl(sg):print('  ~',z['n'],'|',sg)
print('glossaire',len(gl),'non utilisés',[r[0] for r in GL if r[0] not in use])
_G=json.load(open('../etym/etym.json'))['g'];_n={z['n'] for z in F};LN={}
for l in open('noms_liens.txt').read().split('\n'):
    if l.startswith('* '):
        for x in l[2:].split(','):LN[x.strip()]=1
    elif '|' in l and l[0]!='#':LN[l.split('|')[0]]=nb2(l.split('|')[1])
_b=[k for k in LN if k.split(':')[-1] not in _n or k.split(':')[-1] not in _G];assert not _b,_b
for z in F:
    v=LN.get(z['id'],LN.get(z['n']))
    if v:z['l']=v
# un mémo doit porter sur le caractère montré ; sinon, on dit ce qu'il aide à retenir (b : n = le nom, m = les membres)
MU=dict(l.rstrip('\n').split('|') for l in open('memos.txt') if l.strip() and l[0]!='#')
MN='Cyanobactéries,Anthozoaires,Tardigrades,Cyclostomes,Protéales,Dipneustes,Lépidosaures,Chénopodioïdées,Australidelphes,Périssodactyles,Ferae,Myomorphes,Néognathes,Afrosoricides,Galloansérés,Hylobatidés,Galliformes,Mirandornithes,Arctoïdes,Vulpes (renards),Proboscidiens'.split(',')
MM='Algues brunes,Pézizales,Pézizomycotina,Mésangiospermes,Polynéoptères,Pancrustacés,Laurales,Asparagales,Astacidés,Batraciens,Pooidées,Sapindales,Sapindacées,Antliophores,Pénongulés,Paléognathes,Cannabacées,Brassica (choux),Panorpides,Bénincasées,Blattes et termites,Euarchontoglires,Cucumis,Cucujiformes,Colubroïdes,Anguimorphes,Néoaves,Murinés,Homininés,Columbiformes,Delphinides,Herpestidés,Monodontidés,Cervinés,Capréolinés,Bubalines,Accipitriformes,Passérides,Mustela (belettes),Muscicapidés'.split(',')
_o={z['n']:z for z in F if z['a']=='o'};_b=[k for k in [*MU,*MN,*MM] if k not in _o or not _o[k]['c']];assert not _b,_b
assert not [k for k in MU if 'u' not in _o[k]];assert not set(MU)&set(MN+MM)
for k,v in MU.items():
    z=_o[k]
    if z.get('l')!=1:z['k']=z['m']
    z['m']=v
for k in MN:_o[k]['b']='n'
for k in MM:_o[k]['b']='m'
print('mémo et nom :',sum(z.get('l')==1 for z in F),'mémos qui sont le nom,',sum(type(z.get('l'))==str for z in F),'phrases')
for z in F:
    for k in('c','p','m','u','k'):
        if k in z:z[k]=nb2(z[k])
    if 'x' in z:z['x']=[nb2(q) for q in z['x']]
js=lambda o:json.dumps(o,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
p=open('page.html').read()
# carte de l'arbre : la même que dans les autres jeux
_c=h.index('#stage{position');CSSC=h[_c:h.index('</style>',_c)].replace('#explore{height:calc(100dvh - 150px)}','')
KF=''.join(re.findall(r'@keyframes \w+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}',CSSC));CSSC=re.sub(r'@keyframes \w+\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}','',CSSC)
_g=open(W+'tri/jeu.html').read();_g=_g[_g.index('#explore{--card'):];_g=_g[:_g.index('%%CSSCARTE%%}')]
sec=h[h.index('<section id="explore" hidden>')+29:];sec=sec[:sec.index('</section>')].replace("Carte de l'arbre du cours","Carte de l'arbre du vivant").replace('Espèce, groupe ou caractère','Espèce ou groupe').replace('une espèce, un groupe ou un caractère','une espèce ou un groupe')
IMV=IMG+'?v='+hashlib.md5(open(W+'tri/planche/'+IMG,'rb').read()).hexdigest()[:8]
p=p.replace('%%CSSCARTE%%',_g+CSSC+'}'+KF).replace('%%PLAN%%',sec).replace('%%CARTE%%',open(W+'carte.js').read().replace('%%PLANCHE%%',IMV).replace('%%PLW%%',str(A['W'])).replace('%%PLH%%',str(A['H'])))
_gw=json.load(open(W+'controle/groupes_final.json'))
for f in F:f['w']=_gw[f['n']]
for k,v in {'%%FONT%%':open(W+'at/font.html').read(),'%%FSRS%%':'/* ts-fsrs 5.4.2, licence MIT, open-spaced-repetition */'+re.sub(r'/\*! Bundled.*','',open(W+'ent/fsrs.js').read(),flags=re.S),'%%PL%%':js({'src':IMG+'?v='+hashlib.md5(open(W+'tri/planche/'+IMG,'rb').read()).hexdigest()[:8],'W':A['W'],'H':A['H']}),'%%TOUR%%':js(open(W+'tri/tour.js').read()),'%%JS%%':open('ent.js').read(),'%%DATA%%':js({'gl':gl,'ex':EX,'jeux':jeux,'arbres':{'o':O,'d':T},'fiches':F,'dates':json.load(open(W+'dates.json'))})}.items(): p=p.replace(k,v)
open('entrainement.html','w').write(p);import shutil;shutil.copy(W+'tri/planche/'+IMG,IMG);print(len(p))

# export pour l'onglet Explications
occ={}
for z in F:
    for c in [z['c']]+([z['x'][0]] if 'x' in z else []):
        for i in EX.get(c,[]):
            if z['c']==c: occ.setdefault(i,[]);z['n'] in occ[i] or occ[i].append(z['n'])
json.dump([[*g,occ.get(i,[])] for i,g in enumerate(gl)],open('expl.json','w'),ensure_ascii=False)
