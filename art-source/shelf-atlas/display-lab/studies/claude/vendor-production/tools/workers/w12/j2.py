from lib import *
import subprocess, lettering as LT
from PIL import ImageDraw, ImageFont, ImageFilter
job='retail/thrum-nectar'; d=jdir(job); M=A+'thrum/thrum-face.png'
f=rgba(M); f.save(d/'face.png',optimize=True)
rec(d/'face.png',job,M,{'crop_quad_TL_TR_BR_BL':[[0,0],[1254,0],[1254,1254],[0,1254]],'method':'flat full-bleed label art, copied without warp','face':'jar label'})
meta=json.load(open(SCR/'_pol_meta.json'))
pol=Image.open(SCR/'_pol_final.png'); pol.save(d/'pollinator.png',optimize=True)
rec(d/'pollinator.png',job,M,{'method':'paper outside a hand-drawn region polygon (excludes the flowers and THRUM lettering) replaced by the paper median; tools/cutout.py cutout() mode=flat holes=punch tol=45; enclosed holes <3000 px, or inside the reservoir ellipse, refilled with source pixels (see-through glass keeps the paper behind it); stray letter fragments and specks removed','params':meta,'face':'three-loop pollinator with reservoir, nectar thread and drop'})
# seal
S=1024; seal=Image.new('RGBA',(S,S),(0,0,0,0)); dr=ImageDraw.Draw(seal)
c=S//2; R=500
rng=np.random.default_rng(7); paper=np.full((S,S,3),(243,226,195),np.float32)+rng.normal(0,4,(S,S,1))
paper=Image.fromarray(np.clip(paper,0,255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)).convert('RGBA')
m=Image.new('L',(S*4,S*4),0); ImageDraw.Draw(m).ellipse((4*(c-R),4*(c-R),4*(c+R),4*(c+R)),fill=255); m=m.resize((S,S),Image.LANCZOS)
seal.paste(paper,(0,0),m)
big=Image.new('RGBA',(S*4,S*4),(0,0,0,0)); bd=ImageDraw.Draw(big)
bd.ellipse((4*(c-R+8),)*2+(4*(c+R-8),)*2,outline=(184,128,40,255),width=4*14)
bd.ellipse((4*(c-R+34),)*2+(4*(c+R-34),)*2,outline=(90,20,36,255),width=4*3)
big=big.resize((S,S),Image.LANCZOS); seal.alpha_composite(big)
p=pol.copy(); p.thumbnail((620,600),Image.LANCZOS); seal.alpha_composite(p,(c-p.width//2,118))
fp=LT.resolve('Caladea',400,False); font=ImageFont.truetype(fp,86)
txt='THRUM'; track=34; widths=[font.getlength(ch) for ch in txt]; tw=sum(widths)+track*(len(txt)-1); x=c-tw/2
for ch,w_ in zip(txt,widths):
    dr.text((x,744),ch,font=font,fill=(90,20,36,255)); x+=w_+track
seal.save(d/'seal.png',optimize=True)
rec(d/'seal.png',job,M,{'method':'composited: ivory disc with light grain, gold outer ring and burgundy keyline, pollinator.png centred, THRUM set in Caladea Regular (SIL OFL 1.1), tracked','params':{'diameter_px':1000,'canvas':[S,S],'pollinator_box':[620,600],'font':fp},'face':'circular lid seal'})
# vector
v=subprocess.run([PY,str(VP/'tools/vectorize.py'),str(d/'pollinator.png'),str(d/'pollinator.svg'),'--colors','8','--simplify','5','--transparent','--max-size','1024','--preview',str(SCR/'_pol_svg.png'),'--json',str(SCR/'_pol_svg.json')],capture_output=True,text=True)
print(v.stdout,v.stderr[-500:])
rec(d/'pollinator.svg',job,M,{'method':'tools/vectorize.py --colors 8 --simplify 5 --transparent --max-size 1024 on pollinator.png','vectorize_report':json.load(open(SCR/'_pol_svg.json')),'face':'pollinator vector (posterised; the translucent membranes become flat tones, so use pollinator.png for hero sizes)'})
spec={'lines':[{'text':'THRUM','font':'Caladea','weight':400,'size':120,'tracking':0.55,'case':'upper','fill':'#5a1424'},
               {'text':'Nectar','font':'Caladea','weight':400,'italic':True,'size':48,'tracking':0.12,'case':'as-is','fill':'#b8802a','gap':20}]}
tp=do_type(job,d,M,spec)
proof(job,M,d/'face.png',d/'pollinator.png',d/'seal.png')
print('ok')
