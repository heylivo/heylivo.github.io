# Formulierung von einem Eintrag zu einem anderen verschieben: python automation/fragen/umziehen.py "auto springt nicht an" 184 645
import re,sys,glob
f,a,b=sys.argv[1:4]
for step,n in ((0,a),(1,b)):
    for p in glob.glob('automation/fragen/de/*.txt'):
        s=open(p,encoding='utf-8',newline='').read()
        m=re.search(r'(?m)^'+n+r' [^\r\n]*\r?\n~ ([^\r\n]*)',s)
        if not m:continue
        l=[x.strip() for x in m[1].split('|')]
        if step==0:assert f in l,(f,l);l.remove(f)
        elif f not in l:l.append(f)
        open(p,'w',encoding='utf-8',newline='').write(s[:m.start(1)]+' | '.join(l)+s[m.end(1):]);break
    else:sys.exit('Nr. '+n+' fehlt')
