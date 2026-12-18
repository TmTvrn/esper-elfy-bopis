import sys; sys.path.insert(0,'.')
from fx import *
job='studies/matts-latch-hideout'
t,m,p,im=load(job); d=outdir(job)
spec={"name":"latch-pocket-hideout",
 "source":{"board":"hideout","job":job,"master":m,"master_commit":COMMIT,"proposed_use":"Latch Pocket Hideout",
   "notes":"Re-sets the base badge of the master: heavy red LATCH over white POCKET HIDEOUT on the black base. Master text is already correct; no claims added."},
 "badge":{"shape":"rect","fill":"#1c1c1f","stroke":"#3a3a3e","stroke_width":4,"rx":28},
 "padding":30,
 "lines":[
  {"text":"LATCH","font":"Inter Display","weight":900,"size":120,"tracking":0.02,"case":"upper","fill":"#d7262b",
   "outline":{"color":"#0e0e10","width":6}},
  {"text":"Pocket Hideout","font":"Inter Display","weight":800,"size":46,"tracking":0.04,"case":"upper","fill":"#f2f2ee","gap":10}
 ]}
png=lettering(job,spec)
for n in ('type.json','type-outlined.json'):
    r=json.load(open(d+'/'+n)); r.update(master=m,master_commit=COMMIT,master_sha256=sha(p)); json.dump(r,open(d+'/'+n,'w'),indent=2)
print(proof(job,p,d+'/face.png',d+'/mark.png',png))
