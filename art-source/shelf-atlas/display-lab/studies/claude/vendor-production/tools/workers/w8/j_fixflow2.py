from w8lib import *
from scipy.interpolate import splprep, splev
j = Job('gear/fix-flow-effects-dial')
top = [(57,230),(62,160),(80,118),(110,88),(160,62),(220,47),(300,40),(380,48),(440,52),(500,43),(560,33),(620,29),(680,35),(740,52),(800,78),(860,110),(920,140),(980,160),(1050,172),(1110,182),(1150,200),(1176,228),(1190,265)]
right_bottom = [(1192,1150),(1184,1182),(1158,1199),(1110,1203)]
left_bottom = [(110,1203),(78,1197),(63,1180),(59,1150)]
pts = np.array(top + right_bottom + left_bottom, float)
tck,_ = splprep([pts[:,0],pts[:,1]], s=40, per=True)
xs,ys = splev(np.linspace(0,1,800), tck)
poly = pts
W,H=j.W,j.H
j.outputs=[]
j.warp('face',[[0,0],[W,0],[W,H],[0,H]],poly=poly,method_note='card is straight-on (identity quad); die-cut silhouette from a hand-placed spline polygon, then trimmed')
# trim to alpha bbox
im = Image.open(j.dir/'face.png'); bb = im.getchannel("A").point(lambda v:255 if v>8 else 0).getbbox(); im.crop(bb).save(j.dir/'face.png', optimize=True)
d=json.load(open(j.dir/'face.json')); d['output_size']=list(im.crop(bb).size); d['trim_bbox']=list(bb); d['crop_polygon']=[[int(a),int(b)] for a,b in pts]
(j.dir/'face.json').write_text(json.dumps(d,indent=2)+'\n')
# punch the hanger slot (source coords), then re-trim offsets
im = Image.open(j.dir/'face.png'); a = np.array(im)
ox, oy = bb[0], bb[1]
m = np.zeros(a.shape[:2], np.uint8)
cv2.rectangle(m, (518-ox,108-oy), (740-ox,147-oy), 255, -1)
cv2.circle(m, (518-ox,127-oy), 19, 255, -1); cv2.circle(m, (740-ox,127-oy), 19, 255, -1)
cv2.ellipse(m, (618-ox,100-oy), (24,24), 0, 180, 360, 255, -1); cv2.rectangle(m,(594-ox,100-oy),(642-ox,112-oy),255,-1)
m = cv2.GaussianBlur(m,(3,3),0)
a[:,:,3] = np.minimum(a[:,:,3], 255-m)
Image.fromarray(a,'RGBA').save(j.dir/'face.png', optimize=True)
d=json.load(open(j.dir/'face.json')); d['method'] += '; hanger slot punched (rounded slot 499-759 x 89-147 src px)'
(j.dir/'face.json').write_text(json.dumps(d,indent=2)+'\n')
