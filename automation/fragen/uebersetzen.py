# uebersetzen.py <sprache> <datei.tr> : Übersetzungen in automation/fragen/<sprache>/<gruppe>.txt eintragen.
# Zeile: Nr|Frage|Variante;Variante|Antwort|Titel der Erinnerung ("-" oder leer = keine). Rhythmus und Quelle kommen vom deutschen
# Eintrag mit derselben Nummer. Schon vorhandene Nummern werden ersetzt.
import sys, re, os, glob
sys.stdout.reconfigure(encoding='utf-8')
lang, src = sys.argv[1:3]
here = os.path.dirname(os.path.abspath(__file__))
def read(l):
    out = {}
    for f in glob.glob(os.path.join(here, l, '*.txt')):
        t = open(f, encoding='utf-8', newline='').read().replace('\r', '')
        for b in re.split(r'\n\s*\n', t.strip()):
            m = re.match(r'(\d+) ', b)
            if m: out[int(m[1])] = (os.path.basename(f), b)
    return out
de, own, new, used = read('de'), read(lang), [], {}
for _, b in own.values():
    L = b.split('\n'); used[int(L[0].split(' ')[0])] = [L[0].split(' ', 1)[1]] + ([x.strip() for x in L[1][1:].split('|')] if L[1].startswith('~') else [])
key = lambda x: re.sub(r'[^\w]+', ' ', x.lower()).strip()
taken = {key(x): n for n, v in used.items() for x in v}
for z in open(src, encoding='utf-8'):
    z = z.rstrip('\n')
    if not z.strip() or z.startswith('//'): continue
    p = [x.strip() for x in z.split('|')]; n = int(p[0])
    if n not in de: print('Nummer fehlt im Deutschen', n); continue
    g, d = de[n]; D = d.split('\n')
    V = [v.strip() for v in p[2].split(';') if v.strip()]; ok = []
    for v in V:
        k = key(v)
        if k == key(p[1]) or (k in taken and taken[k] != n): print('doppelt', n, v, taken.get(k)); continue
        taken[k] = n; ok.append(v)
    if taken.get(key(p[1]), n) != n: print('Frage doppelt', n, p[1], taken[key(p[1])]); continue
    taken[key(p[1])] = n
    if len(p[3]) > 260: print('zu lang', n, len(p[3]))
    B = [f'{n} {p[1]}'] + (['~ ' + ' | '.join(ok)] if ok else []) + ['= ' + p[3]]
    plan = [x for x in D if x.startswith('>')]
    if plan: B.append(plan[0] if plan[0] == '> -' else '> -' if len(p) < 5 or p[4] in ('', '-') else '> ' + p[4] + ' |' + plan[0].split('|')[-1])
    B += [x for x in D if x.startswith('#')]
    own[n] = (g, '\n'.join(B)); new.append(n)
os.makedirs(os.path.join(here, lang), exist_ok=True)
for g in {f for f, _ in own.values()}:
    open(os.path.join(here, lang, g), 'w', encoding='utf-8', newline='\n').write('\n\n'.join(b for n, (f, b) in sorted(own.items()) if f == g) + '\n')
print(len(new), 'eingetragen, zusammen', len(own))
