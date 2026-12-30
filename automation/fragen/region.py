# Baut app/region/<sprache>.json: python -X utf8 automation/fragen/region.py ORDNER   (ORDNER mit roh2.json und namen.json aus Wikidata, CC0)
# r: [Name, [andere Namen], Land, Art, Hauptstadt, 1 = so heißt auch eine Stadt oder ein Land, Fläche km²]  c: [US-Stadt, Nummer in r]  o: [Land, 1 = vermutlich, [Namen]] aus herkunft.txt
import json, os, re, sys, unicodedata
H = os.path.dirname(os.path.abspath(__file__)); W = sys.argv[1]; LS = 'de en el es fr it nl pl pt tr'.split()
D = json.load(open(W + '/roh2.json')); N = json.load(open(W + '/namen.json', encoding='utf8'))
ART = {'US': 's', 'DE': 'b', 'AT': 'b', 'CH': 'c', 'CA': 'p', 'CA2': 'y', 'AUS': 's', 'AU2': 'y', 'ES': 'a', 'IT': 'r', 'GR': 'r', 'FR': 'r', 'NL': 'p', 'PL': 'w', 'PT': 'd', 'TR': 'p', 'BR': 's', 'MX': 's', 'IND': 's', 'JP': 'f', 'BE': 'p', 'GB': 'l'}
CC = {'CA2': 'CA', 'AU2': 'AU', 'AUS': 'AU', 'IND': 'IN'}
NICHT = {'Q61', 'Q119158', 'Q5823', 'Q5831'}
WEG = {'Saguenay–Lac-Saint-Jean', 'Jervis Bay Territory', 'Ryukyu Prefecture', 'Ryukyu', 'Ryūkyū', 'Région Grand Est', 'Tōkyō-to'}
GR = 'Attica=Αττική;Central Macedonia=Κεντρική Μακεδονία;Western Macedonia=Δυτική Μακεδονία;Eastern Macedonia and Thrace=Ανατολική Μακεδονία και Θράκη;Epirus=Ήπειρος;Thessaly=Θεσσαλία;Ionian Islands=Ιόνια Νησιά;Western Greece=Δυτική Ελλάδα;Central Greece=Στερεά Ελλάδα;Peloponnese=Πελοπόννησος;North Aegean=Βόρειο Αιγαίο;South Aegean=Νότιο Αιγαίο;Crete=Κρήτη'
def norm(t):
    t = unicodedata.normalize('NFD', t.lower().replace('ı', 'i').replace('ł', 'l').replace('ß', 'ss')); t = re.sub('[\u0300-\u036f]', '', t).replace('ς', 'σ')
    return re.sub('[^a-z0-9α-ω]+', ' ', t).strip()
TYP = {'de': r'(?:Kanton|Provinz|Region|Autonome Gemeinschaft|Gemeinschaft|Präfektur|Woiwodschaft|Distrikt|Bundesstaat|Fürstentum)', 'en': r'(?:Canton of|Province of|Region of|Community of|State of|Principality of|Autonomous|District|Province|Prefecture|Voivodeship|Region|Region of|Regional Unit)',
  'el': r'(?:Καντόνι(?: της| του| των)?|Επαρχία(?: της| του)?|Περιφέρεια(?: της| του| των)?|Αυτόνομη Κοινότητα(?: της| του| των)?|Κοινότητα(?: της| του)?|Νομός|Νομαρχία|Βοεβοδάτο(?: της| του)?|Πολιτεία(?: της| του)?|Κρατίδιο(?: της| του)?|Διοικητική Περιφέρεια)',
  'es': r'(?:Cantón (?:de|del)|Provincia (?:de|del)|Región (?:de|del)|Comunidad de|Comunidad Foral de|Principado de|Prefectura de|Voivodato de|Distrito de|Estado de|Periferia de)', 'fr': r'(?:canton (?:de la|de|du|d’|d\')|province (?:de la|de|du|d’|d\')|région (?:de la|de|du|d’|d\')|préfecture (?:de|d’|d\')|voïvodie (?:de la|de|des|d’|d\')|district (?:de|d’|d\')|État (?:de|du)|Communauté (?:de|autonome de)|principauté des|périphérie (?:de|d’|d\'))',
  'it': r'(?:Canton|Cantone|canton|provincia|Provincia|regione|Regione|Prefettura|prefettura|Voivodato|voivodato|Distretto|distretto|Stato|Comunità|periferia|Periferia)(?: di| della| dell’| dell\'| del| dei| delle)?', 'nl': r'(?:Provincie|provincie|Kanton|kanton|Regio|regio|Prefectuur|prefectuur|Woiwodschap|woiwodschap|District|district|Prinsdom|Autonome gemeenschap)(?: van)?', 'pl': r'(?:Prowincja|prowincja|Kanton|kanton|Region|region|Prefektura|prefektura|Województwo|województwo|Dystrykt|dystrykt|Wspólnota autonomiczna|Wspólnota|Księstwo|Stan|stan)',
  'pt': r'(?:Cantão|cantão|Província|província|Região|região|Comunidade|Prefeitura|prefeitura|Voivodia|Voivodato|voivodia|Distrito|distrito|Estado|Principado|Periferia)(?: da| de| do| das| dos)?', 'tr': r'(?:Kantonu|kantonu|ili|İli|Bölgesi|bölgesi|Prefektörlüğü|prefektörlüğü|Voyvodalığı|voyvodalığı|eyaleti|Eyaleti|Özerk Topluluğu|Topluluğu|bölge|İlçesi)'}
VOR = {'es': r'(?:cantón|provincia|región|comunidad|principado|prefectura|voivodato|distrito|estado|periferia|comunidad foral|comunidad autónoma) (?:de las|de los|de la(?! rioja)|del|de)', 'fr': r'(?:land|canton|province|région|préfecture|voïvodie|district|état|communauté|communauté autonome|principauté|périphérie)(?: de la| des| du| de l’| de l\'| de| d’| d\')',
  'it': r'(?:canton|cantone|provincia|regione|prefettura|voivodato|distretto|stato|comunità|periferia)(?: della| dell’| dell\'| dei| delle| degli| del| di)?', 'pt': r'(?:cantão|província|região|prefeitura|voivodia|distrito|estado|principado|periferia)(?: da| de| do| das| dos)?', 'nl': r'(?:provincie|kanton|regio|prefectuur|woiwodschap|district)(?: van)?'}
def kurz(n, l):
    n = {'de': 'Balearen', 'pl': 'Baleary'}.get(l, n) if n == 'Balearic Islands' else n
    n = re.sub(r'\s*\([^)]*\)', '', n).strip(); m = re.sub('^the ', '', re.sub('^' + VOR.get(l, TYP[l]) + r'(?:\s+|(?<=[’\'])|$)', '', n, flags=re.I)).strip(); m = re.sub(r'\s+' + TYP[l] + '$', '', m).strip() if l in ('en', 'tr') else m
    return m if len(m) > 2 else n
US = """New York City=New York;Los Angeles=California;Chicago=Illinois;Houston=Texas;Phoenix=Arizona;Philadelphia=Pennsylvania;San Antonio=Texas;San Diego=California;Dallas=Texas;Austin=Texas;San Jose=California;Jacksonville=Florida;Fort Worth=Texas;San Francisco=California;Charlotte=North Carolina;Indianapolis=Indiana;Seattle=Washington;Denver=Colorado;Boston=Massachusetts;Nashville=Tennessee;Detroit=Michigan;Las Vegas=Nevada;Memphis=Tennessee;Louisville=Kentucky;Baltimore=Maryland;Milwaukee=Wisconsin;Albuquerque=New Mexico;Tucson=Arizona;Fresno=California;Sacramento=California;Atlanta=Georgia;Miami=Florida;Oakland=California;Minneapolis=Minnesota;Tulsa=Oklahoma;Oklahoma City=Oklahoma;Tampa=Florida;New Orleans=Louisiana;Cleveland=Ohio;Honolulu=Hawaii;Anaheim=California;Pittsburgh=Pennsylvania;Cincinnati=Ohio;Orlando=Florida;St. Louis=Missouri;Buffalo=New York;Salt Lake City=Utah;Anchorage=Alaska;Fort Lauderdale=Florida;Key West=Florida;Palm Springs=California;Santa Monica=California;Beverly Hills=California;Hollywood=California;Malibu=California;Miami Beach=Florida;Boise=Idaho;Santa Fe=New Mexico;Savannah=Georgia;Charleston=South Carolina;Roswell=New Mexico;El Paso=Texas;Omaha=Nebraska;Reno=Nevada"""
EL = "New York City=Νέα Υόρκη;Los Angeles=Λος Άντζελες;Chicago=Σικάγο;Houston=Χιούστον;Phoenix=Φοίνιξ;Philadelphia=Φιλαδέλφεια;San Diego=Σαν Ντιέγκο;Dallas=Ντάλας;Austin=Ώστιν;San Francisco=Σαν Φρανσίσκο;Seattle=Σιάτλ;Denver=Ντένβερ;Boston=Βοστώνη;Nashville=Νάσβιλ;Detroit=Ντιτρόιτ;Las Vegas=Λας Βέγκας;Memphis=Μέμφις;Baltimore=Βαλτιμόρη;Atlanta=Ατλάντα;Miami=Μαϊάμι;Minneapolis=Μινεάπολη;Tampa=Τάμπα;New Orleans=Νέα Ορλεάνη;Cleveland=Κλίβελαντ;Honolulu=Χονολουλού;Pittsburgh=Πίτσμπουργκ;Orlando=Ορλάντο;Salt Lake City=Σολτ Λέικ Σίτι;Hollywood=Χόλιγουντ;Charlotte=Σάρλοτ;Buffalo=Μπάφαλο;Houston=Χιούστον"
AND = {'es': 'New York City=Nueva York;Philadelphia=Filadelfia;New Orleans=Nueva Orleans', 'fr': 'Philadelphia=Philadelphie;New Orleans=La Nouvelle-Orléans', 'it': 'Philadelphia=Filadelfia', 'pl': 'New York City=Nowy Jork;Philadelphia=Filadelfia;New Orleans=Nowy Orlean', 'pt': 'New York City=Nova Iorque;Philadelphia=Filadélfia;New Orleans=Nova Orleães', 'nl': '', 'tr': '', 'de': '', 'en': '', 'el': EL}
def lab(q, l): return (N.get(q, {}).get('l') or {}).get(l) or ('' if l == 'el' else (N.get(q, {}).get('l') or {}).get('en', ''))
LAND = json.load(open(W + '/land.json', encoding='utf8')) if os.path.exists(W + '/land.json') else {}
for l in LS:
    out, seen, us = [], set(), {}
    for k, art in ART.items():
        byx = {}
        for r in D.get(k, []): byx.setdefault(r['x'], []).append(r)
        for x, rows in byx.items():
            if x in NICHT or x in seen or x not in N: continue
            seen.add(x); full = lab(x, l)
            if not full: continue
            name = kurz(full, l); en = kurz(lab(x, 'en'), 'en')
            if '51' in en or en in WEG or 'Saguenay' in en or en in ('Ceuta', 'Melilla') or ('Grand Est' in en and not any(q.get('area') for q in rows)): continue
            if l == 'el':
                if k == 'GR':
                    g = dict(z.split('=') for z in GR.split(';')); g = [v for a, v in g.items() if a in en]; g.sort(key=len)
                    if not g: print('el fehlt', en); continue
                    name = g[-1] if 'Macedonia' in en else g[0]
                elif re.match(TYP['el'] + r'\s', full, re.I) or re.match('(καντόνι|διαμέρισμα|περιοχ|πολιτεία|επαρχία|νομός)', full, re.I) or k in ('TR', 'PT', 'PL'): continue
            caps = {r.get('cap') for r in rows if r.get('cap') in N}; cap = re.sub('^(Kreis|Concelho de|Município de) ', '', lab(sorted(caps)[0], l)) if len(caps) == 1 and en not in ('Tokyo', 'Tokyo Metropolis') else ''
            areas = {round(float(r['area'])) for r in rows if r.get('area')}; area = areas.pop() if len(areas) == 1 else 0
            if area and area < 10: area = 0
            if area > 1000: area = int(float('%.3g' % area))
            al = {re.sub(r'\s*\([^)]*\)', '', a).strip() for a in [full] + (N[x]['a'].get(l) or [])}; al |= {kurz(a, l) for a in al}
            al = sorted({a for a in al if len(norm(a)) > 4 and ',' not in a and not re.search(r'\d', a) and norm(a) != norm(name)}, key=len)[:6]
            twin = 1 if cap and (norm(cap) == norm(name)) or en in ('Georgia', 'New York', 'Washington', 'Luxembourg', 'Limburg', 'Victoria', 'State of Mexico', 'Mexico') else 0
            if k == 'TR' and l != 'tr' and not twin and cap and norm(cap)[:4] == norm(name)[:4]: twin = 1
            if k == 'US': us[en] = len(out)
            name = name[0].upper() + name[1:] if l != 'pl' else name
            out.append([name, al, CC.get(k, k), art, re.sub(r'\s*\([^)]*\)', '', cap), twin, area])
    names = {}
    for i, r in enumerate(out):
        for n in [r[0]] + r[1]: names.setdefault(norm(n), set()).add(i)
    for i, r in enumerate(out):
        r[1] = [a for a in r[1] if names[norm(a)] == {i}]
        if len(names[norm(r[0])]) > 1: r[5] = 1
    A = dict(z.split('=') for z in AND[l].split(';') if z); cs = []
    for z in US.split(';'):
        c, s = z.split('=')
        if s not in us: print('kein Staat', l, s); continue
        if l == 'el' and c not in A: continue
        cs.append([A.get(c, c), us[s]])
        if c == 'New York City' and l != 'el': cs.append(['New York', us[s]])
    os_ = []
    for z in open(H + '/herkunft.txt', encoding='utf8'):
        p = z.rstrip('\n').split('|'); 
        if len(p) < 11 or not p[2]: continue
        v = p[1 + LS.index(l)]
        if v == '-': 
            if l == 'de' or l == 'el': continue
            v = p[1].split('/')[0] if p[2] == '-' else ''
        if not v: continue
        ns = [n.strip() for n in v.split('/')]; os_.append([p[0].strip('~'), 1 if p[0][0] == '~' else 0, ns])
    json.dump({'r': out, 'c': cs, 'o': os_}, open(H + '/../../app/region/' + l + '.json', 'w', encoding='utf8', newline=''), ensure_ascii=False, separators=(',', ':'))
    print(l, 'Regionen', len(out), 'Städte', len(cs), 'Herkunft', len(os_), 'ohne Hauptstadt', sum(1 for r in out if not r[4]), 'Zwilling', sum(r[5] for r in out), os.path.getsize(H + '/../../app/region/' + l + '.json') // 1000, 'kB')
