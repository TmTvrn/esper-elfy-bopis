from w4lib import *
def aces(jid, box, rect, lines, note):
    j=Job(jid)
    face=Image.fromarray(cv2.cvtColor(j.img,cv2.COLOR_BGR2RGBA))
    j.save(face,'face.png',quad=[[0,0],[j.W,0],[j.W,j.H],[0,j.H]],method='full-frame flat print artwork (master is the box-front art itself, no room background); identity copy as RGBA',face='front panel')
    j.cutout(face.crop(box).convert('RGB'),'mark.png',['--mode','grabcut','--rect',rect,'--pad','8','--shadow','drop'],crop_in_face=list(box),mark='3 ACES SPLASH badge')
    j.type({"badge":{"shape":"rect","fill":"#14285e","stroke":"#c9d2e0","stroke_width":4,"rx":28},"padding":26,"lines":lines,"mark_lines":1,
      "source":{"board":"water","prompt":jid+'.txt',"proposed_use":"3 Aces "+TASKS[jid]['title'],"files":[j.mrel],"notes":note}})
    j.proof()
L=lambda t,s,c,**k: dict(text=t,font="Inter Display",weight=900,size=s,case="upper",fill=c,**k)
aces('gear/three-aces-splash-targets',(400,640,850,822),'12,10,426,170',
  [L("3 Aces",120,"#ffffff",tracking=-0.01,outline={"color":"#0b1838","width":12}),
   L("Splash",74,"#8fd933",tracking=0.02,outline={"color":"#0b1838","width":10},gap=0)],
  "Master badge: beveled white 3 ACES over lime SPLASH; re-set in Inter Display Black. No other copy.")
aces('gear/three-aces-water-blaster',(20,505,490,735),'12,12,446,206',
  [L("3 Aces",120,"#ffffff",tracking=-0.01,outline={"color":"#0b1838","width":12}),
   L("Splash",74,"#8fd933",tracking=0.02,outline={"color":"#0b1838","width":10},gap=0),
   dict(text="Triple Spray",font="Inter",weight=700,size=34,tracking=0.12,case="upper",fill="#d7dde6",gap=16)],
  "Master badge: beveled white 3 ACES, lime SPLASH, small silver TRIPLE SPRAY; re-set in Inter Display Black and Inter Bold.")
