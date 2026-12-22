// The worn floor. park/worn.py works out where feet go and saves one small picture; the floor shader in light.mjs reads it.
// Lanes lose a little of their polish and colour, scuffs gather where people stand, dust stays along the edges, and brass
// that is stepped on gets brighter.
import * as T from 'three'
import url from './worn.webp?inline'
export const worn={uPkWorn:{value:null},uPkWear:{value:1}}
const blank=new T.DataTexture(new Uint8Array([0]),1,1,T.RedFormat);blank.needsUpdate=true;worn.uPkWorn.value=blank
new T.TextureLoader().load(url,t=>{Object.assign(t,{format:T.RedFormat,flipY:false,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,colorSpace:T.NoColorSpace,unpackAlignment:1});worn.uPkWorn.value=t;globalThis.study?.draw?.()})
/** Shader text: declarations, then the change to a floor's colour and polish. */
export const WORN={head:`
#if defined(PARK_GLOSS)
uniform sampler2D uPkWorn;uniform float uPkWear;
float pkDot(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float pkGrain(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(pkDot(i),pkDot(i+vec2(1.,0.)),f.x),mix(pkDot(i+vec2(0.,1.)),pkDot(i+1.),f.x),f.y);}
#endif
`,body:`
#if defined(PARK_GLOSS)
{	vec3 pkF=cameraPosition-vViewPosition*mat3(viewMatrix);
	float pkL=pkF.y<-2.?0.:pkF.y<4.?1.:pkF.y<10.?2.:3.;
	vec2 pkQ=vec2((pkF.x+72.)/114.,(2.-pkF.z)/92.);
	if(pkQ.x>.002&&pkQ.x<.998&&pkQ.y>.002&&pkQ.y<.998){
	vec2 pkU=vec2(pkQ.x/3.,(pkL+pkQ.y)/4.);
	float pkFeet=texture2D(uPkWorn,pkU).r*uPkWear,pkScuff=texture2D(uPkWorn,pkU+vec2(1./3.,0.)).r*uPkWear,pkDust=texture2D(uPkWorn,pkU+vec2(2./3.,0.)).r*uPkWear;
	vec2 pkP=pkF.xz;
	float pkFine=pkGrain(pkP*vec2(7.,2.3))*.5+pkGrain(pkP.yx*vec2(11.,3.1)+9.)*.5,pkPatch=pkGrain(pkP*.9+4.);
	float pkLane=smoothstep(.12,.85,pkFeet*(.72+.5*pkPatch)),pkMetal=smoothstep(.3,.6,metalnessFactor);
	float pkLum=dot(diffuseColor.rgb,vec3(.3,.59,.11));
	vec3 pkRub=mix(diffuseColor.rgb,vec3(pkLum)*vec3(1.1,1.03,1.),.42)*1.3+.018;
	diffuseColor.rgb=mix(diffuseColor.rgb,pkRub,pkLane*(.55+.6*pkFine)*(1.-pkMetal));
	float pkMark=smoothstep(.56,.72,pkGrain(pkP*vec2(5.,17.))*pkGrain(pkP.yx*vec2(4.,13.)+3.)*1.9)*max(pkScuff,pkLane*.45);
	diffuseColor.rgb*=(1.-.3*pkMark)*(1.-.34*pkDust*(.6+.5*pkPatch));
	roughnessFactor=mix(roughnessFactor,max(roughnessFactor,.56+.26*pkFine),pkLane*.85*(1.-pkMetal));
	roughnessFactor=mix(roughnessFactor,.16,pkLane*pkMetal*.8);
	roughnessFactor=min(1.,roughnessFactor+.35*pkDust+.2*pkMark);
	}
}
#endif
`}
