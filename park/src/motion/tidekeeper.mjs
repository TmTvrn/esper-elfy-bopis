// The Tidekeeper breathes, looks about and rocks its boats. Everything starts from the still pose at t = 0.
import {ctx} from '../core/scene-context.mjs'
import {every} from '../core/clock.mjs'
const Z=-28,sin=Math.sin
/** How far the arm with the gift boat is raised, 0 to 1. Set by the act in attic-acts.mjs. */
export const lift={arm:0}
export function runTidekeeper(){
 const all={};for(const o of ctx.group('spring').children)if(o.userData.moving)all[o.name]=[o,o.position.clone()]
 // shift from the still place, and turn about the spring's own axis
 const set=(n,x,y,a=0)=>{const q=all[n];if(!q)return;const [o,p]=q,c=Math.cos(a),s=sin(a),dx=p.x,dz=p.z-Z;o.position.set(dx*c+dz*s+x,p.y+y,Z-dx*s+dz*c);o.rotation.y=a}
 // the gaze holds, then drifts to the next place: left, right, up to the galleries, back to the gate
 const look=[0,0],LOOK=[[0,0],[.18,-.03],[-.18,.02],[.04,.11],[0,0]],gaze=t=>{const u=Math.max(0,t)/6.5%(LOOK.length-1),i=Math.floor(u),k=Math.min(1,Math.max(0,(u-i-.72)/.28)),e=k*k*(3-2*k);for(const j of [0,1])look[j]=LOOK[i][j]+(LOOK[i+1][j]-LOOK[i][j])*e;return look}
 every(t=>{const b=.05*sin(t*.55),[gx,gy]=gaze(t)
  set('tide-head',0,b);set('tide-pupils',gx+(.2-gx)*lift.arm,gy+b+(.1-gy)*lift.arm);set('tide-fin',0,b*.8,.012*sin(t*.4));set('tide-arm',0,.09*sin(t*.5)+.95*lift.arm,.022*sin(t*.31))
  set('tide-boats',0,.022*sin(t*1.1),.1*sin(t*.09));set('village',0,.09*sin(t*.23),.02*sin(t*.13));set('motes',0,.16*sin(t*.2),t*.008)})
}
