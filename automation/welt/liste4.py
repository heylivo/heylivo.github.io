import urllib.request,urllib.parse,json,os,time
from concurrent.futures import ThreadPoolExecutor
UA={'User-Agent':'static-table-builder/1.0','Accept':'application/sparql-results+json'}
def q(s):
    r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':s}).encode(),headers=UA)
    return [(b['x']['value'].split('/')[-1],int(b['s']['value'])) for b in json.load(urllib.request.urlopen(r,timeout=50))['results']['bindings']]
def art(cls,extra,n): return 'SELECT DISTINCT ?x ?s WHERE { hint:Query hint:optimizer "None". VALUES ?c { %s } ?x wdt:P31 ?c. ?x wikibase:sitelinks ?s. FILTER(?s>=%d) %s }'%(' '.join('wd:'+c for c in cls.split()),n,extra)
def slin(lo,hi,extra): return 'SELECT DISTINCT ?x ?s WHERE { hint:Query hint:optimizer "None". ?x wikibase:sitelinks ?s. hint:Prior hint:rangeSafe true. FILTER(?s>=%d && ?s<%d) %s }'%(lo,hi,extra)
Q={
'person_52':slin(52,55,'?x wdt:P31 wd:Q5. FILTER EXISTS{?x wdt:P570 ?d}'),
'person_55':slin(55,58,'?x wdt:P31 wd:Q5. FILTER EXISTS{?x wdt:P570 ?d}'),
'person_58':slin(58,62,'?x wdt:P31 wd:Q5. FILTER EXISTS{?x wdt:P570 ?d}'),
'person_62':slin(62,66,'?x wdt:P31 wd:Q5. FILTER EXISTS{?x wdt:P570 ?d}'),
'person_66':slin(66,70,'?x wdt:P31 wd:Q5. FILTER EXISTS{?x wdt:P570 ?d}'),
'person_70':slin(70,75,'?x wdt:P31 wd:Q5. FILTER EXISTS{?x wdt:P570 ?d}'),
'person_75':slin(75,85,'?x wdt:P31 wd:Q5. FILTER EXISTS{?x wdt:P570 ?d}'),
'lebend_58':slin(58,62,'?x wdt:P31 wd:Q5. FILTER NOT EXISTS{?x wdt:P570 ?d} FILTER EXISTS{?x wdt:P569 ?g}'),
'lebend_62':slin(62,66,'?x wdt:P31 wd:Q5. FILTER NOT EXISTS{?x wdt:P570 ?d} FILTER EXISTS{?x wdt:P569 ?g}'),
'lebend_66':slin(66,70,'?x wdt:P31 wd:Q5. FILTER NOT EXISTS{?x wdt:P570 ?d} FILTER EXISTS{?x wdt:P569 ?g}'),
'lebend_70':slin(70,76,'?x wdt:P31 wd:Q5. FILTER NOT EXISTS{?x wdt:P570 ?d} FILTER EXISTS{?x wdt:P569 ?g}'),
'lebend_76':slin(76,90,'?x wdt:P31 wd:Q5. FILTER NOT EXISTS{?x wdt:P570 ?d} FILTER EXISTS{?x wdt:P569 ?g}'),
'stadt_62':slin(62,66,'?x wdt:P1082 ?p. ?x wdt:P31/wdt:P279* wd:Q486972. FILTER NOT EXISTS{?x wdt:P31 wd:Q6256} FILTER NOT EXISTS{?x wdt:P31 wd:Q3624078}'),
'stadt_66':slin(66,70,'?x wdt:P1082 ?p. ?x wdt:P31/wdt:P279* wd:Q486972. FILTER NOT EXISTS{?x wdt:P31 wd:Q6256} FILTER NOT EXISTS{?x wdt:P31 wd:Q3624078}'),
'stadt_70':slin(70,75,'?x wdt:P1082 ?p. ?x wdt:P31/wdt:P279* wd:Q486972. FILTER NOT EXISTS{?x wdt:P31 wd:Q6256} FILTER NOT EXISTS{?x wdt:P31 wd:Q3624078}'),
'stadt_75':slin(75,80,'?x wdt:P1082 ?p. ?x wdt:P31/wdt:P279* wd:Q486972. FILTER NOT EXISTS{?x wdt:P31 wd:Q6256} FILTER NOT EXISTS{?x wdt:P31 wd:Q3624078}'),
'stadt_80':slin(80,86,'?x wdt:P1082 ?p. ?x wdt:P31/wdt:P279* wd:Q486972. FILTER NOT EXISTS{?x wdt:P31 wd:Q6256} FILTER NOT EXISTS{?x wdt:P31 wd:Q3624078}'),
'stadt_86':slin(86,100,'?x wdt:P1082 ?p. ?x wdt:P31/wdt:P279* wd:Q486972. FILTER NOT EXISTS{?x wdt:P31 wd:Q6256} FILTER NOT EXISTS{?x wdt:P31 wd:Q3624078}'),
'tier_45':slin(45,50,'?x wdt:P225 ?t. ?x wdt:P105 wd:Q7432.'),
'tier_50':slin(50,56,'?x wdt:P225 ?t. ?x wdt:P105 wd:Q7432.'),
'tier_56':slin(56,64,'?x wdt:P225 ?t. ?x wdt:P105 wd:Q7432.'),
'tier_64':slin(64,80,'?x wdt:P225 ?t. ?x wdt:P105 wd:Q7432.'),
'werk0':art('Q33506 Q23413 Q44782 Q163687 Q1154710 Q32815 Q1440476 Q43501 Q1081138 Q17715832 Q2319498 Q158438 Q44613 Q1370598 Q1497375 Q24398318','',28),
'werk1':art('Q207694 Q751876 Q16970 Q24354 Q839954 Q5003624 Q41176 Q570116 Q2065736 Q2416723 Q12570 Q12323 Q160742 Q143912 Q3152824 Q88291','',28),
'werk2':art('Q17431399 Q4989906 Q2977 Q153562 Q57821 Q11303 Q22698 Q15243209 Q179700 Q194195 Q537127 Q31855 Q108325 Q82117 Q170980 Q210272','',28),
'werk3':art('Q16560 Q12280 Q120560 Q483110 Q44539 Q12518 Q174782 Q57831 Q1030034 Q811979 Q158218 Q34627 Q56242215 Q35112127 Q9259','',28),
'uni':art('Q3918 Q875538 Q902104 Q15936437 Q23002039 Q38723 Q62078547 Q1767829 Q3354859 Q615150 Q189004 Q23002054','',32),
'flug':art('Q1248784 Q644371 Q94993988 Q62447','wdt:P238 [].' and '?x wdt:P238 ?i.',24),
'spiel':art('Q7889 Q7058673 Q131436 Q865493 Q16070115','',20),
'serie':art('Q5398426 Q581714 Q1259759 Q63952888 Q21191270 Q117467246 Q526877 Q15416','',28),
'band':art('Q215380 Q5741069 Q2088357 Q216337 Q641066 Q9212979 Q56816954 Q19464263','',36),
'klub':art('Q476028 Q15944511 Q847017 Q103229495 Q18558301 Q13393265','',42),
'mond':art('Q2537 Q3863 Q634 Q2199 Q24238356 Q124354 Q67011515 Q1351284 Q44559 Q128207','?x wdt:P61 ?d.',30),
'stoff':art('Q113145171 Q12140 Q59199015','?x wdt:P274 ?f.',38),
'schlacht':art('Q178561 Q198 Q188055 Q8465 Q124734 Q104212151 Q103495 Q10931 Q3199915 Q180684 Q1261499 Q2001676 Q645883 Q1361229 Q6107280 Q7944 Q8092 Q18344 Q744913 Q7692360','',32),
'fluss':art('Q4022','?x wdt:P2043 ?y.',24),
'berg':art('Q8502 Q8072 Q169358 Q1197120 Q332602 Q674775 Q3240715','?x wdt:P2044 ?y.',18),
'see':art('Q23397 Q188025 Q6341928 Q131681 Q211302 Q9019918 Q204324','?x wdt:P2046 ?y.',20),
'insel':art('Q23442 Q202216 Q10742 Q14523400','?x wdt:P2046 ?y.',26),
'buch':art('Q7725634 Q571 Q8261 Q47461344 Q25379 Q1318295 Q49084 Q277759 Q1667921 Q8274 Q21198342','?x wdt:P50 ?y.',18),
'bild':art('Q3305213','?x wdt:P170 ?y.',10),
'film':art('Q11424 Q24862 Q202866 Q29168811 Q18011172','?x wdt:P57 ?y. ?x wdt:P577 ?z.',33),
'musik':art('Q1344 Q9734 Q2743 Q105543609 Q58483083 Q207628','?x wdt:P86 ?y.',11),
'firma':art('Q4830453 Q783794 Q891723 Q6881511 Q786820 Q18388277 Q161726 Q46970 Q43229 Q167270 Q431289 Q1058914 Q210167 Q22687 Q507619 Q18043413 Q3477381','?x wdt:P571 ?y.',30),
'album':art('Q482994 Q208569 Q134556 Q7366 Q105543609 Q7302866','?x wdt:P175 ?y.',25),
}
alt=set()
for r in ('../wk/','../wk2/'):
    for f in os.listdir(r):
        if f.startswith('l_'): alt|={x for x,_ in json.load(open(r+f))}
def lauf(k):
    if os.path.exists('l_%s.json'%k): return
    for n in (0,1):
        try:
            v=[x for x in q(Q[k]) if x[0] not in alt];json.dump(v,open('l_%s.json'%k,'w'));print(k,len(v),flush=True);return
        except Exception as e: print(k,'FEHLER',str(e)[:80],flush=True);time.sleep(3)
with ThreadPoolExecutor(4) as p: list(p.map(lauf,Q))
