"""Optional offline comparison. Requires Pillow, NumPy and a C compiler."""
import ctypes, math, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
from common import LAB, HOME

TABLE={"hatchlantern":["259","Hatchlantern","market"],"forecaster":["312","Forecaster","choir"],"lumen_dabb":["536","Lumen Dabb","minerals"],"stock_still":["561","Stock Still","optics"],"proctor_ashlar":["582","Proctor Ashlar","heroes"],"mira_shoal":["661","Mira Shoal","charms"]}
HERE=Path(__file__).resolve().parent
INK='#1b2032'
PAPER='#f6f0e4'
FILES=['/System/Library/Fonts/Supplemental/Arial','/usr/share/fonts/truetype/dejavu/DejaVuSans']
def font(s,b=False):
    for f in FILES:
        p=f+((' Bold' if f.endswith('Arial') else '-Bold') if b else '')+'.ttf'
        if Path(p).exists():return ImageFont.truetype(p,s)
    return ImageFont.load_default(size=s)

def view(draw,layers,yaw=0,pitch=5,size=460,bg=(211,218,228),framing=None):
    width=height=size*2
    u,t=map(math.radians,(yaw,pitch))
    c,s,ct,st=math.cos(u),math.sin(u),math.cos(t),math.sin(t)
    cam=np.array([[c,0,-s],[st*s,-ct,st*c],[ct*s,st,ct*c]])
    whole=np.vstack([m[0]for m in (framing or layers)])@cam.T
    scale=.90*width/np.ptp(whole,axis=0)[:2].max()
    center=(whole.max(0)+whole.min(0))/2
    depth=np.full((height,width),-1e8,np.float64)
    pixels=np.full((height,width,3),bg,np.uint8)
    for layer,(p,rgba,tri) in enumerate(layers):
        v=np.ascontiguousarray((p@cam.T-center)*scale+np.array([width/2-.5,height/2-.5,0]),np.float64)
        cols=np.ascontiguousarray(rgba*255.,np.float64)
        idx=np.ascontiguousarray(tri,np.int32)
        draw(len(idx),width,height,*[ctypes.c_void_p(a.ctypes.data) for a in (v,cols,idx,depth,pixels)],int(layer>0))
    return Image.fromarray(pixels).resize((size,size),Image.Resampling.LANCZOS)


def sheet(repo,name,archive,output,filename):
    number,title,stop=TABLE[name]
    board=Image.new('RGB',(1980,1350),PAPER)
    art=ImageDraw.Draw(board)
    def put(x,y,s,sz=26,tone=INK,b=False):
        art.text((x,y),s,fill=tone,font=font(sz,b))
    art.rectangle((0,0,1980,168),fill=INK)
    put(46,24,'BOPIS    /    GALLERY '+number+'     +     '+stop.upper(),23,'#92e3d1',True)
    put(43,64,title,62,'#ffffff',True)
    put(1390,31,'PACKED',20,'#cbd3e5',True)
    put(1390,67,f'{sum(len(m[2]) for m in archive):,} tris',35,'#ffffff',True)
    put(1660,31,'STUDY',20,'#fbc695',True)
    put(1660,67,f'{sum(len(m[2]) for m in output):,} tris',35,'#ffffff',True)
    put(1390,121,f'{len(output[0][2]):,} opaque    +    {len(output[1][2]):,} glass',22,'#cbd3e5')
    with tempfile.TemporaryDirectory() as tmp:
        lib=Path(tmp)/'glass.so'
        subprocess.run(['cc','-O3','-dynamiclib' if sys.platform=='darwin' else '-shared','-fPIC',str(HERE/'raster.c'),'-o',str(lib),'-lm'],check=True)
        draw=ctypes.CDLL(str(lib)).draw
        draw.restype=None
        src=Path(repo)/LAB/'casting'/'refs'/(name+'.jpg')
        img=Image.open(src).convert('RGB')
        withglass=archive+output
        dark=(44,48,69)
        panels=[
           ('Gallery portrait',img.resize((460,460),Image.Resampling.LANCZOS)),
           ('Packed figure',view(draw,archive,framing=withglass)),
           ('Study',view(draw,output,framing=withglass)),
           ('Seen against indigo',view(draw,output,0,5,bg=dark,framing=withglass)),
           ('Three-quarter',view(draw,output,-38,9)),
           ('Profile',view(draw,output,89,6)),
           ('Back',view(draw,output,168,7)),
           ('Body without glass',view(draw,output[:1],framing=withglass))]
        for i,(label,img) in enumerate(panels):
            x=40+(i%4)*480
            y=202+(i//4)*545
            put(x,y,label,26,INK,True)
            board.paste(img,(x,y+44))
    art.line((40,1279,1940,1279),fill='#acb2b4',width=2)
    put(40,1299,name+'    /    '+HOME[name]+'.glb    /    combined bounds matched    /    +Y up    /    +Z front',21)
    put(1455,1299,'LOCAL RENDER    /    STATIC POSE',21,INK,True)
    filename=Path(filename)
    if filename.suffix.lower() not in ('.jpg','.jpeg','.png'):raise ValueError('Use a PNG or JPEG preview')
    filename.parent.mkdir(exist_ok=True,parents=True)
    board.save(filename,quality=94)
