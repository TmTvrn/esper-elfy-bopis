"""Shared surface finishes and form helpers for the second Cabinet 13 group."""
import sys
from pathlib import Path
import numpy as np
from math import sin, cos, pi, tau
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'matron_clutch'))
from cabinet import Studio, rgb, mix, cut, ellipse, point

def finish(ink,family,u,v,i,base,rough,metal):
    seed=np.random.default_rng(127713+i)
    grain=seed.standard_normal(u.shape)
    a=(u-.5)*tau
    x=np.sin(a)
    y=np.sin((v-.5)*pi)
    b=np.cos(a)
    fx=x*np.cos(pi*(v-.5))
    k=tau*v
    ripple=np.cos(7*a+1.23*np.sin(4*k)+sin(i))*np.sin(6*k+.8*np.cos(11*a))
    shade=1.03+.034*ripple-.07*x-.21*v**3+.024*grain
    paint=base*shade[...,None]
    ao=.988-.11*v**3
    relief=.009*grain
    emission=np.zeros_like(paint)
    def dye(to,w):
        nonlocal paint
        paint=mix(paint,to,w)
    def cloth(o):
        nonlocal paint,ao,relief,rough
        w=max(5,round(u.shape[1]/6))
        h=max(6,round(u.shape[0]/5))
        warp=np.sin(w*a+1.4*np.cos(3*k))
        weft=np.cos(h*k+1.2*np.sin(8*a))
        crimp=warp*weft
        ridge=np.sin(a*8+.6*np.sin(3*k)+i*.5)+.45*np.cos(a*17+1.5*np.sin(5*k))
        paint*=cut(1+.037*crimp+.077*ridge+.05*grain)[...,None]*1.025
        relief+=.21*ridge+.06*crimp+.048*grain
        border=np.minimum(v,1-v)
        hemming=np.exp(-((border-.21)/.026)**2)
        stitch=np.exp(-((border-.22)/.097)**2)*cut((np.cos(a*max(7,round(w*.36)))+.1)*5)
        if o in ('frayed','tweed','velvet'):
            ao-=.27*hemming
            dye('311724',.53*hemming)
            relief-=.28*hemming
        if o=='frayed':
            dye('e5c08a',stitch*.79)
            relief+=.26*stitch
        if o=='velvet':
            nap=(.33+.17*np.cos(4*a+k)+.04*grain)*cut((abs(x)-.52)*2.1)
            dye('928098',nap*.7)
            rough=rough-.09*nap
        if o=='quilt':
            l=np.cos(11*a+9*k)
            r=np.cos(11*a-9*k)
            patch=(1-l)*(1-r)*.25
            bevel=np.maximum(l,r)
            ao-=.22*cut((bevel-.78)*5)
            paint*= (.85+.26*patch)[...,None]
            relief+=.8*patch
        if o=='bandage':
            stripe=2*a+5.7*k+.45*np.sin(3*a)
            tuck=cut((np.cos(stripe)-.88)*9)
            dye('362d36',.68*tuck)
            relief+=.225*np.sin(stripe)-.17*tuck
    if family in ('wool','frayed','tweed','quilt','velvet','bandage'):
        cloth(family)
    if family in ('joint','pale','frost'):
        vein=np.sin(21*a+2.8*np.sin(k)+.33*np.sin(11*k))
        relief+=.04*vein+.018*ripple
        paint*= (1+.03*vein+.04*ripple)[...,None]
        dye('e09283',.45*(cut((v-.56)*2.4) if family=='joint' else .32*ellipse(fx,y-.34,.76,.32)))
        if family=='pale':
            cheeks=(ellipse(fx-.53,y-.25,.3,.21)+ellipse(fx+.53,y-.25,.3,.21))*cut(b*5)
            dye('c57480',.65*cheeks)
            eyes=(ellipse(fx-.57,y+.005,.33,.3)+ellipse(fx+.57,y+.005,.33,.3))*cut(b*5)
            dye('47363f',.86*eyes)
        if family=='frost':
            dye('c5fbeb',.13+.16*cut(vein))
            dye('fff4fa',.54*cut((abs(x)-.7)*3))
            emission=paint*.055
    if family in ('lash','locks','thread','brush'):
        strand=np.cos(17*a+1.8*np.sin(2*k)+i)
        weave=np.sin(4*a+8*k)
        dye('311d2a',.32*cut(strand-.04))
        relief+=strand*.13
        if family=='thread' or family=='brush':
            relief+=.33*weave
            dye('381819',.52*cut(weave))
    if family in ('onyx','eye','gem','coal','scale'):
        r=np.hypot(fx,y)
        p=np.arctan2(y,fx)
        gl=ellipse(fx+.34,y+.37,.135,.11)*cut(7*b)
        if family=='eye':
            light=np.sin(31*p+np.sin(42*p)+r*4)
            paint*= (.88+.15*light+.45*y)[...,None]
            dye('231027',cut((r-.76)*7)*.85)
            dye('141022',cut((1-(fx/.228)**2-(y/.58)**2)*9)*cut(b*12))
            dye('fff8ea',cut(gl*2))
            emission=paint*.17
            relief+=.018*light
        if family=='gem':
            dye('411626',cut(y+.35)*.8)
            dye('f8ad77',ellipse(fx,y-.53,.72,.23)*.45)
            emission=paint*.13
        if family=='onyx':
            dye('6f393a',.75*ellipse(fx,y-.48,.74,.39))
            dye('ffe7c3',.86*gl)
        if family=='coal':
            d=np.sin(19*a+np.sin(12*k))*np.cos(15*k+np.sin(7*a))
            g=np.sin(36*a+.8*np.sin(29*k))*np.cos(25*k+.5*np.cos(17*a))
            dye('21141c',.48*cut(-ripple+.1))
            dye('dbc1ad',.25*cut(grain-.97))
            relief+=.54*ripple+.18*d+.066*g+.065*grain
            rough=rough+.2*d+.065*grain
        if family=='scale':
            # Several overlapping rows of tiny irregular oval grains.
            rows=round(max(4,paint.shape[0]/7.5))
            cols=round(max(5,paint.shape[1]/6.2))
            t=v*rows+.054*grain
            s=u*cols+.5*np.floor(t)+.04*grain
            dx=(s%1-.5)*2
            dy=(t%1-.5)*2
            bead=cut(1-dx**2-dy**2)
            relief+=.91*bead+.17*ripple+.045*grain
            ao-=.4*(1-bead)
            dye('938381',.46*ellipse(dx+.29,dy+.42,.47,.33))
            dye('120e17',.72*cut(.53-bead))
            rough=rough+.13*(1-bead)
    if family=='spark':
        emission=paint*.86
    if family=='brass':
        dye('573527',.32*cut(grain-.68)+.2*cut(ripple))
        relief+=.1*ripple+.035*grain
    return paint,relief,cut(ao),cut(rough),metal,emission

def publish(studio,filename,assemblies=1):
    target=Path(filename).resolve().parent
    studio.export(target)
    if assemblies!=1:
        # The hovering parts deliberately travel with the single pickup root.
        assert 1<assemblies<10
        asset=target/(studio.name+'.glb')
        data=asset.read_bytes()
        old=b'"expected_assemblies":1'
        assert data.count(old)==1
        asset.write_bytes(data.replace(old,old[:-1]+str(assemblies).encode()))

def line(p,q,t):
    return tuple(a+t*(b-a) for a,b in zip(p,q))
