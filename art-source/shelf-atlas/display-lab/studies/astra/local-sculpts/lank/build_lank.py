"""G714. The third elbow, dangling threads and the ball with finger dents."""
from stitches import *
PAL={
 'straw':('c18b44',.87,0,'tweed'),'rope':('c09467',.68,0,'thread'),
 'pants':('553d35',.8,0,'frayed'),'patch':('8c503d',.76,0,'frayed'),
 'indigo':('4c596a',.81,0,'frayed'),'felt':('897869',.8,0,'bandage'),
 'nail':('fff2d6',.43,.02,'plain'),'joint':('cd9c84',.45,.03,'joint'),
 'bone':('d8c5a2',.57,.01,'joint'),'face':('d5c6a9',.56,.01,'pale'),
 'moss':('434725',.72,.01,'locks'),'olive':('636438',.79,0,'brush'),
 'dark':('281a20',.21,.07,'onyx'),'blue':('8391b3',.32,.19,'gem'),
 'shine':('fff6d8',.19,.11,'spark'),'pore':('442b28',.81,0,'plain'),
 'ore':('746361',.41,.52,'coal'),'tar':('2d2330',.7,0,'plain')
}
def surface(ink,family,u,v,i,base,rough,metal):
    color,h,ao,r,m,e=finish(ink,family,u,v,i,base,rough,metal)
    if ink=='ore':
        x,y=np.sin((u-.5)*tau)*np.sin(pi*v),-np.cos(pi*v)
        d=.7*(x+y)
        t=.7*(x-y)
        dent=sum(np.exp(-((d-j*.49)/.128)**2-((t-j*.14)/.41)**4) for j in (-1,0,1))
        shadow=cut(dent*1.5)*cut(12*np.cos((u-.5)*tau))
        color=mix(color,'251b1c',.83*shadow)
        ao*=1-.32*shadow
        h=h*.38-1.1*shadow
    return color,h,ao,r,m,e

s=Studio(PAL,surface,'lank',5945,.407)
sweep,egg,body=s.sweep,s.egg,s.body
# A bowed spine exits the tunic almost parallel to the ground.
def hem(p,a,i):
    x,y,z=p
    if 0<i<7:
        q=(cos(8*a+.11*i)+.52*sin(13*a))*min(4,i*.85)
        return x+sin(a)*q,y+(9*sin(5*a)+11*cos(7*a) if i in (5,6) else 0),z+cos(a)*q
    return p
body([(136,113,0,0,0),(137,122,1,29,30),(135,154,0,33,38),(135,181,0,36,38),
      (136,203,-3,46,45),(135,236,-4,54,52),(134,237,-4,46,44),
      (134,216,0,0,0)],'straw',20,(289,204),.7,hem)
sweep([(136,164,0,31,30),(128,113,0,38,36),(145,74,-1,46,49),
       (185,52,0,45,53),(221,53,-3,48,56),(249,49,0,38),(261,46,1,27)],
      'straw',14,(282,210),.76)
sweep([(232,46,0,35),(269,54,2,27),(295,65,6,23),(324,71,9,24)],'bone',9,(100,76))
for j in range(3):
    sweep([(135+35*cos(a),166+j*7+4*sin(a+1.7*j),39*sin(a),5.7)
           for a in np.arange(13)*tau/13],'rope',4,(23,155),.64,True)
for j in range(2):
    sweep([(145,173,34,5),(155+j*5,202,40,4.4),(165+j*2,223,41,4),
           (157+j*9,252-j*25,52,3.8),(159+j*12,269-j*23,53,1)],'rope',5,(24,119))
# Weight is carried on two wrapped feet, separated in depth.
for side in (-1,1):
    dx=side*32
    z=side*-60
    p=(169+dx,256,z*.73)
    knee=(224+dx,396,z)
    heel=(138+1.39*dx,533,z-6)
    sweep([(132+dx*.56,199,side*-25,37),(144+dx*.74,234,z*.61,39),(*p,35),
           (183+dx,291,z*.9,30),(191+dx,302,z,26)],'pants',10,(127,152))
    sweep([(183+dx,283,z*.87,12),(204+dx,331,z,12),(218+dx,368,z,11),(*knee,14)],'bone',8,(68,76))
    for yy,h,x,r,col in [(291,41,184,24,'pants'),(321,32,198,24,'patch'),(351,31,211,21,'indigo')]:
        sweep([(x+dx,yy,z,r),(x+dx+13,yy+h,z,r-3)],col,8,(133,71))
    egg(knee,(19,18,19),'joint',8,4)
    sweep([(*knee,14),(201+dx,405,z,14),(174+dx,421,z+2,13),
           (159+dx,446,z+2,11),(*heel,13)],'bone',8,(117,122))
    def sh(t):
        return line((159+dx,446,z+2),heel,t)
    for a,b,r,ink in [(0,.33,16,'patch'),(.32,.73,15,'indigo')]:
        sweep([(*sh(a),r),(*sh(b),r-2)],ink,8,(95,62))
    x,_,d=heel
    sweep([(x+5,506,d,13),(x,528,d,20),(x,555,d,20)],'felt',8,(73,85))
    # The near and far soles both sit at the floor.
    body([(x,518,d,0,0),(x+2,532,d,22,23),(x+16,554,d,45,27),
          (x+27,567,d,64,27),(x+32,585,d,73,25),(x+26,592,d,62,23),
          (x+30,593,d,0,0)],'felt',10,(222,122),.79)
    sweep([(x-21,566,d+15,4),(x+9,549,d+24,4),(x+22,540,d+13,3.5)],'indigo',4)
# The far arm hooks round the ribs. The little hand clutches the back.
sweep([(214,70,-35,21),(206,103,-57,19),(191,155,-55,16),(187,176,-51,15)],'patch',8,(110,89))
sweep([(188,177,-55,16),(166,155,-24,15),(150,133,26,11)],'indigo',8,(78,83))
egg((147,128,34),(27,18,13),'bone',8,4,tilt=.44)
for i in range(4):
    sweep([(145,117+9*i,37,6),(125,105+11*i,43,5),
           (111+abs(i-2)*4,91+i*13,43,4),(106+abs(i-2)*4,88+i*13,43,0)],'joint',5)
sweep([(159,122,39,7),(151,107,44,5),(133,94,43,4)],'bone',5)
# The near sleeve has a visible patchwork edge at each bend.
sweep([(219,51,28,19),(235,67,57,16),(241,109,69,13),
       (245,156,67,12),(233,238,68,14)],'bone',9,(111,141))
sweep([(221,44,31,31),(232,55,54,29),(236,78,66,29),(237,119,66,23)],'straw',10,(130,130))
for top,bottom,x1,x2,r,ink in [(112,144,237,242,20,'pants'),(140,185,242,241,21,'patch'),(182,229,241,234,17,'indigo')]:
    sweep([(x1,top,68,r),(x2,bottom,68,r+1.6)],ink,9,(117,92))
for x,y,z,r in [(235,241,68,17),(307,283,91,16),(397,244,106,15)]:
    egg((x,y,z),(r,r,r),'joint',9,5)
sweep([(234,238,68,14),(252,249,75,16),(288,272,87,11),
       (306,284,91,13)],'bone',9,(115,112))
sweep([(304,285,91,14),(339,271,91,12),(372,257,102,9.8),
       (396,244,106,12)],'bone',9,(104,113))
sweep([(311,282,92,15),(334,272,96,18),(354,264,96,15)],'indigo',9,(106,66))
# A long open palm under the hovering stone. Five digits spread in depth.
sweep([(387,248,105,11,16),(401,244,106,15,26),(424,257,105,17,36),
       (447,270,108,14,35),(452,275,110,11,29)],'bone',10,(84,107))
for i,(bx,by,jx,jy,tx,ty) in enumerate([(447,256,478,257,508,221),(444,265,507,259,548,205),
                                          (438,271,522,281,568,237),(437,276,478,302,520,264)]):
    z=87+13*i
    sweep([(bx,by,z,9.2),((bx+jx)/2,by+(jy-by)*.62,z+5,6.2),(jx,jy,z+9,7.9),
           ((jx+tx)*.5+4,(jy+ty)*.5+5,z+10,5.5),(tx,ty+4,z+10,7),(tx+5,ty-3,z+9,0)],'bone',6,(50,104))
    egg((jx,jy,z+9),8.5,'joint',6,3)
sweep([(400,247,90,12),(429,245,77,10),(450,240,72,10),(465,238,72,0)],'joint',7,(51,90))
# Wide tear-streaked eyes and three breathing holes down the porcelain forehead.
egg((337,74,13),(54,54,46),'face',16,10,(301,214),tilt=-.07,bias=-.15)
for a in (-1,1):
    x=338+31*a
    egg((x,84-3*a,48),(18,20,11.5),'dark',11,7,(114,91),tilt=.24*a)
    sweep([(x-16,92-5*a,50,3),(x-8,98-3*a,54,5),(x+3,100-3*a,54,5),
           (x+15,92-2*a,49,3)],'blue',6,(41,91))
    egg((x-4,76-3*a,57),(3.1,3.5,2.7),'shine',6,4)
    sweep([(338+8*a,40,48,5),(338+15*a,58,55,7),
           (338+32*a,68-4*a,52,6),(338+48*a,75-4*a,36,4)],'face',7,(55,99))
    # Drooping folded flaps behind the ear, keeping the silhouette legible.
    sweep([(338+39*a,63,3,15,14),(338+43*a,99,0,12,8),(332+37*a,133,4,9,6),
           (326+37*a,174,4,7,3),(323+34*a,198-7*a,4,0)],'bone',7,(79,116))
for y in (62,72,82):
    egg((342,y,58.2),2.3,'pore',6,3)
sweep([(333,110,46,1.3),(346,106,48,2),(356,103,44,1.7)],'pore',5)
sweep([(349,105,47.7,3),(351,112,49,0)],'nail',5)
# Rope curls snake from a dark cap.
egg((337,42,4),(56,29,43),'moss',10,5,(116,117))
for side in (-1,1):
    for i in range(6):
        t=i*1.39
        z=39-i*13
        sweep([(339-side*15,31-i*2,z*.65,5.8),(338+side*17,28-i*2.6,z,6),
               (342+side*33,39-i*2+sin(t)*5,z*1.1,5.5),
               (344+side*54,40+sin(t)*10,z,4.6),
               (340+side*(64+4*sin(t)),63+cos(t)*22,z-4,2.7),
               (344+side*(65+4*sin(t)),80+cos(t)*29,z-4,0)],
              ['olive','moss','moss'][i%3],5,(31,102))
# Three diagonal, thumb-length depressions are actual dents in the ball.
def dents(p,a,i):
    c=np.array([461.,166.,103.])
    d=(np.array(p)-c)/54
    x,y,z=d
    q=.7*(x+y)
    t=.7*(x-y)
    f=sum(np.exp(-((q-j*.49)/.16)**2-((t-j*.14)/.45)**4) for j in (-1,0,1))
    return c+d*(54-12.5*f*max(z,0)**.3+1.15*sin(4*a)*cos(2*i))
egg((461,166,103),54,'ore',22,13,(321,259),design=dents)
publish(s,__file__,2)
