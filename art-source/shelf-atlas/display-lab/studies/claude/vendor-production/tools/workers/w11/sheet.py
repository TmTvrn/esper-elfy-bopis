import sys, json
from PIL import Image, ImageDraw
S='/tmp/claude-0/s/188646723268/scratchpad'
q={t['id']:t for t in json.load(open(S+'/queue.json'))['tasks']}
out=sys.argv[1]; ids=sys.argv[2:]
T=780; cols=2; rows=(len(ids)+1)//2
W=Image.new('RGB',(cols*T,rows*(T*3//4+20)),(60,60,60)); d=ImageDraw.Draw(W)
for i,j in enumerate(ids):
    im=Image.open(S+'/vpsrc/'+q[j]['masters'][0]['image']).convert('RGB')
    print(j, im.size)
    im.thumbnail((T,T*3//4)); x=(i%2)*T; y=(i//2)*(T*3//4+20)
    W.paste(im,(x,y+20)); d.text((x+4,y+4),f'{j} {im.size}',fill=(255,255,0))
W.save(out)
