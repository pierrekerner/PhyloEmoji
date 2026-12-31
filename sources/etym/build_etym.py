"""Compile racines, groupes, genres et épithètes en etym.json. Relançable."""
import json,os,re,sys,unicodedata
from etymotheque import H,N as EN,Q as EQ,P as EP
from courant import C as EC
sys.argv=['x','/dev/null'];exec(open('controle.py').read().split('for l in open')[0])
N=json.load(open('noms.json'))
R={}
def rac(i,w,s):
    gr=bool(re.search('[α-ωἀ-῿Α-Ω]',w));k=gk(w) if gr else nor(w);ok=(G if gr else L).get(k) or w=='ἀρχι-'
    R[i]=[w,s.strip(),('G' if gr else 'L') if ok else '','grec ancien' if gr else 'latin']
for l in open('racines.txt'):
    l=l.strip()
    if '=' in l:i,r=l.split('=',1);w,s=r.split(':',1);rac(i,w,s)
# en composition, ces mots ont une forme propre : c'est elle qu'on reconnaît dans les noms
for i,w,u in(('tétra','τετρα-','t%C3%A9tra-'),('tri','τρι-','tri-'),('hémi','ἡμι-','h%C3%A9mi-')):R[i]=[w,R[i][1],'https://www.cnrtl.fr/definition/'+u,'grec ancien']
for l in open('autres.txt'):
    if l.strip():i,lg,w,s,src=l.rstrip('\n').split('|');R['?'+i]=[w,s,{'G':'W'}.get(src,src),lg]
def ids(x,mot,sens):
    if x=='@':return ['@']
    if x=='=':
        i='='+mot
        if i not in R:rac(i,mot,sens)
        return [i]
    return x.split()
g={}
for l in open('groupes.txt'):
    n,x,s=l.rstrip('\n').split('|')[:3]
    g[n]=[[] if x in '-=' else ids(x,n,s),s] if x!='-' else None
g={k:v for k,v in g.items() if v}
ge={l.split('|')[0]:l.rstrip('\n').split('|')[1:3] for l in open('genres.txt') if l.strip()}
ep={l.split('|')[0]:l.rstrip('\n').split('|')[1:3] for l in open('epithetes.txt') if l.strip()}
e={}
for n in N['s']:
    w=[x for x in n.split() if x not in('sp.','spp.','×','var.')];o=[]
    a=ge[w[0]];o.append([w[0],ids(a[0],w[0].lower(),a[1]),a[1]])
    for x in w[1:]:
        if x in("'Medjool'",'(groupe','Grossum)'):continue
        if x.lower()==w[0].lower():o.append([x,[],'même mot que le genre'])
        else:b=ep.get(x+'@'+w[0]) or ep[x];o.append([x,ids(b[0],x,b[1]),b[1]])
    e[n]=o
# un même mot n'a qu'une fiche de racine
CAN={};MEME={}
for i in [i for v in g.values() for i in v[0]]+[i for v in e.values() for w in v for i in w[1]]:
    if i in R:MEME[i]=CAN.setdefault(R[i][0],i)
for v in list(g.values())+[w for v in e.values() for w in v]:
    k=0 if v in g.values() else 1;v[k]=list(dict.fromkeys(MEME.get(i,i) for i in v[k]))
EQ={MEME.get(k,k):v for k,v in reversed(list(EQ.items()))}
for p in EP:p[0]=list(dict.fromkeys(MEME.get(i,i) for i in p[0]))
# chroniques Étymozoo de Pierre : mots de sa liste -> noms du jeu
def z(t):return ''.join(c for c in unicodedata.normalize('NFD',t.lower().replace('œ','oe')) if c.isalnum())
Z={}
for p,t,u in json.load(open('etymozoo_liens.json')):
    if 'facebook.com/StrangeStuff' not in u and 'facebook.com' not in u and 'twitter' not in u or p>3:continue
    for a in re.split('[,/]',t):
        a=re.sub(r'\(.*?\)?$','',a).strip()
        if len(a)>2:Z.setdefault(z(a),(a,u))
li={}
for n in g:
    for c in(z(n),z(n)[:-1],z(re.sub(r' \(.*','',n))):
        if c in Z:li[n]=Z[c];break
for n,fr in N['s'].items():
    f=fr.replace('† ','').replace(' †','')
    for c in(z(n),z(f),z(n.split()[0]),z(f.split()[0])):
        if c in Z:li[n]=Z[c];break
li['Clathrina clathrus']=Z[z('Eponge')]
TI={'Eponge':'Éponge','Echidné':'Échidné','Ecureuil':'Écureuil','Echinoderme':'Échinoderme','Peripate':'Péripate','Rhinoceros':'Rhinocéros','Asteroïde':'Astéroïde','Coelacanthe':'Cœlacanthe','Taenia':'Ténia','Chauve-Souris':'Chauve-souris','Chiroptera':'Chiroptère','Chiroptères':'Chiroptère','Gallus gallus':'Poule','Gallus gallus domesticus':'Poule','Ambystoma mexicanum':'Axolotl'} # titres affichés
if __name__=='__main__':
    us={i for v in g.values() for i in v[0]}|{i for v in e.values() for w in v for i in w[1]}
    print('racines',len(R),'utilisées',len(us-{'@'}),'non utilisées',[i for i in R if i not in us])
    R={k:v for k,v in R.items() if k in us}
    from collections import Counter
    print(Counter((v[2][:4]) or 'non sourcé' for v in R.values()));print('non sourcées',[k for k,v in R.items() if not v[2]])
    print('groupes',len(g),'espèces',len(e),'liens Étymozoo',len(li));print('; '.join(f'{k}<-{v[0]}' for k,v in li.items()))
    D=json.loads(re.search(r'id="g-fiches">(.*?)</script>',open('../jeu4/phyloemoji.html').read(),re.S)[1]);im={}
    def f(x):
        if x.get('sp'):
            if x.get('e'):im[x['la']]=x['e']
        else:[f(y) for y in x['k']]
    [f(a) for a in D['arbres'].values()]
    C=json.load(open('cles.json')) if os.path.exists('cles.json') else {};M=json.load(open('gcide_mots.json'))
    for k,v in R.items():
        c=C.get(k) if v[2] in('G','L') else M.get(k[1:]) if v[2]=='W' else None
        if c and v[2] and v[2] in 'GLW':v[4:]=[c]
    print('notes absentes',[k for k in EC if k not in g and k not in e]);json.dump({'i':im,'f':{**N['s'],**{c[1]:c[0][1:] for c in (l.strip().split('|') for l in open('../tri/arbre.txt')) if c[0][0]=='*' and c[1] in N['s']}},'r':R,'g':g,'e':e,'z':{k:[v[1],TI.get(v[0],v[0])] for k,v in li.items()},'h':H,'n':EN,'q':{k:v for k,v in EQ.items() if k in R},'c':EC,'p':[[[i for i in a if i in R],t] for a,t in EP]},open('etym.json','w'),ensure_ascii=False,separators=(',',':'))
    import os;print(os.path.getsize('etym.json'))
