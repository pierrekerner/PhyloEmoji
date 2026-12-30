import sys,json,re
sys.path.insert(0,'../lex')
exec(open('../lex/idx.py').read().split("G={};L={}")[0])
G,L=json.load(open('../lex/idx.json'))
for l in open(sys.argv[1]):
    l=l.strip()
    if not l or '=' not in l:continue
    i,r=l.split('=',1);w,s=r.split(':',1)
    if w[0]=='*':continue
    gr=re.search('[α-ωἀ-῿Α-Ω]',w);k=gk(w) if gr else nor(w);e=(G if gr else L).get(k)
    print(('  ' if e else '!!'),i,'|',w,'|',s,'|',' // '.join(x[-1][:60] for x in (e or [])[:3]))
