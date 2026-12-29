import urllib.request,urllib.parse,json,sys
from concurrent.futures import ThreadPoolExecutor
UA={'User-Agent':'static-table-builder/1.0','Accept':'application/sparql-results+json'}
def q(s):
    r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':s}).encode(),headers=UA)
    return [(b['x']['value'].split('/')[-1],int(b['s']['value'])) for b in json.load(urllib.request.urlopen(r,timeout=62))['results']['bindings']]
def art(cls,extra,n): return 'SELECT DISTINCT ?x ?s WHERE { hint:Query hint:optimizer "None". VALUES ?c { %s } ?x wdt:P31 ?c. ?x wikibase:sitelinks ?s. FILTER(?s>=%d) }'%(' '.join('wd:'+c for c in cls.split()),n)
Q={
'person':'SELECT ?x ?s WHERE { hint:Query hint:optimizer "None". ?x wikibase:sitelinks ?s. hint:Prior hint:rangeSafe true. FILTER(?s>=100) ?x wdt:P31 wd:Q5. FILTER EXISTS{?x wdt:P570 ?d} }',
'fluss':art('Q4022','wdt:P2043 [].',50),
'berg':art('Q8502 Q8072 Q169358 Q1197120 Q332602 Q674775 Q3240715','wdt:P2044 [].',38),
'see':art('Q23397 Q188025 Q6341928 Q131681 Q211302 Q9019918','wdt:P2046 [].',45),
'insel':art('Q23442 Q202216 Q10742','wdt:P2046 [].',60),
'buch':art('Q7725634 Q571 Q8261 Q47461344 Q25379 Q1318295 Q49084','wdt:P50 [].',40),
'bild':art('Q3305213','wdt:P170 [].',22),
'film':art('Q11424 Q24862 Q202866 Q29168811 Q18011172','wdt:P57 []; wdt:P577 [].',62),
'musik':art('Q1344 Q9734 Q2743 Q105543609 Q58483083 Q207628','wdt:P86 [].',25),
'bau':art('Q11303 Q12518 Q1440476 Q1440300 Q41176 Q12280 Q44782 Q2977 Q1021645 Q570116','wdt:P2048 [].',35),
'firma':art('Q4830453 Q783794 Q891723 Q6881511 Q786820 Q18388277 Q161726 Q46970','wdt:P571 [].',60),
}
import os
def lauf(k):
    if os.path.exists('l_%s.json'%k): return
    try: v=q(Q[k]);json.dump(v,open('l_%s.json'%k,'w'));print(k,len(v),flush=True)
    except Exception as e: print(k,'FEHLER',e,flush=True)
with ThreadPoolExecutor(4) as p: list(p.map(lauf,Q))
