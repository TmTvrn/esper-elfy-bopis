import sys; sys.path.insert(0,'.')
from fx import *
job='toys/rotten-cherry-arcade-mystery-pack'
t,m,p,im=load(job); d=outdir(job)
spec={"name":"rotten-glitch-arcade","source":{"board":"cabinet","job":job,"master":m,"master_commit":COMMIT,"proposed_use":"Rotten Glitch Arcade",
 "notes":"Pouch title re-set: acid-lime ROTTEN over big candy-red GLITCH, small hot-pink ARCADE (stands in for the pixel face). Master text is correct; no claims."},
 "badge":{"shape":"rect","fill":"#0b0910","stroke":"#2a1630","stroke_width":3,"rx":18},"padding":30,
 "lines":[
  {"text":"ROTTEN","font":"Inter Display","weight":900,"size":92,"tracking":0.02,"case":"upper","fill":"#a6e021","round":4,"outline":{"color":"#2d4a06","width":6}},
  {"text":"GLITCH","font":"Inter Display","weight":900,"size":138,"tracking":0.0,"case":"upper","fill":"#e3162e","round":6,"outline":{"color":"#5a0611","width":8},"gap":4},
  {"text":"ARCADE","font":"DejaVu Sans Mono","weight":700,"size":58,"tracking":0.12,"case":"upper","fill":"#ff2f9a","gap":8}]}
png=lettering(job,spec)
for n in ('type.json','type-outlined.json'):
    r=json.load(open(d+'/'+n)); r.update(master=m,master_commit=COMMIT,master_sha256=sha(p)); json.dump(r,open(d+'/'+n,'w'),indent=2)
print(proof(job,p,d+'/face.png',d+'/mark.png',png))
