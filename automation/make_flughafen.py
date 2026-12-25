# heylivo: Flughafenliste für "Frag Livo" (app/weit.js) aus OurAirports bauen (gemeinfrei).
# 1. https://davidmegginson.github.io/ourairports-data/airports.csv nach oa/airports.csv laden (außerhalb des Repos)
# 2. dort: python -I make_flughafen.py C:/Projekte/heylivo/app/flughafen.json - danach in weit.js "flughafen.json?v=" hochzählen
import csv,re,json,io,sys
r=[x for x in csv.DictReader(open('oa/airports.csv',encoding='utf-8')) if x['scheduled_service']=='yes' and re.fullmatch('[A-Z]{3}',x['iata_code']) and x['type'] in('large_airport','medium_airport','small_airport')]
T={'large_airport':2,'medium_airport':1,'small_airport':0}
o=[]
for x in r:
  n=re.sub(r'\s*[(/,].*','',x['municipality']).strip() or re.sub(r' (International )?Airport.*','',x['name'])
  if x['iata_code']=='JSH': n='Sitia'
  n=re.sub(' Island$','',n)
  o.append([x['iata_code'],n,round(float(x['latitude_deg'])*100),round(float(x['longitude_deg'])*100),T[x['type']]]+([re.sub(r'\s*\b(International|Intl|Airport|Airfield|Aeroport)\b.*','',x['name']).split(' / ')[0].split(' "')[0].strip()] if x['type']=='large_airport' else []))
o.sort()
s='[\n'+',\n'.join(json.dumps(a,ensure_ascii=False,separators=(',',':')) for a in o)+'\n]\n'
open(sys.argv[1],'w',encoding='utf-8',newline='').write(s); print(len(o),len(s.encode()))
print([a for a in o if a[0] in('HAM','RHO','KSJ','JSH','HER','ORY','SAW')])
