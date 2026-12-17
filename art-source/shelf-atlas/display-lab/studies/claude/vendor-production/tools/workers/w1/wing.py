import sys; sys.path.insert(0,'.')
from fx import *; from emb import emblem
job='toys/wingman-pilot-duo'
t,m,p,A,d,bb=emblem(job,'emblem: two pilots over the chrome Wingman script (shelf header / lid art)')
# mark: the pilot duo above the script
x0,y0,x1,y1=340,0,1620,548
c=A[y0:y1,x0:x1].copy(); c,b2=trim(c,3)
save(c,d+'/mark.png')
prov(job,d+'/mark.png',m,p,'pilot duo cropped above the script line (y < 548); alpha from the cleaned master alpha. Jackets tuck behind the script, so the bottom edge is a straight cut',quad=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]])
spec={"name":"wingman","source":{"board":"cabinet","job":job,"master":m,"master_commit":COMMIT,"proposed_use":"Wingman",
 "notes":"Re-set of the chrome script: no script face installed, so a heavy italic stands in, silver with deep cobalt bevel and orange keyline. Crown, shooting star and wing stabilisers stay as art in face.png."},
 "padding":24,
 "lines":[
  {"text":"Wingman","font":"Inter Display","weight":900,"italic":True,"size":150,"tracking":0.0,"case":"as-is","fill":"#e9edf2","round":8,
   "outline":{"color":"#1d3fae","width":16},"shadow":{"type":"drop","dx":0,"dy":7,"color":"#f28a1c"}}]}
png=lettering(job,spec)
for n in ('type.json','type-outlined.json'):
    r=json.load(open(d+'/'+n)); r.update(master=m,master_commit=COMMIT,master_sha256=sha(p)); json.dump(r,open(d+'/'+n,'w'),indent=2)
print(proof(job,p,d+'/face.png',d+'/mark.png',png))
