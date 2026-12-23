// The light of the Turn of the Tide, as the lens paints it: a bright lip of foam running out from the spring, and a web of light behind it.
// motion/turn-of-the-tide.mjs runs the show and moves these numbers.
import * as T from 'three'

/** the middle of the spring, on the plan */
export const CX = 0,
  CZ = 28
/** x: how far the wave has run in metres, y: its strength, z: seconds for the web of light. */
export const tide = {uTide: {value: new T.Vector3(-1, 0, 0)}}
// A web of light like the one on the pool, but in all three directions, so walls and ceilings carry it too.
export const TIDE = `
uniform vec3 uTide;
float web(vec3 p,float t){
 vec3 q=p*1.7;q+=.6*sin(q.yzx*1.15+vec3(t*.9,-t*.7,t*.8));q+=.35*sin(q.zxy*2.1+vec3(-t*.8,t*.6,t));
 float a=abs(sin(q.x+q.z*.6)+sin(q.y*1.1-q.x*.5+1.)+sin(q.z*.9-q.y*.7+2.));a=max(0.,1.-a*.8);return a*a*a*a*1.5+a*.16;
}
vec3 turnOfTide(vec3 c,vec3 w){
 float d=length(w.xz-vec2(${CX}.,-${CZ}.))+1.1*sin(atan(w.z+${CZ}.,w.x)*7.)+.18*w.y,f=uTide.x-d;
 if(f<-2.||f>34.)return c;
 // A bright lip of foam runs in front; behind it the web of light swims for a dozen metres and thins out.
 float lip=exp(-f*f*1.8),wake=smoothstep(0.,1.6,f)*exp(-max(f,0.)*.085),far=mix(1.,.7,clamp(uTide.x/110.,0.,1.));
 float top=max(c.r,max(c.g,c.b)),lamp=smoothstep(.6,1.3,top);vec3 own=.35+.85*c/(top+.2);
 return c*(1.+uTide.y*lamp*(1.2*lip+.25*wake))+uTide.y*far*(1.-.8*smoothstep(.3,1.,top))*own*(vec3(.6,1.3,1.2)*lip*.6+vec3(.08,.95,1.05)*wake*web(w,uTide.z));
}
`
