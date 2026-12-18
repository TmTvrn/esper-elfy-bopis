import sys, glob, json, subprocess
from n7lib import *
jid = sys.argv[1]
j = Job.__new__(Job); j.id=jid; j.j=JOBS[jid]; j.master=SRC/j.j['image']; j.dir=FACES/jid.replace('/','__')
im=Image.open(j.master); j.W,j.H=im.size; j.sha=sha(j.master); j.outputs=[]
pref = ['retail__thrum-nectar','retail__chromabyte-kiosk','retail__quantum-cookies-pack','retail__solghee-sunspill','retail__solthread-sunbraid','retail__forest-curlcrop','retail__flowstate-tideglass','retail__moonmilk-night-shakes','retail__lumnal-prismelt','toys__black-lagoon-ooze-tin']
n=[]
for p in pref:
    f=FACES/p/'face.png'
    if p!=j.dir.name and f.exists():
        try: Image.open(f).load(); n.append(f)
        except Exception: pass
j.proof(n[:4])
# game derivatives (wired:false)
G = VP/'derivatives/game/faces'/j.dir.name
G.mkdir(parents=True, exist_ok=True)
for name, kind in (('face','face'),('mark','logo')):
    src = j.dir/f'{name}.png'
    if src.exists():
        r=subprocess.run([PY,str(VP/'tools/game_derivative.py'),str(src),'--kind',kind,'--out',str(G),'--name',name,'--status','ready','--title',j.j['title']],capture_output=True,text=True)
        if r.returncode: print(r.stderr[-400:])
for f in G.glob('*.json'):
    d=json.load(open(f)); d['wired']=False; f.write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
print(j.dir/'proof.jpg', [x.parent.name for x in n[:4]])
