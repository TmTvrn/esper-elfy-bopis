import sys; sys.path.insert(0,'.')
from fx import *
job='studies/matts-latch-hideout'
t,m,p,im=load(job); d=outdir(job)
f=Image.open(d+'/face.png'); fr=json.load(open(d+'/face.json'))
y0=462; mk=f.crop((0,y0,f.width,f.height))
a=np.array(mk)[:,:,3]; ys,xs=np.nonzero(a>8); mk=mk.crop((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
mk.save(d+'/mark.png',optimize=True)
prov(job,d+'/mark.png',m,p,'LATCH badge (black base with slider) cropped from face.png below y=462; alpha inherited from the face cutout',quad=fr['crop_quad'],extra={'derived_from':'face.png','face_rows':[y0,f.height]})
print(mk.size)
