import re,json,glob,urllib.request,urllib.parse,time
from concurrent.futures import ThreadPoolExecutor
st={x for x,_ in json.load(open('l_stadt.json'))}
E=json.load(open('ent2.json',encoding='utf8'))
ids=sorted({x for f in glob.glob('l_*.json') if re.match('l_(werk|uni|flug|klub)',f) for x,_ in json.load(open(f))})
p1={v for x in ids for v in E[x]['c'].get('P131',[])}
def q(p):
    x='SELECT DISTINCT ?x ?v WHERE{VALUES ?x{%s} ?x wdt:P131 ?v}'%' '.join('wd:'+i for i in p)
    for n in range(4):
        try:
            r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':x}).encode(),headers={'User-Agent':'static-table-builder/1.0','Accept':'application/sparql-results+json'})
            return [(b['x']['value'].split('/')[-1],b['v']['value'].split('/')[-1]) for b in json.load(urllib.request.urlopen(r,timeout=30))['results']['bindings']]
        except Exception as e: time.sleep(5)
    print('FEHLER',p[0]);return []
P={}
def hol(s):
    s=sorted(s-set(P));S=[s[i:i+300] for i in range(0,len(s),300)]
    for i in s: P[i]=[]
    with ThreadPoolExecutor(3) as p:
        for r in p.map(q,S):
            for a,b in r: P[a].append(b)
    return {b for i in s for b in P[i]}
a=p1
for n in range(3): a=hol(a)
o={}
for x in ids:
    lev=E[x]['c'].get('P131',[]);
    for n in range(4):
        t=[v for v in lev if v in st]
        if t: o[x]=t[0];break
        lev=[b for v in lev for b in P.get(v,[])]
json.dump(o,open('ct2.json','w'));print(len(ids),len(o))
