from w8lib import *
j = Job('studies/nightcrawler-field-lamp')
r=json.load(open(TMP/'studies__nightcrawler-field-lamp_mark_rep.json'))
bx,by,bw,bh=r['bbox']; pad=8
f=np.array(Image.open(j.dir/'mark.png'))
a=np.zeros((j.H,j.W),np.uint8)
x0,y0=60+bx-pad,55+by-pad
a[y0:y0+f.shape[0],x0:x0+f.shape[1]]=f[:,:,3]
sign=np.zeros_like(a); cv2.fillPoly(sign,[np.int32([(338,302),(705,302),(705,345),(690,350),(700,505),(345,515),(330,340)])],255)
m=np.maximum(a,cv2.GaussianBlur(sign,(3,3),0))
j.outputs=[]
j.mark_mask(m,feather=0,note='union of tools/cutout.py grabcut alpha (crop 60,55,920,470; rect 10,10,900,450) and a hand polygon for the hanging wooden Club sign: Nightcrawler drip lettering, crescent moon and Club sign')
