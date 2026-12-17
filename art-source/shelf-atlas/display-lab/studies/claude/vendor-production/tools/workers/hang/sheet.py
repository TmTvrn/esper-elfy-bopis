import json, glob
from PIL import Image, ImageDraw, ImageOps
import subprocess, pathlib
H=str(pathlib.Path(__file__).resolve().parents[3]/'derivatives/flats/hang')+'/'
items=[]
for d in sorted(glob.glob(H+'*/atlas.json')):
    a=json.load(open(d)); im=Image.open(d.replace('.json','.png')).convert('RGBA')
    k=a['px_per_mm']
    for name in ('front','wrap'):
        if name in a['faces']:
            x,y,w,h=a['faces'][name]['rect_px']; fc=im.crop((x,y,x+w,y+h))
            ppm=2.0 if name=='front' else 0.9
            mw,mh=a['faces'][name]['size_mm']
            fc=fc.resize((max(1,int(mw*ppm)),max(1,int(mh*ppm))),Image.LANCZOS)
            items.append((d.split('/')[-2],fc)); break
W=1900
rows=[]; x=10; row=[]; 
for n,fc in items:
    if x+fc.width>W-10: rows.append(row); row=[]; x=10
    row.append((n,fc)); x+=fc.width+14
rows.append(row)
def band(gray):
    hh=sum(max(f.height for _,f in r)+40 for r in rows)+10
    S=Image.new('RGB',(W,hh),(118,112,104)); dr=ImageDraw.Draw(S); y=10
    for r in rows:
        x=10; mh=max(f.height for _,f in r)
        for n,fc in r:
            g=ImageOps.grayscale(fc.convert('RGB')).convert('RGBA') if gray else fc
            if gray: g.putalpha(fc.getchannel('A'))
            S.paste(g,(x,y+mh-fc.height),fc); dr.text((x,y+mh+4),n.split('__')[1][:30],fill=(255,255,255)); x+=fc.width+14
        dr.rectangle([0,y+mh+1,W,y+mh+3],fill=(196,172,128)); y+=mh+40
    return S
c,g=band(False),band(True)
S=Image.new('RGB',(W,c.height+g.height+40),(232,230,224)); dr=ImageDraw.Draw(S)
dr.text((10,8),'flats/hang · carrier fronts at shelf size (tags, cards, labels 2 px/mm; wrap band 0.9 px/mm) · colour, then grayscale',fill=(20,20,20))
S.paste(c,(0,28)); S.paste(g,(0,40+c.height)); S.save(H+'_sheet.jpg',quality=88); print(S.size)
