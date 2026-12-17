import sys; sys.path.insert(0,'.')
from fx import *
job='toys/hazard-berry-charm-set'
t,m,p,im=load(job); d=outdir(job)
spec={"name":"hazard-pulse","source":{"board":"cabinet","job":job,"master":m,"master_commit":COMMIT,"proposed_use":"Hazard Pulse",
 "notes":"Wrap-label lockup re-set: inflated hot-pink HAZARD over flowing violet PULSE with a pale keyline, on the inky label. Name only; no product line on the master."},
 "badge":{"shape":"rect","fill":"#16081f","stroke":"#f2c21b","stroke_width":5,"dash":"18 12","rx":20},"padding":30,
 "lines":[
  {"text":"Hazard","font":"Inter Display","weight":900,"italic":True,"size":112,"tracking":0.0,"case":"upper","fill":"#ff2e9e","round":8,"outline":{"color":"#3b0a2c","width":10}},
  {"text":"Pulse","font":"Inter Display","weight":900,"italic":True,"size":104,"tracking":0.02,"case":"upper","fill":"#8b2be2","round":8,"outline":{"color":"#efe3ff","width":8},"gap":4}]}
png=lettering(job,spec)
for n in ('type.json','type-outlined.json'):
    r=json.load(open(d+'/'+n)); r.update(master=m,master_commit=COMMIT,master_sha256=sha(p)); json.dump(r,open(d+'/'+n,'w'),indent=2)
print(proof(job,p,d+'/face.png',d+'/mark.png',png))
