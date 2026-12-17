from n7lib import *
j = Job('retail/moonmilk-night-shakes')
hdr = [(236,232),(236,122),(300,112),(360,96),(420,82),(500,72),(577,68),(655,72),(735,82),(795,96),(855,112),(918,122),(918,232)]
xs=[p[0] for p in hdr]; ys=[p[1] for p in hdr]
q=[[min(xs),min(ys)],[max(xs),min(ys)],[max(xs),max(ys)],[min(xs),max(ys)]]
j.warp('face', q, poly=hdr, method_note='front-on arched counter header (MOONMILK / Night shakes on pale birch), arch die-cut from a hand-placed polygon; no warp needed')
sl = [(613,563),(650,557),(690,553),(720,552),(760,553),(795,557),(820,563),(803,640),(770,643),(740,645),(700,646),(660,646),(630,645)]
xs=[p[0] for p in sl]; ys=[p[1] for p in sl]
q=[[min(xs),min(ys)],[max(xs),min(ys)],[max(xs),max(ys)],[min(xs),max(ys)]]
j.warp('face-2', q, poly=sl, method_note='the unfolded cup sleeve printed as a constellation chart with rose clouds, front-on arc blank, die-cut from a hand-placed polygon')
j.warp('face-3', [[412,642],[520,642],[520,752],[412,752]], method_note='printed crescent-and-star cup front, centre strip of the cylinder (no unwrap; curvature small at this crop)')
j.mark_ellipse(576, 432, 161, 161)
d=json.load(open(j.dir/'mark.json')); d['method']='ellipse mask: the navy disc with the rose pitcher and cream crescent (brand mark); the painted cream line leaving the disc is clipped at the rim'
(j.dir/'mark.json').write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
C=0.66
j.type({"canvas":[682,164],"font":"Caladea","weight":700,"lines":[
 {"text":"MOONMILK","x":341,"y":76,"size":58/C,"fill":"#1e2a44","tracking":0.02,"fit":450},
 {"text":"Night shakes","x":341,"y":128,"weight":400,"size":34/C,"fill":"#1e2a44","fit":280}]})
m=np.zeros((j.H,j.W),np.uint8); cv2.ellipse(m,(576,432),(161,161),0,0,360,255,-1)
cv2.fillPoly(m,[np.int32([(p[0],p[1]-3) for p in sl]+[(830,600),(830,540),(600,540)])],0)
j.mark_mask(m, feather=1.2, note='ellipse mask on the navy disc (centre 576,432, r 161) with the rose pitcher and cream crescent; the cup sleeve corner that overlaps the lower right is cut away; the cream pour line is clipped at the rim')
# fill the sleeve notch with the disc navy so the roundel stays whole
mk=np.array(Image.open(j.dir/'mark.png').convert('RGBA'))
h,w=mk.shape[:2]; yy,xx=np.mgrid[0:h,0:w]
cx,cy=w/2,h/2; r=min(w,h)/2-6
inside=((xx-cx)**2+(yy-cy)**2)<r*r
navy=np.median(mk[(inside)&(mk[:,:,3]>250)&(mk[:,:,2]>mk[:,:,0])][:,:3],0).astype(np.uint8)
hole=inside&(mk[:,:,3]<250)
# also repaint the sleeve sliver still visible just above the cut
sliver=inside&(yy>h*0.80)&(xx>w*0.52)
for msk in (hole,sliver):
    mk[msk,:3]=navy; mk[msk,3]=255
Image.fromarray(mk).save(j.dir/'mark.png',optimize=True)
d=json.load(open(j.dir/'mark.json')); d['method']+='; the notch left by the sleeve and the sleeve sliver in the lower right are repainted with the disc navy (median) so the roundel reads whole'
(j.dir/'mark.json').write_text(json.dumps(d,indent=2,ensure_ascii=False)+'\n')
