// The evening behind the windows of the Star Post, as one shader on the panes. Every layer lies as far behind the glass as it would in the park,
// so they shift against each other when you walk past. From outside the same panes are dark glass with a lattice of gold stars.
import {T} from '../../../style/pbr/kit.mjs'
import {NOISE} from '../../../style/pbr/noise.mjs'
import {room} from '../../../style/pbr/room-light.mjs'

const rgb = h => {
  const c = new T.Color(h)
  return `vec3(${[c.r, c.g, c.b].map(v => v.toFixed(4)).join()})`
}
/** Lantern pods on stalks: x, y as seen 4 m behind the glass, and how large. The first two stand where the picture has its street lamps. */
const PODS = [[-2.74, 2.8, 1.15], [-1.87, 2.25, 0.8], [0.45, 2.35, 0.7], [1.9, 2.75, 0.85], [3.45, 2.2, 0.7], [4.9, 2.95, 1], [-5.1, 2.5, 0.9], [7.2, 2.7, 1], [8.7, 2.2, 0.75], [16.2, 2.8, 1], [18, 2.2, 0.8], [20.6, 2.6, 1]]

/** panes: a geometry in the room's own frame, lying across z. */
export function night(panes) {
  const m = new T.ShaderMaterial({
    name: 'star post night',
    side: T.DoubleSide,
    uniforms: {uTime: room.uTime},
    vertexShader: `varying vec3 vL,vEye;void main(){vL=position;vEye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float uTime;varying vec3 vL,vEye;${NOISE}
      const vec3 PODS[${PODS.length}]=vec3[${PODS.length}](${PODS.map(p => `vec3(${p.map(v => v.toFixed(2)).join()})`).join()});
      float bell(float s){return .5*sqrt(max(0.,1.-s))+.5*pow(max(0.,1.-s),5.);} // half width of a bell roof, from its rim (0) to its tip (1)
      vec3 sky(float a,float e){
        vec3 c=mix(${rgb('#ff9a62')},${rgb('#e0609c')},smoothstep(-.03,.075,e));
        c=mix(c,${rgb('#8a50cc')},smoothstep(.05,.135,e));c=mix(c,${rgb('#3a48b4')},smoothstep(.15,.28,e));c=mix(c,${rgb('#1a2068')},smoothstep(.22,.6,e));
        vec2 u=vec2(a*3.4+uTime*.003,e*15.);
        float q=fbm(vec3(u,1.)),low=fbm(vec3(u-vec2(.06,.34),1.)),m=smoothstep(.43,.57,q)*smoothstep(-.02,.04,e)*(1.-smoothstep(.26,.46,e));
        c=mix(c,mix(${rgb('#5a40a4')},mix(${rgb('#ff8c86')},${rgb('#ffb47c')},smoothstep(.12,.02,e)),smoothstep(-.03,.11,q-low)),m*.86); // clouds, lit from below
        vec2 g=vec2(a,e)*90.,i=floor(g);float star=step(.965,h31(vec3(i,3.)))*smoothstep(.22,.04,length(fract(g)-.5))*smoothstep(.12,.3,e)*(1.-m);
        c+=star*(.5+.5*sin(uTime*1.3+h31(vec3(i,8.))*40.))*${rgb('#ffe8c8')};
        // two moons: a large rose one with rings of craters, a small pale one
        vec2 d=(vec2(a,e)-vec2(.315,.185))/.042;float r=length(d);
        c+=${rgb('#ff9ab8')}*.22*exp(-r*1.1);
        float dent=smoothstep(.34,.26,length(d-vec2(-.3,.25)))+smoothstep(.22,.15,length(d-vec2(.35,-.2)))+smoothstep(.16,.1,length(d-vec2(-.1,-.45)));
        c=mix(c,mix(${rgb('#ffd0c0')},${rgb('#b070c4')},smoothstep(-.5,.9,d.x*.7-d.y*.3))*(1.-.2*dent),smoothstep(1.04,.98,r));
        d=(vec2(a,e)-vec2(.062,.165))/.019;r=length(d);c+=${rgb('#fff0d0')}*.18*exp(-r);c=mix(c,mix(${rgb('#e8d4c0')},${rgb('#6a5cb4')},smoothstep(-.6,.7,d.x+d.y*.3)),smoothstep(1.06,.96,r));
        return c;
      }
      vec3 park(vec3 L,vec3 E){
        vec3 v=L-E;vec2 d=v.xy/max(v.z,.05);float px=length(fwidth(L.xy))+.0004;
        vec3 c=sky(d.x,d.y);
        #define AT(D) (L.xy+d*D)
        // hills in the haze
        vec2 p=AT(38.);float h=3.7+4.6*fbm(vec3(p.x*.075,2.,0.));c=mix(c,mix(${rgb('#7c54b0')},${rgb('#b4609c')},smoothstep(h,1.,p.y)),smoothstep(px*3.,-px*3.,p.y-h));
        p=AT(24.);h=2.2+4.2*fbm(vec3(p.x*.12,9.,0.));c=mix(c,mix(${rgb('#4c3c94')},${rgb('#6e4a9c')},smoothstep(h,0.,p.y)),smoothstep(px*2.5,-px*2.5,p.y-h));
        // the lands of the park: broad bell roofs with a lantern room under each
        for(int k=0;k<2;k++){
          float D=k==0?19.:11.,W=k==0?6.2:7.4,aa=px*(D+9.)/9.;p=AT(D);p.x+=k==0?1.:-2.4;
          float id=floor(p.x/W),n=h31(vec3(id,float(k),4.)),n2_=h31(vec3(id,float(k),9.));
          vec2 q=vec2((fract(p.x/W)-.5-.22*(n-.5))*W,p.y);
          float top=(k==0?4.4:3.7)+1.9*n,rim=top-1.05-.7*n2_,wide=1.35+.75*n2_;
          float s=(q.y-rim)/(top-rim),in_=smoothstep(aa,-aa,abs(q.x)-wide*bell(s))*step(0.,s)*step(s,1.);
          float room_=smoothstep(aa,-aa,abs(q.x)-wide*.52)*step(q.y,rim);
          float s2=(q.y-(rim-1.15))/.5,skirt=smoothstep(aa,-aa,abs(q.x)-wide*(.55+.62*(1.-s2)*(1.-s2)))*step(0.,s2)*step(s2,1.);
          vec3 dark=k==0?${rgb('#43348c')}:${rgb('#2c2668')},rose=k==0?${rgb('#a8589c')}:${rgb('#7c4490')};
          float rib=abs(fract(q.x/(wide*max(bell(s),.05))*2.5)-.5)*2.;
          c=mix(c,mix(dark,rose,clamp(.55*smoothstep(.2,1.,q.x/wide*-1.)+.3*s+.12*rib,0.,1.)),max(in_,skirt));
          // under it a room of paper, lit from inside, between dark ribs
          float deep=(rim-q.y)/1.15,belly=sqrt(max(.02,1.-pow(abs(min(deep,.45)*2.-.9),2.4)*.75))*wide*.5;room_=smoothstep(aa,-aa,abs(q.x)-belly)*step(q.y,rim)*step(deep,3.);
          vec2 w=vec2(q.x/belly*2.1,deep*1.55-.2);w.x+=.5*mod(floor(w.y),2.);vec2 wi=floor(w);w=(fract(w)-.5)*vec2(1.25,.62-.2*h31(vec3(wi,id+8.)));w.y-=.05;float eye=smoothstep(.23,.17,length(w)),ring_=smoothstep(.3,.26,length(w)),on=step(.46,h31(vec3(wi,id+3.)));
          vec3 hull=mix(dark*.75,rose*.8,.5-.5*q.x/belly);hull=mix(hull,dark*.4,ring_);
          c=mix(c,mix(hull,mix(${rgb('#e8682c')},${rgb('#ffcc80')},smoothstep(.22,0.,length(w)))*.85,eye*on),room_);
          vec2 b=vec2(fract(q.x*2.6)-.5,(q.y-rim-.03)*2.6);float bulb=exp(-dot(b,b)*26.)*step(abs(q.x),wide);c+=${rgb('#ffb060')}*bulb*1.1;
          c+=${rgb('#ffc878')}*(smoothstep(.12+aa,.12-aa,length(q-vec2(0.,top+.08)))+.35*exp(-length(q-vec2(0.,top+.08))*4.));
          c+=${rgb('#ff8a4a')}*.13*exp(-abs(q.y-rim+.5)*1.1)*exp(-abs(q.x)*.45);
        }
        // round trees, then stalks with their lantern pods, then the hedge in front
        p=AT(7.);h=1.7+1.5*fbm(vec3(p.x*.33,5.,0.))+.32*abs(sin(p.x*1.7+3.*n3(vec3(p.x*.6,1.,1.))));float leafy=fbm(vec3(p*5.,3.));
        c=mix(c,mix(${rgb('#20244e')},${rgb('#3c4a7c')},smoothstep(.35,.75,leafy)*smoothstep(h-1.4,h,p.y)),smoothstep(px*2.,-px*2.,p.y-h+.12*(leafy-.5)));
        {vec2 g=p*vec2(1.6,1.9),i=floor(g),o=vec2(h31(vec3(i,1.)),h31(vec3(i,2.)))*.7-.35;float on=step(.6,h31(vec3(i,5.)));c+=${rgb('#ffb468')}*on*(exp(-dot(fract(g)-.5-o,fract(g)-.5-o)*110.)*2.8+.3*exp(-length(fract(g)-.5-o)*7.))*smoothstep(h+.2,h-.3,p.y);}
        {vec2 g=p*vec2(4.3,4.9)+3.,i=floor(g),o=vec2(h31(vec3(i,11.)),h31(vec3(i,12.)))*.7-.35;float on=step(.62,h31(vec3(i,15.)))*(.4+.6*h31(vec3(i,16.)));c+=${rgb('#ffa050')}*on*exp(-dot(fract(g)-.5-o,fract(g)-.5-o)*110.)*2.6*smoothstep(h+.1,h-.3,p.y)*smoothstep(.9,1.7,p.y);}
        p=AT(4.);
        for(int i=0;i<${PODS.length};i++){
          vec2 q=(p-PODS[i].xy)/PODS[i].z;if(abs(q.x)>2.2)continue;float a=px*1.45;
          float sway=.16*sin(q.y*1.3)*smoothstep(-.2,-1.6,q.y),stalk=smoothstep(a,-a,abs(q.x-sway)-.028)*step(q.y,-.2);
          c=mix(c,${rgb('#241c48')},stalk);
          vec2 arm=vec2(abs(q.x),q.y+.36);c=mix(c,${rgb('#2c2150')},smoothstep(a,-a,abs(length(arm-vec2(0.,.1))-.16)-.018)*step(arm.y,.1));
          float t=(q.y+.24)/.5,belly=.215*sqrt(max(0.,1.-pow(abs(t*2.-.9),2.6))),glass=smoothstep(a,-a,abs(q.x)-belly)*step(0.,t)*step(t,.93);
          float seam=smoothstep(.75,.98,abs(sin(q.x/max(belly,.02)*4.2)));
          c=mix(c,mix(${rgb('#ff8c34')},${rgb('#ffe2a0')},exp(-dot(q,q)*22.))*(1.55-.7*seam),glass);
          float c1=(q.y-.13)/.3;c=mix(c,mix(${rgb('#3a2a58')},${rgb('#a8604c')},.6*step(c1,.14)),smoothstep(a,-a,abs(q.x)-.3*bell(c1))*step(0.,c1)*step(c1,1.));
          c+=${rgb('#ff9a48')}*.42*exp(-length(q)*2.6);
        }
        p=AT(1.6);h=1.02+.55*fbm(vec3(p.x*.8,7.,0.))+.09*abs(sin(p.x*6.5+4.*n3(vec3(p.x*2.,3.,1.))));leafy=n3(vec3(p*11.,3.))*.6+n3(vec3(p*27.,8.))*.4;
        c=mix(c,mix(${rgb('#161a3c')},${rgb('#31506a')},smoothstep(.45,.8,leafy)*smoothstep(h-.7,h,p.y)),smoothstep(px*1.4,-px*1.4,p.y-h+.1*(leafy-.5)));
        c=mix(c,${rgb('#5c5890')},.5*smoothstep(2.1,.9,L.y));c=mix(c,vec3(dot(c,vec3(.3,.5,.2))),.08); // blue mist over the lawns
        // the glass: a breath of the lit hall in it, and wiped streaks
        float sheen=smoothstep(.55,.8,n3(vec3(L.x*.9-L.y*.8,L.x*.2+L.y*.3,2.)));c=mix(c,c*1.12+vec3(.035,.026,.05),.35+.65*sheen);
        c+=vec3(.05,.045,.07)*smoothstep(.62,.85,n3(vec3(L.x*9.+L.y*6.,L.y*1.1-L.x,5.)))*smoothstep(.5,.75,n3(vec3(L.xy*1.4,7.)));
        return c;
      }
      vec3 outside(vec2 p){
        vec3 c=mix(${rgb('#171038')},${rgb('#2c1e5c')},fbm(vec3(p*.7,2.)));vec2 g=vec2(p.x+p.y,p.x-p.y)*1.15,f=abs(fract(g)-.5);float aa=length(fwidth(g))*.7;
        c=mix(c,${rgb('#b98a3c')}*.8,smoothstep(.012+aa,.012,.5-max(f.x,f.y)));
        vec2 k=(fract(p*1.15*mat2(1.,1.,1.,-1.)+.5)-.5);k*=mat2(.7071,.7071,-.7071,.7071);k=abs(k);float s=min(k.x+3.4*k.y,k.y+3.4*k.x);
        return mix(c,${rgb('#ffcf78')},smoothstep(.15+aa,.15,s));
      }
      void main(){vec3 c=gl_FrontFacing?park(vL,vEye):outside(vL.xy);gl_FragColor=vec4(c*.78,1.);}`,
  })
  const mesh = new T.Mesh(panes, m)
  mesh.name = 'night'
  return mesh
}
