# Baut app/laender/de.json. Zuerst: python wikidata.py name cap cur num lang em plug cont bl  (je eine JSON-Datei im aktuellen Ordner),
# dazu wb.json (Weltbank SP.POP.TOTL, mrnev=1) und kfz.wiki (Wikipedia, Liste der Kfz-Kennzeichen in Deutschland, action=raw)
import json,re
from collections import defaultdict as D
R=lambda n:[{k:v['value'] for k,v in b.items()} for b in json.load(open(n+'.json',encoding='utf-8'))]
N={r['iso']:r['n'] for r in R('name') if r['l']=='de'};N.pop('GI')
N.update(US='USA',GB='Großbritannien',CN='China',NL='Niederlande',NR='Nauru',VA='Vatikan',FM='Mikronesien',SZ='Eswatini',TL='Osttimor')
cap={r['iso']:r['n'] for r in R('cap') if r['l']=='de'}
cap.update(AG="Saint John's",NG='Abuja',PS='Ramallah',BO='Sucre',ZA='Pretoria',YE='Sanaa',LK='Sri Jayewardenepura Kotte',SZ='Mbabane',US='Washington',CL='Santiago',CD='Kinshasa')
note=dict(NL='Die Regierung sitzt in Den Haag.',BO='Die Regierung sitzt in La Paz.',ZA='Das Parlament sitzt in Kapstadt.',LK='Die größte Stadt ist Colombo.',IL='Der Status der Stadt ist international umstritten.',PS='Dort sitzt die Verwaltung, der Status ist international umstritten.',CI='Die größte Stadt ist Abidjan.',TR='Die größte Stadt ist Istanbul.',AU='Nicht Sydney, wie viele denken.',CA='Nicht Toronto, wie viele denken.',CH='Offiziell heißt Bern „Bundesstadt“.',MM='Die größte Stadt ist Yangon.',BR='Nicht Rio de Janeiro, wie viele denken.')
X={}
for r in R('num'):
    for k in r:X.setdefault(r['iso'],{}).setdefault(k,r[k])
wb={r['country']['id']:(r['value'],r['date']) for r in json.load(open('wb.json',encoding='utf-8'))[1]}
print('ohne Weltbank',[i for i in N if i not in wb],'Jahre',{v[1] for v in wb.values()})
pop={i:(wb[i][0] if i in wb else float(X[i]['pop'])) for i in N}
pop['VA']=800
big=[(i,round(pop[i]/float(X[i]['pop']),2)) for i in N if not .8<pop[i]/float(X[i]['pop'])<1.25];print('Abweichung',big)
area={i:float(X[i]['area']) for i in N};area.update(BA=51197,VA=0.44,MC=2.1)
cur={}
for r in R('cur'):
    if r['l']=='de':cur.setdefault(r['iso'],{})[r['code']]=r['n']
cur={i:(('Euro','EUR') if 'EUR' in c and i!='ZW' else list({v:k for k,v in c.items()}.items())[0]) for i,c in cur.items()}
fix='''AE Dirham;AF Afghani;AL Lek;AM Dram;AR Peso;AU Australischer Dollar;AZ Manat;BA Konvertible Mark/BAM;BR Real;BW Pula;BY Belarussischer Rubel;CA Kanadischer Dollar;CH Schweizer Franken;CL Chilenischer Peso;CN Renminbi (Yuan);CO Kolumbianischer Peso;CR Colón;CU Kubanischer Peso;CZ Tschechische Krone/CZK;DO Dominikanischer Peso;ER Nakfa;ET Birr;GE Lari;GN Guinea-Franc;GT Quetzal;ID Rupiah;IQ Irakischer Dinar;IR Iranischer Rial;IS Isländische Krone;JO Jordanischer Dinar;KE Kenia-Schilling;KH Riel;KR Won;LS Loti/LSL;MD Moldauischer Leu;MK Denar;NA Namibia-Dollar/NAD;NI Córdoba;NO Norwegische Krone;PA Balboa (gleich viel wert wie der US-Dollar)/PAB;PE Sol;PH Philippinischer Peso;PK Pakistanische Rupie;PL Złoty/PLN;PY Guaraní;QA Riyal;RS Serbischer Dinar;RU Russischer Rubel;SA Riyal;SD Sudanesisches Pfund;SL Leone;SS Südsudanesisches Pfund;ST Dobra;UY Uruguayischer Peso;UZ Sum;VN Dong;WS Tala;ZA Rand;ZM Kwacha;ZW Simbabwe-Gold/ZWG;MW Kwacha;UA Hrywnja;TO Paʻanga;MN Tögrög;GB Britisches Pfund/GBP;AO Kwanza;BF CFA-Franc;BJ CFA-Franc;CF CFA-Franc;CG CFA-Franc;CI CFA-Franc;CM CFA-Franc;GA CFA-Franc;GQ CFA-Franc;GW CFA-Franc;ML CFA-Franc;NE CFA-Franc;SN CFA-Franc;TD CFA-Franc;TG CFA-Franc'''
for x in fix.split(';'):
    i,n=x[:2],x[3:];n,c=(n.split('/') if '/' in n else (n,cur[i][1]));cur[i]=(n,c)
cur={i:(c[0][0].upper()+c[0][1:],c[1]) for i,c in cur.items()}
print('; '.join(i+' '+cur[i][0]+'/'+cur[i][1] for i in 'BB BG BN BS BT BZ CV DK DM DZ EG EC GD GH GM HK HN HU IL IN JM JP KG KN KP LB LC LY MA MG MX MZ NG NZ PG RO SE SG SR SY TH TN TR TT TV TW TZ UG US VC VE XK AG CY'.split() if i in cur))
cur['VE']=('Bolívar','VES')
L={}
for r in R('lang'):
    if r['l']=='de' and 'Gebärden' not in r['n']:
        a=L.setdefault(r['iso'],[]);r['n'] in a or a.append(r['n'])
lf='''AF Dari,Paschtu;AG Englisch;BA Bosnisch,Kroatisch,Serbisch;BE Niederländisch,Französisch,Deutsch;BF Französisch,Mòoré;BI Kirundi,Französisch,Englisch;BN Malaiisch;BO Spanisch,Quechua,Aymara;BY Belarussisch,Russisch;CA Englisch,Französisch;CH Deutsch,Französisch,Italienisch,Rätoromanisch;CN Chinesisch;CV Portugiesisch;CY Griechisch,Türkisch;DZ Arabisch,Berberisch;EC Spanisch;ER Tigrinya,Arabisch,Englisch;FJ Englisch,Fidschi,Hindi;GD Englisch;GI Englisch;GN Französisch;GQ Spanisch,Französisch,Portugiesisch;IE Irisch,Englisch;IQ Arabisch,Kurdisch;JM Englisch;KE Swahili,Englisch;KP Koreanisch;KZ Kasachisch,Russisch;LK Singhalesisch,Tamil;LU Luxemburgisch,Französisch,Deutsch;MA Arabisch,Berberisch;MG Malagasy,Französisch;MK Mazedonisch,Albanisch;ML Bambara;MR Arabisch;MT Maltesisch,Englisch;MU Englisch,Französisch;MW Englisch,Chichewa;MX Spanisch;NE Hausa;NO Norwegisch;PE Spanisch,Quechua,Aymara;PG Englisch,Tok Pisin,Hiri Motu;PH Filipino,Englisch;PK Urdu,Englisch;PW Palauisch,Englisch;RW Kinyarwanda,Englisch,Französisch,Swahili;SC Seychellenkreol,Englisch,Französisch;SD Arabisch,Englisch;SG Englisch,Chinesisch,Malaiisch,Tamil;SL Englisch;SN Französisch;SO Somali,Arabisch;TW Chinesisch;TZ Swahili,Englisch;UG Englisch,Swahili;US Englisch;UY Spanisch;UZ Usbekisch;XK Albanisch,Serbisch;ZA Englisch,Afrikaans,Zulu;ZW Englisch,Shona,Ndebele'''
for x in lf.split(';'):L[x[:2]]=x[3:].split(',')
C=D(list)
for r in R('cont'):C[r['iso']].append(r['n'])
cont={i:C[i][0] for i in N if i in C};cont.update(TR='Asien|Europa',RU='Asien|Europa',KZ='Asien',CY='Europa',GE='Asien',AG='Nordamerika',VE='Südamerika',NA='Afrika')
for i in ('VC','LC','KN','GD','BB','TT','AG','DM','JM','CU','DO','HT','BS'):cont[i]='Nordamerika|K'
print('ohne Kontinent',[i for i in N if i not in cont])
P_=D(set)
for r in R('plug'):P_[r['iso']].add(r['n'])
def plug(i):
    t={x.replace('Stecker-Typ ','').replace('Stecker BS 1363','G').replace('Schuko','F').replace('Eurostecker','C') for x in P_[i]}
    if t and not t-set('CFE') and t&set('FE'):return 'ok'
    if i=='DK' or t&set('FE'):return 'teils'
    if 'C' in t:return 'flach'
    return 'nein' if t else ''
left={i for i in N if X[i]['side'].endswith('Q11920728') and i!='AR'}
EU='BE BG DK DE EE FI FR GR IE IT HR LV LT LU MT NL AT PL PT RO SE SK SI ES CZ HU CY'.split();assert len(EU)==27
em={i:'112' for i in EU+'IS NO LI CH TR ME MC SM AD GE'.split()}
em.update(GB='112|999',US='911',CA='911',AU='000',NZ='111',JP='P110 R119',EG='P122 R123',TH='P191 R1669',TN='P197 R190',RS='P192 R194',MA='P19 R15',AE='P999 R998',BA='P122 R124',MK='P192 R194',AL='P129 R127',UA='P102 R103')
E=D(set)
for r in R('em'):E[r['iso']].update(re.findall(r'\d+',r['t']))
print('Notruf nicht belegt',[(i,v,E[i]) for i,v in em.items() if not set(re.findall(r'\d+',v))<=E[i]])
dat={}
for a,l in dict(der='CH TR UA SK MN CI',dem='IR IQ LB SD SS YE NE TD XK VA SN').items():
    for i in l.split():dat[i]=a+' '+N[i]
dat.update(DO='der Dominikanischen Republik',CF='der Zentralafrikanischen Republik',CD='der Demokratischen Republik Kongo',CG='der Republik Kongo',AE='den Vereinigten Arabischen Emiraten',US='den USA',NL='den Niederlanden',KM='den Komoren',PH='den Philippinen',BS='den Bahamas',MV='den Malediven',SC='den Seychellen',SB='den Salomonen',MH='den Marshallinseln')
auf='MV SC PH BS KM SB MH CU CY MT JM BB'.split()
al=dict(US='vereinigte staaten|amerika|vereinigte staaten von amerika',GB='england|vereinigtes königreich|uk',NL='holland|niederlanden',CZ='tschechei|tschechische republik',CD='kongo|demokratischen republik kongo',CI='cote d ivoire',KR='korea',BY='weissrussland',MK='mazedonien',MM='birma|burma',AE='vae|emirate|arabische emirate|vereinigten arabischen emiraten|vereinigten arabischen emirate',CV='cabo verde|kapverden|kapverdischen inseln',SZ='swasiland',CN='volksrepublik',DO='dom rep|domrep|dominikanischen republik',VA='vatikanstadt|der vatikan',MD='moldawien',PH='philipinen',BD='bangladesh',LK='ceylon',KG='kirgistan',RS='serbien',TL='timor leste',CG='kongo brazzaville',CF='zentralafrikanischen republik',PS='palästinensische gebiete|gazastreifen',KH='kambodia',MV='maladiven',RW='rwanda',KE='kenya',LY='lybien',ZW='zimbabwe',LC='saint lucia|santa lucia',SG='singapore',TH='thaiand',KW='kuweit',SB='salomoninseln',FJ='fiji',ST='sao tome',SY='syrer',BA='bosnien',AG='antigua',TT='trinidad',KN='st kitts',VC='st vincent')
al.pop('SY');al.pop('TH');al.pop('RS')
rows=[]
for i in sorted(N,key=lambda i:N[i]):
    rows.append([i,N[i],al.get(i,''),dat.get(i,''),1 if i in auf else 0,cap[i],note.get(i,''),cur.get(i,('',''))[0],cur.get(i,('',''))[1],X[i]['tel'],int(pop[i]),area[i] if area[i]<10 else round(area[i]),cont[i],'l' if i in left else 'r',plug(i),','.join(L.get(i,[])),em.get(i,''),1 if i in EU else 0])
reg='''Mallorca ES;Ibiza ES;Menorca ES;Teneriffa ES;Gran Canaria ES;Fuerteventura ES;Lanzarote ES;Kreta GR;Rhodos GR;Korfu GR;Kos GR;Santorin GR;Sizilien IT;Sardinien IT;Südtirol IT;Korsika FR;Bali ID;Hawaii US;Florida US;Kalifornien US;Madeira PT;Schottland GB;Wales GB;Nordirland GB;Dubai AE;Sansibar TZ;Phuket TH;Tirol AT;Antalya TR;Istanbul TR;Hurghada EG;Barcelona ES;Venedig IT;Mailand IT;New York US'''
bl='''Baden-Württemberg Stuttgart|Bayern München|Berlin |Brandenburg Potsdam|Bremen Bremen|Hamburg |Hessen Wiesbaden|Mecklenburg-Vorpommern Schwerin|Niedersachsen Hannover|Nordrhein-Westfalen Düsseldorf|Rheinland-Pfalz Mainz|Saarland Saarbrücken|Sachsen Dresden|Sachsen-Anhalt Magdeburg|Schleswig-Holstein Kiel|Thüringen Erfurt'''
ar={r['n'].replace('Freie Hansestadt ',''):float(r['area']) for r in R('bl')}
pb={}
for r in R('bl'):pb.setdefault(r['n'].replace('Freie Hansestadt ',''),set()).add(int(r['pop']))
print({k:sorted(v)[-3:] for k,v in pb.items()})
PB=dict(zip([x.split(' ')[0] for x in bl.split('|')],[11250000,13250000,3690000,2560000,705000,1860000,6280000,1570000,8000000,18030000,4130000,1010000,4040000,2140000,2960000,2100000]))
BL=[[x.split(' ')[0],x.split(' ',1)[1],round(ar[x.split(' ')[0]]),PB[x.split(' ')[0]]] for x in bl.split('|')]
# Kfz
t=open('kfz.wiki',encoding='utf-8').read();K={}
def clean(x):
    x=re.sub(r'<ref.*?(</ref>|/>)','',x,flags=re.S);x=re.sub(r'\[\[(?:[^\]|]*\|)?([^\]]*)\]\]',r'\1',x).replace("'''",'').replace("''",'');x=re.sub(r'<[^>]+>|\{\{[^}]*\}\}','',x);return ' '.join(x.split()).strip()
LAND=[b[0] for b in BL]
for r in re.split(r'\n\|-[^\n]*',t):
    c=[re.sub(r'^\s*(?:(?:row|col)span="?\d+"?|style="[^"]*"|\s)+\|','',x) for x in re.split(r'\n\| ?',r)[1:]]
    m=re.match(r"\s*'''(?:\[\[[^\]|]*\|)?([A-ZÄÖÜ]{1,3})(?:\]\])?'''",c[0]) if c else None
    if not m or len(c)<3:continue
    a=[clean(x) for x in c[1:]];st=[x for x in a if x in LAND]
    if len(a)>=2 and st:
        o=re.sub(r'\s*(/|\().*','',a[1] if a[1] not in LAND else a[0]).replace('Hansestadt ','');o=re.sub(r'^Stadt ','',o)
        o=re.sub(r'[^\W\d_]+',lambda w:w[0][0]+w[0][1:].lower(),o);k0=re.sub(r'^(Stadt|Freie und Hansestadt) ','',a[0].split(',')[0])
        K[m[1]]=[o,'' if o.lower() in a[0].lower() else k0,LAND.index(st[0])]
print(len(K),[(k,K.get(k)) for k in('HN','B','M','S','KA','LB','FN','HH','AIB','ZW','BIN','K')])
json.dump({'l':rows,'r':[x.rsplit(' ',1) for x in reg.split(';')],'b':BL,'k':K},open(__file__.replace('\\','/').rsplit('/automation/',1)[0]+'/app/laender/de.json','w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print(len(open(__file__.replace('\\','/').rsplit('/automation/',1)[0]+'/app/laender/de.json',encoding='utf-8').read()))
