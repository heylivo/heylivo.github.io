import urllib.request,urllib.parse,json,sys
def q(n,s):
    r=urllib.request.Request('https://query.wikidata.org/sparql?format=json&query='+urllib.parse.quote(s),headers={'User-Agent':'country-table-builder/1.0'})
    try:
        d=json.load(urllib.request.urlopen(r,timeout=55))['results']['bindings'];json.dump(d,open(n+'.json','w',encoding='utf-8'),ensure_ascii=False);print(n,len(d))
    except Exception as e:print(n,'FEHLER',e)
B='?c wdt:P297 ?iso. ?c wdt:P31/wdt:P279* wd:Q3624078. FILTER NOT EXISTS{?c wdt:P576 ?x}'
L='de,en,it,el,es,fr,nl,pt,tr,pl'.split(',')
A={
'name':'SELECT ?iso ?l ?n WHERE{%s ?c rdfs:label ?n. BIND(LANG(?n) AS ?l) FILTER(?l IN(%s))}'%(B,','.join('"%s"'%x for x in L)),
'cap':'SELECT ?iso ?h ?l ?n WHERE{%s ?c wdt:P36 ?h. ?h rdfs:label ?n. BIND(LANG(?n) AS ?l) FILTER(?l IN(%s))}'%(B,','.join('"%s"'%x for x in L)),
'cur':'SELECT ?iso ?w ?code ?l ?n WHERE{%s ?c wdt:P38 ?w. ?w wdt:P498 ?code. ?w rdfs:label ?n. BIND(LANG(?n) AS ?l) FILTER(?l IN(%s))}'%(B,','.join('"%s"'%x for x in L)),
'num':'SELECT ?iso ?tel ?pop ?area ?side WHERE{%s OPTIONAL{?c wdt:P474 ?tel} OPTIONAL{?c wdt:P1082 ?pop} OPTIONAL{?c wdt:P2046 ?area} OPTIONAL{?c wdt:P1622 ?side}}'%B,
'lang':'SELECT ?iso ?s ?l ?n WHERE{%s ?c wdt:P37 ?s. ?s rdfs:label ?n. BIND(LANG(?n) AS ?l) FILTER(?l IN(%s))}'%(B,','.join('"%s"'%x for x in L)),
'em':'SELECT ?iso ?t ?k WHERE{%s ?c p:P2852 ?st. ?st ps:P2852 ?e. ?e rdfs:label ?t. FILTER(LANG(?t)="de") OPTIONAL{?st pq:P366 ?u. ?u rdfs:label ?k. FILTER(LANG(?k)="de")}}'%B,
}
A['plug']='SELECT ?iso ?n WHERE{%s ?c wdt:P2853 ?p. ?p rdfs:label ?n. FILTER(LANG(?n)="de")}'%B
A['cont']='SELECT ?iso ?n WHERE{%s ?c wdt:P30 ?p. ?p rdfs:label ?n. FILTER(LANG(?n)="de")}'%B
A['bl']='SELECT ?n ?h ?pop ?area WHERE{?c wdt:P31 wd:Q1221156; wdt:P1082 ?pop; wdt:P2046 ?area; rdfs:label ?n. OPTIONAL{?c wdt:P36 ?x. ?x rdfs:label ?h. FILTER(LANG(?h)="de")} FILTER(LANG(?n)="de")}'
A['kfz']='SELECT DISTINCT ?k ?n ?t WHERE{VALUES ?t{wd:Q106658 wd:Q22865 wd:Q1221156 wd:Q106517 wd:Q85332366 wd:Q134626} ?c wdt:P31 ?t; wdt:P395 ?k; rdfs:label ?n. FILTER(LANG(?n)="de") FILTER NOT EXISTS{?c wdt:P576 ?x}}'
for n in sys.argv[1:]:q(n,A[n])
