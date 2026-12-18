import sys, glob
from w8lib import *
jid = sys.argv[1]
j = Job.__new__(Job); j.id=jid; j.j=JOBS[jid]; j.master=SRC/j.j['image']; j.dir=FACES/jid.replace('/','__')
im=Image.open(j.master); j.W,j.H=im.size; j.sha=sha(j.master); j.outputs=[]
mine = j.dir/'face.png'
others = sorted(p for p in glob.glob(str(FACES/'*/face.png')) if Path(p)!=mine)
# prefer faces from the same board, then any
bd = j.j['board']
same = [p for p in others if Path(p).parent.name.replace('__','/') in JOBS and JOBS[Path(p).parent.name.replace('__','/')]['board']==bd]
pool = same + [p for p in others if p not in same]
def ok(p):
    try:
        im=Image.open(p); im.load(); return im.height>0
    except Exception: return False
n = [p for p in pool if ok(p)][:4]
if len(n) < 2:
    R = REPO/'art-source/shelf-atlas/display-lab/studies/astra/packaging/references'
    n = [R/'patchbay/patchbay-scene.png', R/'fix-flow/fix-flow-scene.png']
j.proof(n)
print(j.dir/'proof.jpg', [str(x) for x in n])
