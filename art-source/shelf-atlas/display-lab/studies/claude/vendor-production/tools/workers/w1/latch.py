import sys; sys.path.insert(0,'.')
from fx import *
job='studies/matts-latch-hideout'
t,m,p,im=load(job); d=outdir(job)
# crops (axis-aligned: the front plane is shot nearly square-on; red door-frame verticals are vertical)
crops={'face':(20,90,585,775),'face-2':(578,90,1132,775)}
info={}
for name,(x0,y0,x1,y1) in crops.items():
    c=im.crop((x0,y0,x1,y1)); tmp=f'/tmp/claude-0/s/188646723268/scratchpad/w1/latch-{name}-crop.png'; c.save(tmp)
    out=os.path.join(d,name+'.png')
    rep=cutout(tmp,out,'--mode','grabcut','--rect',f'14,8,{x1-x0-28},{y1-y0-14}','--shadow','drop','--pad','4')
    bx=rep.get('bbox')
    info[name]=dict(rep=rep,off=(x0,y0))
    q=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]
    prov(job,out,m,p,'axis-aligned crop (front plane already square to camera) + tools/cutout.py grabcut --rect, shadow drop, pad 4',quad=q,
         extra={'face':'closed case, front' if name=='face' else 'open case, front (stage with Mab Milktooth visible)','cutout_confidence':rep.get('confidence'),'cutout_bbox_in_crop':bx})
# mark: LATCH badge from closed case
x0,y0,x1,y1=(62,555,545,765)
c=im.crop((x0,y0,x1,y1)); tmp='/tmp/claude-0/s/188646723268/scratchpad/w1/latch-mark-crop.png'; c.save(tmp)
out=os.path.join(d,'mark.png')
rep=cutout(tmp,out,'--mode','grabcut','--rect',f'6,6,{x1-x0-12},{y1-y0-12}','--shadow','drop','--pad','4')
prov(job,out,m,p,'crop of the LATCH badge (base) of the closed case + tools/cutout.py grabcut',quad=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]],extra={'cutout_confidence':rep.get('confidence')})
print(json.dumps({k:(v['rep'].get('confidence'),v['rep'].get('bbox')) for k,v in info.items()}), rep.get('confidence'))
