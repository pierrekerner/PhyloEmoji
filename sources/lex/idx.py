import re,json,glob,unicodedata,html
def pl(t):return re.sub(r'\s+',' ',html.unescape(re.sub(r'<[^>]+>','',t))).strip()
def nor(w):
    w=unicodedata.normalize('NFD',w.lower());return re.sub(r'[^a-zα-ωϝ]','',''.join(c for c in w if not unicodedata.combining(c))).replace('ς','σ').replace('j','i').replace('v','u')
B=dict(zip('αβγδεζηθικλμνξοπρστυφχψω','abgdezhqiklmncoprstufxyw'))
def gk(w):return ''.join(B.get(c,c) for c in nor(w))
def bk(w):return re.sub(r'[^a-z]','',w.lower())
G={};L={}
for f in glob.glob('lsj*.xml'):
    s=open(f,encoding='utf8').read()
    for m in re.finditer(r'<entryFree\b([^>]*)>(.*?)</entryFree>',s,re.S):
        o=re.search(r'<orth[^>]*>(.*?)</orth>',m[2],re.S);k=re.search(r'key="([^"]*)"',m[1]);w=pl(o[1]) if o else k[1]
        d=[pl(x) for x in re.findall(r'<i>(.*?)</i>|<tr[^>]*>(.*?)</tr>',m[2],re.S) for x in x if x]
        G.setdefault(bk(k[1]),[]).append((w,k[1] if k else '',', '.join(d[:7])[:170]))
s=open('lat.ls.perseus-eng1.xml',encoding='utf8').read()
for m in re.finditer(r'<entryFree\b([^>]*)>(.*?)</entryFree>',s,re.S):
    o=re.search(r'<orth[^>]*>(.*?)</orth>',m[2],re.S);k=re.search(r'key="([^"]*)"',m[1]);w=pl(o[1]) if o else k[1]
    d=[pl(x) for x in re.findall(r'<hi rend="ital">(.*?)</hi>',m[2],re.S)]
    L.setdefault(nor(re.sub(r'\d','',k[1]) if k else w),[]).append((w,', '.join(d[:7])[:170]))
print(len(G),len(L));json.dump([G,L],open('idx.json','w'),ensure_ascii=False)
if __name__=='__main__':
 for w in('πτερόν','ποῦς','πούς','ἄρθρον','φωνή','ὕδωρ','ξίφος'):print(w,G.get(gk(w)))
 for w in('capra','ferrum','squama','limax'):print(w,L.get(nor(w)))
