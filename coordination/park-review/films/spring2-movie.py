from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,subprocess,base64,time
from math import pi,sin,cos
folder=Path('.')
doc=Path(sys.argv[1])
fps=24
movie=sys.argv[2]
test='check' in sys.argv
frames=1 if test else fps
cmd=['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-f','image2pipe','-vcodec','mjpeg','-r',str(fps),'-i','-','-pix_fmt','yuv420p','-vcodec','libx264','-threads','3','-preset','fast','-crf','16','-movflags','+faststart','-n',str(folder/(movie+'-silent.mp4'))]
shots=[
 (0,2,30,32,1,.955,.018,-.022),
 (6,4,32,36,.91,.62,.025,.172),
 (1,4,36,40,.985,.905,-.068,.018),
 (5,3,40,43,.883,.841,.051,.014),
 (3,7,43,50,1.02,.944,.042,.025),
 (4,8,55,63,.85,.925,-.14,.025),
 (1,3,65,68,.841,.982,.031,-.038),
]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 p=b.new_page(viewport={'width':1280,'height':720},reduced_motion='reduce')
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)[:150]))
 text=doc.read_text().replace('<main>', '''<style>#frame{position:fixed!important;inset:0!important;width:1280px!important;height:720px!important}</style>
 <script>window.requestAnimationFrame=fn=>{window.renderFrame=fn}</script><main>''')
 p.set_content(text,timeout=30000)
 print('Loaded',p.evaluate("document.getElementById('scene').width"),errors,flush=True)
 ff=None if test else subprocess.Popen(cmd,stdin=subprocess.PIPE)
 T=time.time()
 p.evaluate('''()=>{const c=document.getElementById('scene');c.focus();window.shot=(i,first,ts,scale,turn,tilt)=>{
 if(first){
 document.querySelectorAll('#poses button')[i].click()
 window.prev={turn:0,tilt:0,scale:1}
 }
 const s=document.getElementById('clock');s.value=ts;s.dispatchEvent(new Event('input'))
 c.dispatchEvent(new WheelEvent('wheel',{deltaY:(scale-prev.scale)/.00065}))
 document.dispatchEvent(new KeyboardEvent('keydown',{key:'_'}))
 window.renderFrame(0)
 window.prev={turn,tilt,scale}
 return c.toDataURL('image/jpeg',.978).split(',')[1]
 }}''')
 # Directional adjustment uses real pointer events, the same control as dragging in the viewer.
 p.mouse.move(640,360);p.mouse.down()
 for j,(view,length,t1,t2,start,end,turn,tilt) in enumerate(shots):
  total=frames*length if not test else 2
  baseX=640;baseY=360
  p.mouse.up();p.mouse.move(baseX,baseY);p.mouse.down()
  for i in range(total):
   f=i/(total-1)
   u=.5-.5*cos(pi*f)
   if i:p.mouse.move(baseX+u*turn/.004,baseY+u*tilt/.004)
   frame=base64.b64decode(p.evaluate('([i,first,ts,scale,turn,tilt])=>window.shot(i,first,ts,scale,turn,tilt)',[view,i==0,t1+(t2-t1)*f,start+(end-start)*u,turn,tilt]))
   if i in (0,total-1): (folder/f"{movie}-{j}-{i}.jpg").write_bytes(frame)
   if not test: ff.stdin.write(frame)
  print('Shot',j,view,total,round(time.time()-T,1),'s',errors[:1],flush=True)
  assert not errors
 if ff:
  ff.stdin.close()
  assert ff.wait()==0
 b.close()
