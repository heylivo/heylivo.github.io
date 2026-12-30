# baut app/welt/<sprache>.json aus den Wikidata-Rohdaten (CC0) - Aufruf: python -X utf8 -I bauen.py ROHORDNER[,ROHORDNER2] ZIELORDNER LAENDER.json
import json,re,sys,os,collections,unicodedata
R,Z,LAND=sys.argv[1:4];LS='de en el es fr it nl pl pt tr'.split()
import glob
def J(n): # alle Rohordner zusammen
    o=None
    for r in R.split(','):
        for f in sorted(glob.glob(os.path.join(r,n))):
            d=json.load(open(f,encoding='utf8'))
            if o is None: o=d
            elif isinstance(o,list): o+=d
            else:
                for k,v in d.items(): o[k]={**o.get(k,{}),**v} if isinstance(v,dict) and 'l' not in v else v
    return o
E,N,B=J('ent2.json'),J('namen.json'),J('besch.json')
# Einwohner mit Umland, wo die Stadtgrenze viel zu klein ist (Meldung des Nutzers 30.12.2026: "Athen 643.000"). Millionen, gerundet;
# Europa: Eurostat/OECD (https://en.wikipedia.org/wiki/List_of_metropolitan_areas_in_Europe), sonst letzte Volkszählung/Schätzung der Statistikämter
GROSS={a:str(round(float(b)*1e6)) for a,b in (x.rsplit('=',1) for x in '''Athen=3.8|Thessaloniki=1.0|Paris=12|Brüssel=2.5|Lissabon=2.9|Porto=1.7|Kopenhagen=2.0|Barcelona=5.2|Mailand=5.1|Neapel=3.4|Lyon=2.2|Marseille=1.8|Lille=1.5|Bordeaux=1.3|Toulouse=1.4|Manchester=3.3|Liverpool=1.6|Birmingham=3.0|Leeds=2.6|Glasgow=1.8|Zürich=2.0|Frankfurt am Main=2.7|Stuttgart=2.5|Düsseldorf=2.3|München=2.9|Amsterdam=2.5|Rotterdam=1.9|Stockholm=2.3|Oslo=1.3|Helsinki=1.6|Dublin=1.8|Turin=1.8|Valencia=1.8|Madrid=7.0|New York City=19.5|Los Angeles=12.8|San Francisco=4.6|Washington, D.C.=6.3|Boston=4.9|Miami=6.2|Chicago=9.3|Houston=7.5|Philadelphia=6.2|Dallas=8.1|Atlanta=6.3|Seattle=4.0|Detroit=4.3|Las Vegas=2.3|Denver=3.0|Vancouver=2.6|Toronto=6.2|Montreal=4.3|Manila=13.5|Buenos Aires=14|Mexiko-Stadt=21.8|São Paulo=21|Rio de Janeiro=12|Osaka=19|Seoul=26'''.split('|'))};GROSSDA=set()
# übliche Schreibweise statt der alphabetischen Reihenfolge
FORMEL=dict(x.split('=') for x in 'CaH₂O₂=Ca(OH)₂ C₇NH₁₆O₂⁺=C₇H₁₆NO₂⁺ CK₂O₃=K₂CO₃ H₄N⁺=NH₄⁺ CCl₂O=COCl₂ BaO₄S=BaSO₄ O₃S=SO₃ FeO₄S=FeSO₄ BrH=HBr ClHO₃=HClO₃ ClHO=HClO CHN=HCN CHO₃⁻=HCO₃⁻'.split())
KIND=[('person','p'),('fluss','f'),('berg','b'),('see','s'),('insel','i'),('buch','u'),('bild','g'),('film','m'),('musik','k'),('firma','c'),('stadt','o'),('werk*','w'),('lebend','l'),('tier','t'),('spiel','v'),('serie','y'),('band','x'),('klub','q'),('uni','n'),('flug','a'),('mond','z'),('stoff','e'),('schlacht','d'),('album','j')]
LD=os.path.dirname(LAND);LN={l:{x[0]:x[1] for x in json.load(open(os.path.join(LD,l+'.json'),encoding='utf8'))['l']} for l in LS};laender=set(LN['de'].values())
iso={'Q30':'US','Q148':'CN','Q145':'GB','Q237':'VA','Q29999':'NL','Q865':'TW'} # heißen in laender/ anders als bei Wikidata
AUSW=re.compile(r'Evangelium|Testament|Bibel|Brief de|Brief an|Buch (der|des|Genesis|Mose|Hiob)|Psalm|Mose\b|Samuel|Könige|Richter|Prophet|Koran|Sutra|sūtra|Talmud|Tanach|Offenbarung|Apostel|Hoheslied|Kohelet|Sprichwörter|Johannesbrief|Bhagavad|Mahabharata',re.I)
NICHT={'Umar ibn al-Chattab','Alī','Abū Bakr','Uthman ibn Affan','Aischa bint Abi Bakr','Matthäus','al-Ḥusain ibn ʿAlī','Fatima bint Mohammed',"Baha'ullah",'Nanak Dev','Petrus','Paulus von Tarsus','Paulus','Markus','Lukas','Dom','Sylt','Lake Chaubunagungamaug','Lop Nor','Juba','Samara','Narmada','Montecassino','Pilatus','Westsee','Carl’s Jr.','Mykonos','Korfu','Kefalonia','Themse','Amelia Earhart','Victoria','Selena','Titus','8½','Sung Jae-gi','Rafael Orozco Maestre','Es',
'Tschadsee','Urmiasee','Tonle Sap','Kati Thanda–Lake Eyre','Wostoksee','Totes Meer','Amsterdam-Insel','Großer Salzsee','Dongting-See','Yr Wyddfa','St. Martin','Seram','Schiermonnikoog','Terschelling','Neuirland','Fraser River','Rio Araguaia','Internationaler Pakt über wirtschaftliche, soziale und kulturelle Rechte','Übereinkommen zur Beseitigung jeder Form von Diskriminierung der Frau','Seligpreisung','Buch Mormon','Alexander I.','Ruhnama','Te Deum','Stabat mater','Grundgesetz für die Bundesrepublik Deutschland','Nestorchronik','Eid des Hippokrates','Selbstporträt','Die Steinklopfer','Das letzte Abendmahl','5. Sinfonie','9. Sinfonie','Requiem',
'Tata Motors','AT&T','Bugatti Automobiles S.A.S.','Lamborghini','Chanel','Rolls-Royce Motor Cars','British Airways','Shell plc','Singapore Airlines','ExxonMobil','Mercedes-Benz Group','Jaguar Cars','Dell','PepsiCo','Intel','Alfa Romeo','Bank of America','Land Rover','Stellantis North America','Sony Music','Volkswagen AG','Jeep','Yandex','Box Office Mojo','Oppo Electronics','Alexa Internet','Universal Music Group','Major League Soccer','HSBC','Bank of England','Volvo'}
GEB=re.compile(r'Historic Site|Monument|Museum|museum|Hospital|hospital|Klinik|Clinic|krankenhaus|House|Palace|Palast|Manor|The Mount|Ozean|Ocean|Hotel|Villa|Gefängnis|Prison|Airport|Flughafen|Theater|Theatre|Kloster|Universität|University|Sanatorium|Castle|Schloss|Konzentrationslager|Medical|Centre|Center|haus\b|bunker|Subura|Palatin') # Gebäude statt Ort
NURJAHR={'El Greco','Christopher Marlowe','Abdullah ibn Abd al-Aziz','Jan Vermeer'}
OHNEJAHR={'Anabasis','König Salomos Schatzkammer','Der Meister und Margarita','De bello Gallico','Gesta Danorum','La Celestina'}
ERSATZ={'Q3044768':'Q19675','Q25845794':'Q190804'} # Abteilung -> Museum
AUS=set('Q302 Q9458 Q9077 Q9181 Q345 Q33923 Q9200'.split()) # Religionsgründer: Lebensdaten umstritten, eigene Einträge im Katalog
def sauber(x): return re.sub(r'\s+',' ',x.replace('|',' ').replace(';',',')).replace(' ,',',').strip()
FREMD=re.compile('[\u0400-\u06ff\u3000-\u9fff\uac00-\ud7af]') # andere Schrift: dann der englische Name
TITEL={'SKD':'Κρατικές Συλλογές Τέχνης της Δρέσδης','Κατάλογος έργων της Österreichische Galerie Belvedere':'Μπελβεντέρε (Βιέννη)'}
def name(d,l):
    x=d.get(l) or d.get('mul')
    return TITEL.get(x,x) if not x or not FREMD.search(x) else d.get('en')
def kurz(x): return re.sub(r' or$','',re.split(r'(?<=\w)!?(?::| [–-]) ',x)[0]) if len(x.split())>9 else x # sehr lange Titel ohne Untertitel
def nm(q,l): return LN[l].get(iso.get(q)) or sauber(name(N.get(q,{}),l) or '') or None
def norm(t):
    t=t.lower().replace('ß','ss').replace('ł','l').replace('ı','i').replace('ς','σ');t=''.join(c for c in unicodedata.normalize('NFD',t) if not unicodedata.combining(c));return re.sub(r'[^\w]+',' ',t).strip()
UM={'P2043':{'SI':.001},'P2046':{'SI':1e-6},'P2044':{'SI':1},'P2048':{'SI':1}}
def wert(c,p):
    v=[x[0]*UM[p][x[1]] for x in c.get(p,[]) if isinstance(x,list) and x[1] in UM[p]]
    if not v or min(v)<=0 or max(v)/min(v)>1.06: return ''
    v=sorted(v)[len(v)//2];return ('%d'%round(v)) if v>=100 else ('%.1f'%v).rstrip('0').rstrip('.')
def zeit(x):
    t,pr,cal=x;m=re.match(r'([+-]\d+)-(\d\d)-(\d\d)',t)
    if not m or pr<9: return None
    y=int(m[1]);y=y-1 if y<=0 else y # Jahr 0 gibt es nicht
    return '%d-%s-%s'%(y,m[2],m[3]) if pr==11 else str(y)
def tag(c,p):
    v=[z for z in map(zeit,c.get(p,[])) if z]
    if not v or len(v)<len(c.get(p,[])): return ''
    y={re.match(r'-?\d+',z)[0] for z in v}
    if len(y)>1: return ''
    j=int(next(iter(y)))
    if j<1300 and p=='P569' or j<0 and not any(z.startswith('-44-03-15') for z in v): return y.pop() # Tag nur, wo er gesichert ist
    g=[z for z in v if re.search(r'\d-\d\d-\d\d$',z)];return g[0] if len(set(g))==1 else y.pop()
def erst(c,*ps):
    for p in ps:
        v=[int(re.match(r'-?\d+',z)[0]) for z in map(zeit,c.get(p,[])) if z]
        if v: return str(min(v))
    return ''
def leute(c,p,n=3):
    v=list(dict.fromkeys(ERSATZ.get(x,x) for x in c.get(p,[]) if isinstance(x,str)))
    if 'Q2793' in v: v=['Q2793'] # Brüder Grimm nicht doppelt
    if any(re.search('überliefert|gemeinfrei|anonym|verschiedene|unbekannt|Volkslied|Natan|^Gad$|Vyasa',N.get(x,{}).get('de','')) for x in v): return []
    return v if 0<len(v)<=n else []
MIN=dict(flug=38,spiel=36,mond=60,klub=68,band=60,werk=45,tier=80,schlacht=48,album=42,stoff=55,uni=48,firma=50,stadt=100,film=54,person=84,lebend=90,insel=46,berg=30,see=36) # so viele Wikipedia-Sprachen mindestens (Runde 2)
MIN3=dict(flug=28,spiel=24,mond=60,klub=45,band=38,werk=30,tier=52,schlacht=36,album=27,stoff=46,uni=35,firma=34,stadt=63,film=35,person=54,lebend=64,insel=32,berg=22,see=25,fluss=28,buch=20,bild=15,musik=13,serie=30)
RUNDE1={x[0] for f in glob.glob(os.path.join(R.split(',')[0],'l_*.json')) for x in json.load(open(f))}
DREI=len(R.split(','))>2;RUNDE2={x[0] for r in R.split(',')[:2] for f in glob.glob(os.path.join(r,'l_*.json')) for x in json.load(open(f))};SP={}
NICHT|={'Autonome Region Kurdistan','Groß-London','US-amerikanischer Angriff auf Kuba 2026','Trojanischer Krieg','Bartholomäusnacht','Grabenschlacht','Schlacht von Karbala','Schlacht um Iwojima','Siebter Kreuzzug','Februarrevolution 1848','Tian’anmen-Massaker','Schlacht auf dem Amselfeld','Operation Neptune','Schlacht an der Marne','Schlacht an der Somme','Kaukasuskrieg','Muslimische Eroberung der Iberischen Halbinsel','Monopoly','Tetris','0 A.D.','Universität Complutense Madrid','Georg-August-Universität Göttingen','Humboldt-Universität zu Berlin','Universität von Edinburgh','Universität Barcelona','Universität Mailand','Trinity College','Tempel-Institut','KZ Auschwitz'}
SN={};[SN.setdefault(E[q]['l'].get('de'),q) for q,_ in sorted(J('l_stadt.json'),key=lambda x:-x[1]) if q in E]
ORT={'Kolosseum':'Rom','Palatin':'Rom','Galleria Borghese':'Rom','Sydney Opera House':'Sydney','Cheops-Pyramide':'Gizeh','Platonische Akademie':'Athen','Erechtheion':'Athen','Panathinaiko-Stadion':'Athen','Hawa Mahal':'Jaipur','Venus von Milo':'Paris','Nike von Samothrake':'Paris','Goodison Park':'Liverpool','Celtic Park':'Glasgow','Hampden Park':'Glasgow','Edinburgh Castle':'Edinburgh','Kapstadt-Stadion':'Kapstadt','Taksim-Platz':'Istanbul','Parken':'Kopenhagen','India Gate':'Delhi','Estadio Centenario':'Montevideo','Melbourne Cricket Ground':'Melbourne','Ellis-Park-Stadion':'Johannesburg','Ashmolean Museum':'Oxford'}
NICHT|={'The Band','Roosevelt Island','Camelot','Krim-Brücke','Freie Hansestadt Bremen','Westfluss','FC Turin','LEGO','Molde','britische Monarchie','Pariser Kommune','ByteDance','Hulu','Vivendi','Groupe PSA','Berkshire Hathaway','Yamaha Corporation','Bundesregierung von Indien','Orange','Nikola-Tesla-Flughafen Belgrad','Zentralstadion','CSA Czech Airlines','Evangelische-lutherische Kirche','Rote Khmer','FIFA','Leiterspiel','Kraftwerk','Slipknot','Coldplay','The Smiths','Bee Gees','Foo Fighters','FC Brentford','Morgan Stanley','Ahmadiyya'}
OHNEAUF={'Notre-Dame de Paris','Kolosseum','Verbotene Stadt','Palazzo Pitti','Engelsburg','Hofburg','Karlsbrücke','Hampton Court Palace','Red Bull Arena','Estádio Nacional de Brasília Mané Garrincha','Veitsdom','Nationalstadion','Großer Palast','Kathedrale von Reims','Kathedrale von Rouen','Kathedrale von Chartres','St. James’s Park','Nowodewitschi-Friedhof','Mauna-Kea-Observatorium','Pergamonmuseum','Melilla la Vieja','Panthéon','Kolomenskoje','Parlamentspalast','Merkur Spiel-Arena','Hallgrímskirkja','Friedensdenkmal in Hiroshima','Konstantinsbogen','Globe Theatre','St. James’s Palace','Große Moschee von Djenné','Schloss Caserta','Santa Croce','Frauenkirche, München','Mosteiro da Batalha','Katakomben von Paris'}
OHNEEW={'Kuala Lumpur','Mumbai','Đà Nẵng','Delhi','Hyderabad'}
C2=J('ct2.json') or {}
def einj(c,p): # nur ein eindeutiges Jahr
    y={zeit(x) and re.match(r'-?\d+',zeit(x))[0] for x in c.get(p,[])};return y.pop() if len(y)==1 and None not in y else ''
RL={'Q211005':1,'Q719675':2,'Q278113':3,'Q96377276':4,'Q11394':4,'Q219127':5,'Q239509':6,'Q237350':7}
STRAF=re.compile(r'krimin|terror|mörder|verbrech|attent|vergewalt|sexual|straftät|drogen|kartell|criminal|murder|offender|convict|drug lord|assassin|kidnap|porn|rapist|hacker|shooter',re.I)
def einw(c):
    v=[x for x in c.get('EW',[]) if x[1][:4].isdigit() and int(x[1][:4])>=2012 and x[0]>=1]
    if not v: return ['','']
    j=max(x[1] for x in v);w=[x[0] for x in v if x[1]==j]
    if max(w)>1.3*min(w): return ['','']
    w=w[0];g=10000 if w>=1e6 else 1000 if w>=20000 else 100 if w>=2000 else 10;return ['%d'%(round(w/g)*g),j[:4]]
def stadt(c,q=''): # größte bekannte Stadt darüber
    v=sorted(c.get('CT',[]),reverse=True);return v[0][1] if v else C2.get(q,'')
FL=set();rows={l:[] for l in LS};rows2={l:[] for l in LS};seen=set();zahl=collections.Counter();zneu=collections.Counter();weg=collections.Counter();info=[]
for datei,k in KIND:
    L=sorted(J('l_%s.json'%datei),key=lambda x:-x[1])
    for q,s in L:
        e=E.get(q)
        if not e or q in seen or q in AUS: continue
        seen.add(q);c=e['c'];lab={l:kurz(sauber(name(e['l'],l) or '')) for l in LS}
        A=re.sub(r'^l_|\d*$','',datei).strip('*');neu=DREI and q not in RUNDE1 and (q not in RUNDE2 or s<MIN.get(A,0));SP[q]=neu
        if q not in RUNDE1 and s<(MIN3 if DREI else MIN).get(A,0): weg['selten']+=1;continue
        lab={l:re.sub(r'^\(\d+\) ?','',v) or v for l,v in lab.items()} # "(4) Vesta"
        if lab['de'] in NICHT or k in 'uk' and AUSW.search(' '.join([lab['de']]+e['a'].get('de',[]))): weg['aussortiert']+=1;continue
        if k in 'fbscnqvxyjwa' and (lab['en'] or lab['de']): lab={l:lab[l] or lab['en'] or lab['de'] for l in LS} # kein eigener Name: der englische
        if k in 'to' and not lab['de']: weg[k+' Name']+=1;continue
        if not all(lab.values()) and k!='t': weg[k+' Name']+=1;continue
        ld=[x for x in c.get('P17',[]) if N.get(x,{}).get('de') in laender or x in iso];ld=list(dict.fromkeys(ld));ld=ld if len(ld)<=10 else []
        if k=='p':
            g,t=tag(c,'P569'),tag(c,'P570')
            if not t and not g: weg['p Datum']+=1;continue
            if not t or int(re.match(r'-?\d+',t)[0])>=2025: weg['p neu']+=1;continue # frische Todesmeldungen können falsch sein
            if lab['de'] in NURJAHR: g=re.match(r'-?\d+',g)[0] # Geburtstag nicht gesichert
            if g and t:
                a=int(re.match(r'-?\d+',t)[0])-int(re.match(r'-?\d+',g)[0])
                if not 0<a<=122: weg['p Alter']+=1;continue
            if q=='Q935': g='1643-01-04' # Newton: beide Tage nach heutigem Kalender
            ort=lambda p:[x for x in c.get(p,[]) if not GEB.search(N.get(x,{}).get('de','')+' '+N.get(x,{}).get('en',''))]
            o1=ort('P19');o2=ort('P20');f=[g,o1 if g and len(o1)==1 else '',t,o2 if t and len(o2)==1 else '','D'];n=2 if g and t else 1
        elif k=='f': f=[wert(c,'P2043'),leute(c,'P403',1),ld];n=bool(f[0])+bool(f[1])
        elif k=='b': f=[wert(c,'P2044'),ld];n=bool(f[0])
        elif k in 'si': f=[wert(c,'P2046'),ld];n=bool(f[0])
        elif k=='u': y=erst(c,'P577');f=[leute(c,'P50'),y if y and int(y)>1400 and lab['de'] not in OHNEJAHR else ''];n=bool(f[0])
        elif k=='g': f=[leute(c,'P170',2),leute(c,'P195',1) or leute(c,'P276',1)];n=bool(f[0])+bool(f[1])
        elif k=='m': f=[leute(c,'P57'),erst(c,'P577')];n=bool(f[0])+bool(f[1])
        elif k=='k': f=[leute(c,'P86'),''];n=bool(f[0])
        elif k=='h': f=[wert(c,'P2048'),'',ld];n=bool(f[0])
        elif k=='c':
            y={zeit(x) and re.match(r'-?\d+',zeit(x))[0] for x in c.get('P571',[])};f=[y.pop() if len(y)==1 and None not in y else '','',leute(c,'P112',4)];n=bool(f[0])+bool(f[2])
            if q not in RUNDE1 and ('Q20' in c.get('P17',[]) and not f[2] or re.match('Provinz |Gemeinde ',lab['de'])): n=0 # Orte in Norwegen, keine Firmen
        elif k=='o':
            f=[ld[:3] if len(ld)==1 else [],*(['',''] if lab['de'] in OHNEEW else einw(c)),leute(c,'P206',4)];n=bool(f[0])+bool(f[1])+bool(f[3])
            if lab['de'] in laender or not f[0]: n=0
            if lab['de']=='Brüssel': f[1:3]=['1260000','2025'] # Region Brüssel-Hauptstadt, nicht nur die kleine Stadt Brüssel
            if lab['de'] in GROSS: GROSSDA.add(lab['de']);f.append(GROSS[lab['de']])
        elif k=='w':
            o=SN.get(ORT.get(lab['de'],'-')) or stadt(c,q)
            f=[([o] if o and o!=q else [])+(ld if len(ld)==1 and o!='Q1218' else []),'' if lab['de'] in OHNEAUF else einj(c,'P1619'),leute(c,'P84')];n=bool(f[0])+bool(f[1])+bool(f[2])
        elif k=='l':
            g=tag(c,'P569');b=' '.join(B.get(q,{}).get(x,'') for x in ('de','en'))
            if STRAF.search(b) or not re.search(r'-\d\d-\d\d$',g) or not 1915<int(g[:4])<2008: weg['l']+=1;continue
            o1=[x for x in c.get('P19',[]) if not GEB.search(N.get(x,{}).get('de','')+' '+N.get(x,{}).get('en',''))]
            f=[g,o1 if len(o1)==1 else '','','','' if 'Q82955' in c.get('P106',[]) or re.search('Politik|politic|President|Präsident|König|Queen|King|Prin[cz]|Papst|Pope|Kardinal',b) else 'D'];n=2+(f[4]=='D')
        elif k=='t': r=[RL[x] for x in c.get('P141',[]) if x in RL];f=[(c.get('P225') or [''])[0],str(r[0]) if len(r)==1 else ''];n=bool(f[0])+bool(f[1])
        elif k=='v': f=[leute(c,'P178'),erst(c,'P577')];n=bool(f[0])+bool(f[1])
        elif k=='y': f=[erst(c,'P580') or erst(c,'P577'),ld];n=bool(f[0])
        elif k=='x': o=leute(c,'P740',1);x=[y for y in c.get('P495',[]) if N.get(y,{}).get('de') in laender or y in iso];f=[einj(c,'P571'),o+(x if len(x)==1 and nm(x[0],'de')!=(nm(o[0],'de') if o else '') else [])];n=bool(f[0])+bool(f[1])
        elif k=='q': o=leute(c,'P159',1);f=[einj(c,'P571'),leute(c,'P115',1),o or ([stadt(c,q)] if stadt(c,q) else [])];n=sum(map(bool,f))
        elif k=='n': o=stadt(c,q);f=[einj(c,'P571'),([o] if o else [])+(ld if len(ld)==1 else [])];n=bool(f[0])+bool(f[1])
        elif k=='a':
            o=leute(c,'P931',1) or ([stadt(c,q)] if stadt(c,q) else []);i=c.get('P238',[]);f=[o+(ld if len(ld)==1 else []),i[0] if len(i)==1 else ''];n=bool(f[0])+bool(f[1])
            if f[1]: e['a']={l:[f[1]]+e['a'].get(l,[]) for l in LS}
        elif k=='z': f=[leute(c,'P61'),einj(c,'P575')];n=bool(f[0])+bool(f[1])
        elif k=='e': x=c.get('P274',[]);f=[FORMEL.get(x[0],x[0]) if len(x)==1 else ''];n=bool(f[0])
        elif k=='d':
            g,a,b=tag(c,'P585'),tag(c,'P580'),tag(c,'P582');f=[a or g,b if a else '',leute(c,'P276',1)];n=bool(f[0]) and 1+bool(f[2])
            if f[0] and int(re.match(r'-?\d+',f[0])[0])>2012: n=0 # Neues ist nicht gesichert
            if a and not b: n=0 # dauert noch an oder Ende unklar
        elif k=='j': f=[leute(c,'P175'),erst(c,'P577')];n=bool(f[0])+bool(f[1])
        if k in 'vyjm' and n:
            i=0 if k=='y' else 1
            if f[i] and int(f[i])>=2026: f[i]='';n-=1 # angekündigt
        if not n: weg[k+' Wert']+=1;continue
        if k in 'si' and lab['de'] in laender: weg['Land']+=1;continue
        out={};ok=True
        for l in LS:
            z=[]
            for x in f:
                if isinstance(x,list): x=', '.join(filter(None,(nm(i,l) for i in x))) if all(nm(i,l) for i in x) else ''
                elif x=='D':
                    x=sauber(B.get(q,{}).get(l,''));x=re.sub(r'\s*[\(\[][^()\[\]]*\d[^()\[\]]*[\)\]]','',x).strip(' ,.');x=re.sub(r' +,',',',x);x=x if 5<len(x)<=120 and not re.search(r'\d{3,4}\s*[-–]\s*\d{3,4}|https?:|wiki',x,re.I) else ''
                z.append(x)
            if k in 'ugmkoe' and not z[0]: ok=False
            out[l]=z
        if not ok: weg[k+' von']+=1;continue
        if k=='w' and len(lab['de'])>62: continue
        if k=='f': # "Rio Colorado" neben "Colorado": der bekanntere bleibt
            z={(l,re.sub(r'^(rio|fiume|riviere|river|rzeka) ','',norm(v))) for l,v in lab.items()}
            if z&FL: weg['f doppelt']+=1;continue
            FL|=z
        zahl[k]+=n;zneu[k]+=n if SP.get(q) else 0;info.append((k,q,s,lab,out,e['a']))
# Zweitnamen: Wikidata (höchstens 4), bei Personen der Nachname, wenn er eindeutig ist
for l in LS:
    haupt=collections.defaultdict(set);vor=collections.Counter();nach=collections.defaultdict(list)
    for k,q,s,lab,out,a in info:
        haupt[k].add(norm(lab[l]))
        if k in 'pl':
            w=lab[l].split()
            if len(w)>1:
                vor[norm(w[0])]+=1
                if not re.match(r'^[IVX]+\.?$',w[-1]) and len(w[-1])>3 and not (w[-1][0].islower()) and not re.search(r'\d',w[-1]): nach[norm(w[-1])].append((s,q))
    gut={}
    leb={q for k,q,*_ in info if k=='l'}
    for w,v in nach.items():
        v.sort(reverse=True)
        if vor[w]<2 and (len(v)==1 or v[0][0]>=1.4*v[1][0]) and w not in haupt['p'] and not (v[0][1] in leb and (vor[w] or v[0][0]<110)): gut[v[0][1]]=w
    benutzt=collections.defaultdict(set);stadtda=set()
    for k,q,s,lab,out,a in info:
        al=[];h=norm(lab[l])
        for x in [lab[l].split()[-1]] if gut.get(q) else []: al.append(sauber(x))
        m=re.match(r'(?:Museo del|Museu do|Musée du|Μουσείο του) ([^\W\d]{5,})$',lab[l]) or l=='tr' and re.match(r'([^\W\d]{5,}) Müzesi$',lab[l])
        if k=='w' and m: al.append(m[1]) # "Museo del Louvre"
        n=0
        for x in sorted(a.get(l,[]),key=len) if k=='q' else a.get(l,[]): # Vereine: kurze Namen zuerst ("Benfica")
            x=sauber(x);y=norm(x)
            if k=='l' and (not set(y.split())&set(h.split()) or re.search(r'[",(]|Präsident|President',x)): continue # keine Spitznamen
            if n>=(5 if k=='q' else 4 if k in 'pla' else 3) or len(y)<(3 if k=='a' else 4) or len(x)>45 or y==h or y in haupt[k] or y in benutzt[k] or (k in 'pl' and (vor[y]>0 or y in nach or k=='l' and ' ' not in y)) or re.fullmatch(r'[\d ]+',y): continue
            al.append(x);n+=1;benutzt[k].add(y)
        if k=='o':
            y=(norm(lab[l]),out[l][0])
            if y in stadtda: continue # Stadt und Landkreis mit gleichem Namen
            stadtda.add(y)
        if k=='l' and ' ' not in lab[l] and vor[norm(lab[l])]: continue # Prinz "William"
        if k=='t' and (not lab[l] or norm(lab[l])==norm(out[l][0])): continue # kein deutscher ... Tiername
        (rows2 if SP.get(q) else rows)[l].append('|'.join([k,lab[l],';'.join(list(dict.fromkeys(al))[:2 if SP.get(q) else 9])]+out[l]))
# Runde 3: gleicher Name (auch ohne Artikel) wie ein bekannterer Eintrag -> der neue entfällt in dieser Sprache
ART0=re.compile(r"^(der|die|das|the|el|la|los|las|le|les|l|il|lo|i|gli|un|una|de|het|o|a|os|as|ο|η|το|οι|τα|τησ|του|των) ")
WO=set('fbsgowxqnadi')
def gruppe(k): return 'W' if k in WO else 'P' if k in 'pl' else 'Y' if k in 'ukmjv' else k
for l in LS:
    da=collections.defaultdict(set)
    def alle(z):
        c=z.split('|');return c[0],[ART0.sub('',norm(re.sub(r' \(.*?\)','',x))) for x in [c[1]]+c[2].split(';') if x]
    for z in rows[l]:
        k,n=alle(z);da[gruppe(k)]|=set(n)
    gut3=[]
    for z in rows2[l]:
        k,n=alle(z);g=gruppe(k)
        if not n or n[0] in da[g] or k in 'pl' and ' ' not in n[0] or len(n[0])<2: weg['Name vergeben '+l]+=1;continue
        c=z.split('|');c[2]=';'.join(x for x in c[2].split(';') if x and ART0.sub('',norm(x)) not in da[g] and not (k in 'pl' and ' ' not in norm(x)));da[g]|=set(alle('|'.join(c))[1]);gut3.append('|'.join(c))
    rows2[l]=gut3
# von Hand: fehlt in der Wikidata-Liste
KILI=dict(de='Kilimandscharo',en='Mount Kilimanjaro',el='Κιλιμάντζαρο',es='Kilimanjaro',fr='Kilimandjaro',it='Kilimangiaro',nl='Kilimanjaro',pl='Kilimandżaro',pt='Kilimanjaro',tr='Kilimanjaro')
for l in LS: rows[l].append('|'.join(['b',KILI[l],'Kilimandscharo;Kilimanjaro;Kilimandjaro;Klimanjaro','5895',nm('Q924',l) or LN[l]['TZ']]))
for l in LS: rows[l].append('c|Lego|The Lego Group;Lego Group|1932||Ole Kirk Christiansen')
zahl['b']+=1;zahl['c']+=2
# größte Stadt | längster Fluss | höchster Berg je Land: von Hand ausgewählt, Namen und Werte aus den Daten
SUP='''Österreich|Wien|Donau|Großglockner
Schweiz|Zürich|Rhein|Dufourspitze
Frankreich|Paris|Loire|Mont Blanc
Italien|Rom|Po|Mont Blanc
Spanien|Madrid|Tajo|Teide
Portugal|Lissabon|Tajo|Ponta do Pico
Griechenland|Athen||Berg Olymp
Türkei|Istanbul|Kızılırmak|Ararat
Polen|Warschau|Weichsel|Rysy
Deutschland|Berlin|Rhein|Zugspitze
Großbritannien|London|River Severn|Ben Nevis
Irland|Dublin|Shannon|Carrantuohill
USA|New York City|Missouri|Denali
Kanada|Toronto|Mackenzie River|Mount Logan
Mexiko|Mexiko-Stadt|Rio Grande|Citlaltépetl
Brasilien|São Paulo|Amazonas|Pico da Neblina
Argentinien|Buenos Aires|Rio Paraná|Aconcagua
Chile|Santiago de Chile||Nevado Ojos del Salado
Peru|Lima||Huascarán
Kolumbien|Bogotá|Río Magdalena|Pico Cristóbal Colón
Australien|Sydney|Murray River|Mount Kosciuszko
Neuseeland|Auckland|Waikato River|Mount Cook
Japan|Tokio|Shinano|Fuji
China|Shanghai|Jangtsekiang|Mount Everest
Indien|||Kangchendzönga
Nepal|Kathmandu||Mount Everest
Pakistan|Karatschi|Indus|K2
Russland|Moskau||Elbrus
Ukraine|Kiew|Dnipro|Howerla
Schweden|Stockholm||Kebnekaise
Norwegen|Oslo|Glomma|Galdhøpiggen
Finnland|Helsinki|Kemijoki|
Dänemark|Kopenhagen||
Tschechien|Prag|Moldau|Schneekoppe
Ungarn|Budapest||
Rumänien|Bukarest||Moldoveanu
Bulgarien|Sofia||Musala
Kroatien|Zagreb|Save|
Serbien|Belgrad||
Slowenien|Ljubljana||Triglav
Slowakei|Bratislava||Gerlsdorfer Spitze
Albanien|Tirana||Korab
Ägypten|Kairo|Nil|Dschabal Katrin
Marokko|Casablanca||Tubqal
Südafrika|Johannesburg|Oranje|
Kenia|Nairobi||Mount-Kenya-Massiv
Tansania|Daressalam||Kilimandscharo
Nigeria|Lagos|Niger|
Äthiopien|Addis Abeba||Ras Daschän
Island|Reykjavík||
Thailand|Bangkok||Doi Inthanon
Vietnam|Ho-Chi-Minh-Stadt||Fansipan
Indonesien|Jakarta||Carstensz-Pyramide
Iran|Teheran||
Armenien|Jerewan||
Georgien|Tiflis||Schchara
Südkorea|Seoul||
Estland|Tallinn||
Lettland|Riga||
Litauen|Vilnius||
Kuba|Havanna||Pico Turquino'''
KONT={'Afrika':('Nil','Kilimandscharo'),'Europa':('Wolga','Elbrus'),'Asien':('Jangtsekiang','Mount Everest'),'Südamerika':('Amazonas','Aconcagua'),'Nordamerika':('Missouri','Denali'),'Ozeanien':None}
KN=dict(Afrika='Africa Αφρική África Afrique Africa Afrika Afryka África Afrika',Europa='Europe Ευρώπη Europa Europe Europa Europa Europa Europa Avrupa',Asien='Asia Ασία Asia Asie Asia Azië Azja Ásia Asya')
KN={k:dict(zip('en el es fr it nl pl pt tr'.split(),v.split()),de=k) for k,v in KN.items()}
KN['Südamerika']=dict(de='Südamerika',en='South America',el='Νότια Αμερική',es='América del Sur',fr='Amérique du Sud',it='Sudamerica',nl='Zuid-Amerika',pl='Ameryka Południowa',pt='América do Sul',tr='Güney Amerika')
KN['Nordamerika']=dict(de='Nordamerika',en='North America',el='Βόρεια Αμερική',es='América del Norte',fr='Amérique du Nord',it='Nordamerica',nl='Noord-Amerika',pl='Ameryka Północna',pt='América do Norte',tr='Kuzey Amerika')
finde=collections.defaultdict(list)
for k,q,s,lab,out,a in info:
    if k in 'ofb': finde[k,lab['de']].append((s,lab,out))
code={v:k for k,v in LN['de'].items()};sup={l:[] for l in LS}
def such(k,n):
    if not n: return None
    v=sorted(finde[k,n],key=lambda x:-x[0])
    if not v:
        if n=='Kilimandscharo': return (0,KILI,{l:['5895',''] for l in LS})
        print('fehlt',k,n);return None
    return v[0]
print('Großraum fehlt:',set(GROSS)-GROSSDA)
for z in SUP.split('\n')+[k+'||'+'|'.join(v) for k,v in KONT.items() if v]:
    land,*w=z.split('|');e=[such(k,n) for k,n in zip('ofb',w)]
    if land not in code and land not in KN: print('Land?',land);continue
    for l in LS: sup[l].append([KN[land][l] if land in KN else LN[l][code[land]]]+sum([[x[1][l],(x[2][l][1] if i==0 else x[2][l][0])] if x else ['',''] for i,x in enumerate(e)],[])+(e[0][2][l][4:5] if e[0] else []))
# von Hand ergänzt (30.12.2026, Wikidata Q28860866 und Q11764394): in der Liste der bekannten Namen nicht enthalten
for l in LS:
    if not any('Jetten' in x or 'Γέτεν' in x for x in rows[l]): rows[l]+=['l|Ρομπ Γέτεν|Γέτεν|1987-03-25|Βέχελ|||','l|Λουίς Μοντενέγκρο||1973-02-16|Πόρτο|||'] if l=='el' else ['l|Rob Jetten|Jetten|1987-03-25|Veghel|||','l|Luís Montenegro||1973-02-16|'+('Oporto' if l=='es' else 'Porto')+'|||']
os.makedirs(Z,exist_ok=True)
for l in LS:
    b=json.dumps({'z':rows[l]},ensure_ascii=False,separators=(',',':'));open(os.path.join(Z,l+'.json'),'w',encoding='utf8',newline='\n').write(b);print(l,len(rows[l]),len(b.encode())//1024,'KB',end=' ')
    if DREI: b=json.dumps({'z':rows2[l],'s':sup[l]},ensure_ascii=False,separators=(',',':'));open(os.path.join(Z,l+'2.json'),'w',encoding='utf8',newline='\n').write(b);print('+',len(rows2[l]),len(b.encode())//1024,'KB',end='')
    print()
print('Antworten',dict(zahl),sum(zahl.values()));print('davon neu',dict(zneu),sum(zneu.values()));print('weg',dict(weg))
