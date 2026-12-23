// The worn floor. park/worn.py works out where feet go and saves one small picture; the floor shader in light.mjs reads it.
// Lanes lose a little of their polish and colour, scuffs gather where people stand, dust stays along the edges, and brass
// that is stepped on gets brighter.
import * as T from 'three'
import url from '../../assets/worn-floor.webp?inline'
import {requestRedraw} from '../core/redraw.mjs'
export const worn = {uPkWorn: {value: null}, uPkWear: {value: 1}}
const blank = new T.DataTexture(new Uint8Array([0]), 1, 1, T.RedFormat)
blank.needsUpdate = true
worn.uPkWorn.value = blank
new T.TextureLoader().load(url, t => {
  Object.assign(t, {
    format: T.RedFormat,
    flipY: false,
    generateMipmaps: false,
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
    colorSpace: T.NoColorSpace,
    unpackAlignment: 1,
  })
  worn.uPkWorn.value = t
  requestRedraw()
})
/** Shader text: declarations, the change to a floor's colour and polish, and the weather on everything that stands on it. */
export const WORN = {
  head: `
#if defined(PARK_GLOSS)||defined(PARK_FIELD)
uniform sampler2D uPkWorn;uniform float uPkWear;
float pkDot(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float pkGrain(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(pkDot(i),pkDot(i+vec2(1.,0.)),f.x),mix(pkDot(i+vec2(0.,1.)),pkDot(i+1.),f.x),f.y);}
#endif
`,
  body: `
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
`,
  // Damp and dirt climb a little way up from the floor, ragged, and most where two walls meet, because the dust picture is fullest
  // there. High up, daylight has taken some of the color, in soft streaks. What lies flat above the hand gathers dust.
  stand: `
#if defined(PARK_FIELD)&&defined(STANDARD)&&!defined(PARK_GLOSS)&&!defined(USE_MAP)
{	bool pkMouth=max(abs(pkPos.x+30.)-11.,abs(pkPos.z+70.)-14.)<0.&&pkPos.y>1.4&&pkPos.y<9.;
	float pkL=pkPos.y<-2.?0.:pkPos.y<5.2||pkMouth?1.:pkPos.y<11.2?2.:3.,pkH=pkPos.y-(pkMouth?1.58:pkL<.5?-4.42:pkL*6.-5.92),pkUp=abs(pkNor.y);
	vec2 pkQ=vec2((pkPos.x+pkNor.x*.3+72.)/114.,(2.-pkPos.z-pkNor.z*.3)/92.);
	if(uPkWear>0.&&diffuseColor.a>.98&&pkH>-.1&&pkH<5.6&&min(pkQ.x,pkQ.y)>.002&&max(pkQ.x,pkQ.y)<.998){
		float pkS=dot(pkPos.xz,vec2(-pkNor.z,pkNor.x))/max(.2,length(pkNor.xz)),pkLum=dot(diffuseColor.rgb,vec3(.3,.59,.11));vec3 pkC=vec3(1.),pkV=vec3(0.);
		if(pkH<1.7&&pkUp<.75){
			float pkDirt=texture2D(uPkWorn,vec2(pkQ.x/3.+2./3.,(pkL+pkQ.y)/4.)).r,pkN=pkGrain(vec2(pkS*1.7,pkL*7.)),pkM=pkGrain(vec2(pkS*8.,pkPos.y*11.));
			float pkT=(.1+.42*pkN*pkN)*(1.+2.*smoothstep(.45,.95,pkDirt)),pkDark=1.-smoothstep(.015,.09,pkLum);
			float pkFoot=(1.-smoothstep(pkT*.2,pkT+.22*pkM,pkH))*(1.-smoothstep(.35,.75,pkUp))*clamp(.4+1.5*pkDirt,0.,1.)*uPkWear;
			pkC=mix(pkC,vec3(.36,.32,.33),pkFoot*.9*(1.-pkDark));pkV=(vec3(.2,.155,.125)-diffuseColor.rgb)*pkFoot*.62*pkDark;
		}else if(pkH>1.9&&pkUp<.6){
			float pkSun=smoothstep(1.9,3.7,pkH)*(.7+.3*pk.a)*(.3+1.05*pkGrain(vec2(pkS*3.1,pkPos.y*.45))*pkGrain(vec2(pkS*.7,3.)))*uPkWear;
			pkV=(vec3(pkLum)*vec3(1.3,1.22,1.12)+vec3(.085,.075,.08)-diffuseColor.rgb)*pkSun*.6;
		}else if(pkNor.y>.8&&pkH>1.1)pkV=(vec3(pkLum*1.1+.06)-diffuseColor.rgb)*(.22+.3*pkGrain(pkPos.xz*3.))*uPkWear;
		material.diffuseColor=(material.diffuseColor+pkV)*pkC;material.diffuseContribution=(material.diffuseContribution+pkV*(1.-material.metalness))*pkC;
	}
}
#endif
`,
}
