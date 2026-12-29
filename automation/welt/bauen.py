# baut app/welt/<sprache>.json aus den Wikidata-Rohdaten (CC0) - Aufruf: python -X utf8 -I bauen.py ROHORDNER ZIELORDNER LAENDER.json
import json,re,sys,os,collections,unicodedata
R,Z,LAND=sys.argv[1:4];LS='de en el es fr it nl pl pt tr'.split()
J=lambda n:json.load(open(os.path.join(R,n),encoding='utf8'))
E,N,B=J('ent2.json'),J('namen.json'),J('besch.json')
KIND=[('person','p'),('fluss','f'),('berg','b'),('see','s'),('insel','i'),('buch','u'),('bild','g'),('film','m'),('musik','k'),('firma','c')]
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
def sauber(x): return re.sub(r'\s+',' ',x.replace('|',' ').replace(';',',')).strip()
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
rows={l:[] for l in LS};seen=set();zahl=collections.Counter();weg=collections.Counter();info=[]
for datei,k in KIND:
    L=sorted(J('l_%s.json'%datei),key=lambda x:-x[1])
    for q,s in L:
        e=E.get(q)
        if not e or q in seen or q in AUS: continue
        seen.add(q);c=e['c'];lab={l:kurz(sauber(name(e['l'],l) or '')) for l in LS}
        if lab['de'] in NICHT or k in 'uk' and AUSW.search(' '.join([lab['de']]+e['a'].get('de',[]))): weg['aussortiert']+=1;continue
        if k in 'fbsc' and (lab['en'] or lab['de']): lab={l:lab[l] or lab['en'] or lab['de'] for l in LS} # kein eigener Name: der englische
        if not all(lab.values()): weg[k+' Name']+=1;continue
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
            if k in 'ugmk' and not z[0]: ok=False
            out[l]=z
        if not ok: weg[k+' von']+=1;continue
        zahl[k]+=n;info.append((k,q,s,lab,out,e['a']))
# Zweitnamen: Wikidata (höchstens 4), bei Personen der Nachname, wenn er eindeutig ist
for l in LS:
    haupt=collections.defaultdict(set);vor=collections.Counter();nach=collections.defaultdict(list)
    for k,q,s,lab,out,a in info:
        haupt[k].add(norm(lab[l]))
        if k=='p':
            w=lab[l].split()
            if len(w)>1:
                vor[norm(w[0])]+=1
                if not re.match(r'^[IVX]+\.?$',w[-1]) and len(w[-1])>3 and not (w[-1][0].islower()) and not re.search(r'\d',w[-1]): nach[norm(w[-1])].append((s,q))
    gut={}
    for w,v in nach.items():
        v.sort(reverse=True)
        if vor[w]<2 and (len(v)==1 or v[0][0]>=1.4*v[1][0]) and w not in haupt['p']: gut[v[0][1]]=w
    benutzt=collections.defaultdict(set)
    for k,q,s,lab,out,a in info:
        al=[];h=norm(lab[l])
        for x in [lab[l].split()[-1]] if gut.get(q) else []: al.append(sauber(x))
        n=0
        for x in a.get(l,[]):
            x=sauber(x);y=norm(x)
            if n>=(4 if k=='p' else 3) or len(y)<4 or len(x)>45 or y==h or y in haupt[k] or y in benutzt[k] or (k=='p' and (vor[y]>0 or y in nach)) or re.fullmatch(r'[\d ]+',y): continue
            al.append(x);n+=1;benutzt[k].add(y)
        rows[l].append('|'.join([k,lab[l],';'.join(dict.fromkeys(al))]+out[l]))
# von Hand: fehlt in der Wikidata-Liste
KILI=dict(de='Kilimandscharo',en='Mount Kilimanjaro',el='Κιλιμάντζαρο',es='Kilimanjaro',fr='Kilimandjaro',it='Kilimangiaro',nl='Kilimanjaro',pl='Kilimandżaro',pt='Kilimanjaro',tr='Kilimanjaro')
for l in LS: rows[l].append('|'.join(['b',KILI[l],'Kilimandscharo;Kilimanjaro;Kilimandjaro;Klimanjaro','5895',nm('Q924',l) or LN[l]['TZ']]))
zahl['b']+=1
os.makedirs(Z,exist_ok=True)
for l in LS:
    b=json.dumps({'z':rows[l]},ensure_ascii=False,separators=(',',':'));open(os.path.join(Z,l+'.json'),'w',encoding='utf8',newline='\n').write(b);print(l,len(rows[l]),len(b.encode())//1024,'KB')
print('Antworten',dict(zahl),sum(zahl.values()));print('weg',dict(weg))
