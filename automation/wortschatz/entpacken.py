# german.dict (LanguageTool, CC BY-SA 4.0, morfologik CFSA2) -> formen.tsv: Form, Grundform, Wortart
import sys
b=open(sys.argv[1],'rb').read();assert b[:5]==b'\\fsa\xc6';n=b[7];M=b[8:8+n];A=b[8+n:]
def node(o):
    out=[]
    while True:
        f=A[o];p=o+1
        i=f&31
        if i: lab=M[i]
        else: lab=A[p];p+=1
        if f&128: t=-1
        else:
            t=s=0
            while True:
                x=A[p];p+=1;t|=(x&127)<<s;s+=7
                if x<128: break
        out.append((lab,f&32,t))
        if f&64: break
        o=p
    return [(l,fi,p if t==-1 else t) for l,fi,t in out]
seen={};c=0
stack=[(node(0)[0][2],b'')]
cache={}
while stack:
    o,pre=stack.pop()
    k=cache.get(o)
    if k is None: k=cache[o]=node(o)
    for l,fi,t in k:
        w=pre+bytes([l])
        if fi:
            c+=1
            form,rest=w.split(b'_',1);enc,tag=rest.split(b'_',1) if b'_' in rest else (rest,b'')
            r=enc[0]-65;lem=(form[:len(form)-r] if r else form)+enc[1:]
            seen[(form,lem,tag.split(b':')[0][:3])]=1
        if t: stack.append((t,w))
print(c,len(seen))
with open(sys.argv[2],'w',encoding='utf8') as f:
    for a,l,t in sorted(seen): f.write('%s\t%s\t%s\n'%(a.decode('utf8','replace'),l.decode('utf8','replace'),t.decode()))
