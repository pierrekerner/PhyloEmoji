"""Associe à chaque racine G/L la clé de son article (Liddell-Scott-Jones, Lewis et Short) -> cles.json. Relançable après build_etym."""
import re,json,unicodedata,glob
exec(open('../lex/idx.py').read().split("G={};L={}")[0])
G,_=json.load(open('../lex/idx.json'))
s=open('../lex/lat.ls.perseus-eng1.xml',encoding='utf8').read();L={}
for m in re.finditer(r'<entryFree\b([^>]*)>(.*?)</entryFree>',s,re.S):
    k=re.search(r'key="([^"]*)"',m[1])[1];L.setdefault(nor(re.sub(r'\d','',k)),[]).append((k,', '.join(pl(x) for x in re.findall(r'<hi rend="ital">(.*?)</hi>',m[2],re.S))[:120]))
def beta(w):
    o=''
    D={'\u0313':')','\u0314':'(','\u0301':'/','\u0300':'\\','\u0342':'=','\u0308':'+','\u0345':'|'}
    i=0;w=unicodedata.normalize('NFD',w);out=[]
    for c in w:
        if c in D:out[-1][1]+=D[c]
        elif unicodedata.combining(c):pass
        else:out.append([c,''])
    r=''
    for c,d in out:
        l=c.lower().replace('ς','σ');b=B.get(l,l)
        r+=('*'+d+b) if c!=c.lower() else b+d
    return r
MAIN=json.load(open('cles_main.json')) if glob.glob('cles_main.json') else {}
R=json.load(open('etym.json'))['r'];C={};am=[]
for i,(w,sens,src,*_r) in R.items():
    if src=='G':
        c=[(e[1],e[2]) for e in G.get(gk(w),[])];b=beta(w);x=[y for y in c if re.sub(r'\d','',y[0])==b] or [y for y in c if re.sub(r'[\d*]','',y[0])==b.replace('*','')] or c
    elif src=='L':x=L.get(nor(w),[]);x=[y for y in x if re.sub(r'\d','',y[0]).lower()==w.lower()] or x
    else:continue
    if i in MAIN:C[i]=MAIN[i];continue
    if x:C[i]=x[0][0]
    if len(x)!=1:am.append((i,w,sens,x))
json.dump(C,open('cles.json','w'),ensure_ascii=False)
if __name__=='__main__':
    print(len(C),'clés ;',len(am),'homonymes')
    for a in am:print(a[0],'|',a[1],'|',a[2],'|',' // '.join(k+' '+d[:55] for k,d in a[3][:5]))
