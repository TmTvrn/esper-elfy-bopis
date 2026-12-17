import sys; sys.path.insert(0,'.')
from fx import *
job='toys/parasite-picnic-pack-comparison'
t,m,p,im=load(job); d=outdir(job)
spec={"name":"parasite-picnic","source":{"board":"cabinet","job":job,"master":m,"master_commit":COMMIT,"proposed_use":"Parasite Picnic",
 "notes":"Header re-set: creamy ivory Parasite over juicy lime Picnic with deep wine relief, as on both packs. Name only; no product line printed on the master."},
 "badge":{"shape":"pill","fill":"#22091a","stroke":"#5a1838","stroke_width":3},"padding":28,
 "lines":[
  {"text":"Parasite","font":"Inter Display","weight":900,"size":110,"tracking":0.0,"case":"as-is","fill":"#f3e3c3","round":6,
   "outline":{"color":"#6b1236","width":14}},
  {"text":"Picnic","font":"Inter Display","weight":900,"size":96,"tracking":0.02,"case":"as-is","fill":"#a8d81e","round":6,
   "outline":{"color":"#6b1236","width":14},"gap":6}]}
png=lettering(job,spec)
for n in ('type.json','type-outlined.json'):
    r=json.load(open(d+'/'+n)); r.update(master=m,master_commit=COMMIT,master_sha256=sha(p)); json.dump(r,open(d+'/'+n,'w'),indent=2)
print(proof(job,p,d+'/face.png',d+'/mark.png',png))
