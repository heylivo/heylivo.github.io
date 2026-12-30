# Rohdaten zu allen Listen über query.wikidata.org: ent.json (Namen, Zweitnamen, Fakten), namen.json (Orte, Autoren ...), besch.json
import re,json,glob,os,time,urllib.request,urllib.parse,sys
from concurrent.futures import ThreadPoolExecutor
LS="de en el es fr it nl pl pt tr mul".split();LF='FILTER(LANG(?l) IN(%s))'%','.join('"%s"'%x for x in LS)
IT='P19 P20 P17 P403 P50 P170 P195 P276 P57 P86 P159 P112 P131 P84 P206 P175 P61 P740 P495 P115 P931 P178 P106 P118 P361'.split();QU='P2043 P2046 P2044 P2048'.split();TI='P569 P570 P577 P571 P585 P580 P582 P1619 P575'.split()
T=time.time();os.makedirs('t',exist_ok=True)
def q(s,f):
    f='t/'+f
    if os.path.exists(f): return json.load(open(f,encoding='utf8'))
    if time.time()-T>540: return None
    for n in range(3):
        try:
            r=urllib.request.Request('https://query.wikidata.org/sparql',data=urllib.parse.urlencode({'query':s}).encode(),headers={'User-Agent':'static-table-builder/1.0','Accept':'application/sparql-results+json'})
            d=[{k:(v['value'],v.get('xml:lang')) for k,v in b.items()} for b in json.load(urllib.request.urlopen(r,timeout=40))['results']['bindings']]
            json.dump(d,open(f,'w',encoding='utf8'),ensure_ascii=False);return d
        except Exception as e: err=e;time.sleep(8)
    print(f,'FEHLER',err,flush=True);return None
def id_(x): return x.split('/')[-1]
def chunks(ids,art,mk,n):
    ids=sorted(ids);S=[ids[i:i+n] for i in range(0,len(ids),n)];off=0;out=[]
    with ThreadPoolExecutor(3) as p:
        for r in p.map(lambda a:q(mk(' '.join('wd:'+x for x in a[1])),'%s_%d_%s.json'%(art,a[0],a[1][0])),enumerate(S)):
            if r is None: off+=1
            else: out+=r
    print(art,len(ids),'Zeilen',len(out),'offen',off,int(time.time()-T),flush=True);return out,off
al={x for f in glob.glob('l_*.json') for x,_ in json.load(open(f))}
pers={x for n in('person','lebend') for x,_ in json.load(open('l_%s.json'%n))};lk=lambda *n:{x for f in glob.glob('l_*.json') if re.match('l_(%s)'%'|'.join(n),f) for x,_ in json.load(open(f))}
O=0
lab,o=chunks(al,'lab',lambda v:'SELECT ?x ?l WHERE{VALUES ?x{%s} ?x rdfs:label ?l. %s}'%(v,LF),300);O+=o
it,o=chunks(al,'it',lambda v:'SELECT ?x ?p ?v WHERE{VALUES ?x{%s} VALUES ?p{%s} ?x ?p ?v. FILTER(ISIRI(?v))}'%(v,' '.join('wdt:'+p for p in IT)),300);O+=o
qu,o=chunks(al-pers,'qu',lambda v:'SELECT ?x ?p ?v WHERE{VALUES ?x{%s} {%s}}'%(v,'}UNION{'.join('?x p:%s ?s. ?s a wikibase:BestRank; psn:%s/wikibase:quantityAmount ?v. BIND("%s" AS ?p)'%(p,p,p) for p in QU)),300);O+=o
ti,o=chunks(al,'ti',lambda v:'SELECT ?x ?p ?v ?g ?c WHERE{VALUES ?x{%s} {%s}}'%(v,'}UNION{'.join('?x p:%s ?s. ?s a wikibase:BestRank; psv:%s ?n. ?n wikibase:timeValue ?v; wikibase:timePrecision ?g; wikibase:timeCalendarModel ?c. BIND("%s" AS ?p)'%(p,p,p) for p in TI)),200);O+=o
be,o=chunks(pers,'be',lambda v:'SELECT ?x ?l WHERE{VALUES ?x{%s} ?x schema:description ?l. %s}'%(v,LF),300);O+=o
aa,o=chunks(al,'aa',lambda v:'SELECT ?x ?l WHERE{VALUES ?x{%s} ?x skos:altLabel ?l. %s}'%(v,LF),200);O+=o
st,o=chunks(lk('tier','flug','stoff'),'st',lambda v:'SELECT ?x ?p ?v WHERE{VALUES ?x{%s} VALUES ?p{wdt:P225 wdt:P238 wdt:P274 wdt:P141} ?x ?p ?v}'%v,300);O+=o
ew,o=chunks(lk('stadt'),'ew',lambda v:'SELECT ?x ?v ?d WHERE{VALUES ?x{%s} ?x p:P1082 ?s. ?s a wikibase:BestRank; ps:P1082 ?v. OPTIONAL{?s pq:P585 ?d}}'%v,200);O+=o
STADT=' '.join('wd:'+c for c in 'Q515 Q1549591 Q5119 Q1637706 Q484170 Q747074 Q262166 Q42744322 Q2074737 Q3957 Q200250 Q1093829 Q174844 Q208511 Q2264924 Q1901835 Q116457956 Q22865 Q667509 Q24764 Q755707 Q856076 Q127448 Q2039348 Q493522 Q15221373 Q17343829 Q21518270 Q3184121 Q15127012 Q18511725'.split())
ct,o=chunks(lk('werk','uni','flug','klub'),'ct',lambda v:'SELECT DISTINCT ?x ?v ?n WHERE{VALUES ?x{%s} VALUES ?k{%s} ?x wdt:P131+ ?v. ?v wdt:P31 ?k. ?v wikibase:sitelinks ?n}'%(v,STADT),100);O+=o
if O: print('NOCHMAL');sys.exit()
orte={id_(r['v'][0]) for r in it+ct}|{id_(r['v'][0]) for r in st if '/entity/' in r['v'][0]}
na,o=chunks(orte,'na',lambda v:'SELECT ?x ?l WHERE{VALUES ?x{%s} ?x rdfs:label ?l. %s}'%(v,LF),400)
if o: print('NOCHMAL');sys.exit()
def jul(y,m,d): # gregorianisch -> julianisch über die Tageszahl
    a=(14-m)//12;Y=y+4800-a;M=m+12*a-3;j=d+(153*M+2)//5+365*Y+Y//4-Y//100+Y//400-32045
    c=j+32082;D=(4*c+3)//1461;e=c-1461*D//4;m2=(5*e+2)//153;return D-4800+m2//10,m2+3-12*(m2//10),e-(153*m2+2)//5+1
E={x:{'l':{},'a':{},'c':{}} for x in al}
for r in lab: E[id_(r['x'][0])]['l'][r['l'][1]]=r['l'][0]
for r in aa: E[id_(r['x'][0])]['a'].setdefault(r['l'][1],[]).append(r['l'][0])
for r in it: E[id_(r['x'][0])]['c'].setdefault(id_(r['p'][0]),[]).append(id_(r['v'][0]))
for r in qu: E[id_(r['x'][0])]['c'].setdefault(r['p'][0],[]).append([float(r['v'][0]),'SI'])
for r in ti:
    v=r['v'][0];s=-1 if v[0]=='-' else 1;y,m,d=v.lstrip('+-').split('T')[0].split('-');y=int(y)*s;m=int(m);d=int(d);g=int(r['g'][0])
    if g==11 and y<1700 and r['c'][0].endswith('Q1985786'): y,m,d=jul(y,m,d) # ab 1700 neuer Kalender wie heute üblich
    if y<=0: y-=0
    w=['%+05d-%02d-%02dT'%(y,m,d),g,id_(r['c'][0])];L=E[id_(r['x'][0])]['c'].setdefault(r['p'][0],[])
    if w not in L: L.append(w)
for r in st: E[id_(r['x'][0])]['c'].setdefault(id_(r['p'][0]),[]).append(id_(r['v'][0]))
for r in ew: E[id_(r['x'][0])]['c'].setdefault('EW',[]).append([float(r['v'][0]),r['d'][0][:10] if 'd' in r else ''])
for r in ct: E[id_(r['x'][0])]['c'].setdefault('CT',[]).append([int(r['n'][0]),id_(r['v'][0])])
json.dump(E,open('ent2.json','w',encoding='utf8'),ensure_ascii=False)
for n,d in(('namen.json',na),('besch.json',be)):
    o={}
    for r in d: o.setdefault(id_(r['x'][0]),{})[r['l'][1]]=r['l'][0]
    json.dump(o,open(n,'w',encoding='utf8'),ensure_ascii=False)
print('FERTIG',len(E))
