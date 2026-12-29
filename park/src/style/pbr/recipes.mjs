// What each material is, as formulas of its place in the room. Nothing here is a picture: go as close as you like and it stays sharp.
// Adapted from the hero of Blockhead Bullies (studies/common/pbr.js and studies/hero-v2/skin), which is Steven's own work.
//
// A recipe has two pieces of GLSL:
//   high   float high(vec3 q): the relief in meters. It is asked three times a pixel, so keep it short.
//   paint  changes col, rough, metal, coat (clear lacquer 0..1), glow. It may read:
//            q      the place in meters, turned so that q.x runs along the grain     p  the same, not turned
//            n      which way the surface faces in the room      vUvS  the uv of the shape, in meters where the kit made it
//            big mid fine   soft noise 0..1: patches as wide as a table, as a hand, as a grain of sand (fades with distance)
//            rim    0..1, how close to a sharp outer edge         nook  0..1, how close to an inner corner
//            open   0..1, how much open air is around this spot   uA uB uC  the three colors     uK  four numbers of the recipe's own
//            wear   0..1, how used the thing is
import {NOISE} from './noise.mjs'
export {NOISE}

const PLANKS = `
// Boards uK.x wide, side by side across the grain. Gives the distance to the gap (x), the number of the board (y).
vec2 board(vec3 q){if(uK.x<.002)return vec2(1.,0.);float w=uK.x,v=abs(turned(normalize(vN)).y)>.6?q.z:q.y,i=floor(v/w);return vec2((.5-abs(fract(v/w)-.5))*w,i);}
float figure(vec3 q,float i){vec3 g=vec3(q.x*1.2+i*7.3,q.y*26.+i*3.1,q.z*26.);float k=n3(vec3(q.x*1.4+i*5.,q.y*5.,q.z*5.+i));return fbm(g+vec3(0.,k*2.,k*2.));}
`

export const RECIPES = {
  // Boards with paint on them, rubbed through to the wood at the edges and low down. uA paint, uB wood, uC a second tone of the paint.
  paintedWood: {
    a: '#2b7f7c', b: '#b98f62', c: '#1d5f66', k: [0.14, 0, 0, 0], rough: 0.5, wear: 0.5, coat: 0.25,
    head: PLANKS,
    high: 'vec2 b=board(q);return -.004*(1.-smoothstep(0.,.006,b.x))*step(.002,uK.x)+figure(q,b.y)*.0011;',
    paint: `vec2 b=board(q);float f=figure(q,b.y),gap=(1.-smoothstep(0.,.007,b.x))*step(.002,uK.x);
      vec3 paint_=mix(uA,uC,smoothstep(.25,.75,h31(vec3(b.y,3.,1.))*.6+big*.6))*(.82+.32*f);
      float chips=smoothstep(.0,.10,rim*.55+wear*.5+fbm(q*vec3(9.,34.,34.))*.62+big*.22-1.12+.10*fine+gap*.10);
      vec3 bare=uB*(.55+.75*f);bare=mix(bare,bare*vec3(.62,.55,.5),smoothstep(.55,.8,fbm(q*vec3(2.,30.,30.)+4.)));
      col=mix(paint_,bare,chips);rough=mix(uRough+.12*(mid-.5),.78,chips);coat*=1.-chips;col*=1.-.72*gap;`,
  },
  // Bare wood that has seen water: silver on top, honey in the scratches. uA light, uB dark.
  wood: {
    a: '#c79a66', b: '#6d4a30', c: '#b9b0a0', k: [0, 0, 0, 0], rough: 0.66, wear: 0.4, coat: 0,
    head: PLANKS,
    high: 'vec2 b=board(q);return -.004*(1.-smoothstep(0.,.006,b.x))*step(.002,uK.x)+figure(q,b.y)*.0022;',
    paint: `vec2 b=board(q);float f=figure(q,b.y),gap=(1.-smoothstep(0.,.007,b.x))*step(.002,uK.x);
      col=mix(mix(uB,uA,.3),uA,smoothstep(.15,.8,f))*(.88+.24*h31(vec3(b.y,9.,2.)));col=mix(col,uC*(.7+.5*f),smoothstep(.35,.9,wear*.8+big*.5-.25)*.55);
      col=mix(col,uA*1.25,rim*.45*smoothstep(.3,.7,mid));rough=uRough+.18*(f-.5);col*=1.-.75*gap;`,
  },
  // Cast brass: bright where hands touch it, brown in the hollows, a breath of green where water stood.
  // uK.x (0 to 1): old gold that was cast rough, with pits, cracks and warm light of its own.
  // uK.y (0 to 1): clouds of brown tarnish between polished places, for large smooth pieces. uK.z (0 to 1): spun and polished instead of cast.
  brass: {
    a: '#eda052', b: '#5a3016', c: '#4f9a86', k: [0, 0, 0, 0], rough: 0.24, wear: 0.5, coat: 0, metal: 1,
    high: 'return ((fbm(q*38.)-.5)*.0012+(n3(q*9.)-.5)*.0012)*(1.-uK.z)-(uK.x>0.?uK.x*(.004*smoothstep(.8,.87,n3(q*31.+7.))+.004*smoothstep(.88,.97,1.-abs(2.*fbm(q*5.)-1.))*smoothstep(.45,.6,n3(q*6.))-.010*n3(q*5.)):0.);',
    paint: `float old=smoothstep(.22,.8,(1.-open)*.7+nook*.7+fbm(p*7.)*.62-.1-.22*uK.z);
      col=mix(uA*(.86+.28*mid),uB,old*.85);col=mix(col,uA*1.25+.03,rim*.8);
      col*=mix(vec3(1.),mix(vec3(.34,.24,.16),vec3(1.15,1.12,1.),smoothstep(.3,.62,fbm(p*vec3(2.9,1.1,2.9)+7.)*.75+.25*mid)),uK.y*(1.-.6*rim));
      float green=smoothstep(.62,.9,old*.7+fbm(p*13.+3.)*.62)*(1.-rim)*wear;col=mix(col,uC,green*.7);
      metal=1.-.75*green;rough=uRough+.34*old-.12*rim+.16*(fine-.5)+.3*green;
      if(uK.x>0.){float pit=smoothstep(.8,.87,n3(q*31.+7.))*.8,crack=smoothstep(.88,.97,1.-abs(2.*fbm(q*5.)-1.))*smoothstep(.45,.6,n3(q*6.));col=mix(uB,uA,clamp(.5+.8*(fbm(p*6.)-.3)+.3*n.y,0.,1.));col=mix(col,uB*.45,uK.x*max(pit,crack*.6));col*=mix(1.,.62+.5*n.y+.3*sin(n.x*9.+n.y*5.+n.z*4.)+.55,uK.x);col=mix(col,uA*1.7+.1,rim*.8);metal=mix(1.,.4,uK.x);rough=uRough+.22*mid+.25*pit;}`,
  },
  // Brushed or turned steel, tin and pewter. q.x runs along the brushing.
  steel: {
    a: '#b9c2c8', b: '#4b5560', c: '#7a4a2c', k: [0, 0, 0, 0], rough: 0.34, wear: 0.4, coat: 0, metal: 1,
    high: 'return n3(q*vec3(6.,420.,420.))*.00025*uNear+(n3(q*11.)-.5)*.0010;',
    paint: `float hair=n3(q*vec3(7.,380.,380.));col=mix(uB,uA,.55+.3*mid+.25*(hair-.5))*(1.-.35*nook);col=mix(col,uA*1.2,rim*.6);
      float rust=smoothstep(.66,.9,nook*.55+fbm(p*9.)*.6+(1.-open)*.25)*wear;col=mix(col,uC*(.6+.7*fine),rust);metal=1.-.85*rust;rough=uRough+.2*(hair-.5)+.45*rust;`,
  },
  // Thick glossy enamel on metal, chipped at the edges down to dark primer and steel. uA enamel, uB primer.
  // uK.x (0 to 1): old lacquer, cloudy where hands polished it, with hairline scratches and small flecks of gold leaf that are left over.
  enamel: {
    a: '#c8202e', b: '#3a2320', c: '#8f1220', k: [0, 0, 0, 0], rough: 0.24, wear: 0.4, coat: 1,
    high: 'return (n3(q*5.)-.5)*.0022+(n3(q*60.)-.5)*.00012;',
    paint: `col=mix(uA,uC,smoothstep(.35,.95,(1.-open)*.7+big*.5))*(.92+.16*mid);
      float chip=smoothstep(.0,.05,rim*.55+wear*.42+fbm(p*17.)*.72-1.03),deep=smoothstep(.10,.16,rim*.55+wear*.42+fbm(p*17.)*.72-1.03);
      col=mix(col,uB,chip);col=mix(col,vec3(.55,.52,.5),deep);metal=deep;rough=mix(uRough+.1*(mid-.5),.5,chip);coat=1.-chip;
      float scuff=smoothstep(.66,.8,n3(q*vec3(5.,70.,70.))*n3(p*3.)*1.6)*wear;coat*=1.-.5*scuff;rough+=.18*scuff;col=mix(col,col*1.18+.02,scuff*.5);
      if(uK.x>0.){float age=fbm(p*vec3(3.4,4.6,3.4)+5.),fleck=smoothstep(.77,.82,n3(p*64.+3.))*smoothstep(.5,.66,fbm(p*5.+9.)),hair=smoothstep(.8,.9,n3(p*vec3(21.,150.,21.)+p.yzx*60.))*smoothstep(.5,.7,fbm(p*4.));
        col=mix(col,uA*1.7+vec3(.012,.016,.022),uK.x*.65*smoothstep(.42,.72,age));col=mix(col,col*2.+.02,uK.x*hair*.5);col=mix(col,vec3(.62,.36,.11),uK.x*fleck);metal=max(metal,uK.x*fleck*.7);rough+=uK.x*(.16*age-.03);}`,
  },
  // Poured resin: deep, glassy, with slow swirls and lines of light in it. For the floor.
  resin: {
    a: '#17587c', b: '#0b3050', c: '#3aa7b8', k: [1, 0, 0, 0], rough: 0.2, wear: 0.35, coat: 1,
    high: 'return (n3(q*vec3(3.,3.,3.))-.5)*.0016;',
    paint: `float swirl=fbm(p*.7+2.*vec3(n3(p*.6),0.,n3(p*.6+9.)));col=mix(uB,uA,smoothstep(.25,.75,swirl))*(.9+.2*mid);
      col*=vec3(.44,.66,.62);float veins=net(p.xz*.55+swirl*.9+.35*vec2(n3(p*1.3),n3(p*1.3+7.)),0.);col=mix(col,uC,veins*.22*uK.x*big*1.4);
      if(uK.y>0.){float cloud=fbm(p*9.+2.*swirl)*.65+fbm(p*31.)*.35,grit=n3(p*120.);col*=mix(1.,.74+.52*cloud+.2*(grit-.5)*uNear,uK.y);col=mix(col,uB*.42,uK.y*.55*smoothstep(.055,.0,abs(fbm(p*1.7+11.)-.5))*smoothstep(.35,.65,mid));}
      float foot=smoothstep(.55,.85,fbm(p*vec3(1.1,1.,1.1)+20.))*wear;rough=uRough+.22*foot+.07*(fine-.5);coat=1.-.4*foot;col=mix(col,col*1.12+.012,foot);`,
  },
  // Pale stone, plaster, shell and dried salt: soft edges, pores, darker where it is damp. uA stone, uB damp, uC a second mineral.
  // uK.x (0 to 1): quarried rock with thin beds along q.x, cracks, chisel dents and grains that glitter.
  // uK.y above 0 instead: rock that broke. Crisp chips with pale edges, hair-thin beds, grit. The number is how many chips fit into a meter (about 2 to 5).
  stone: {
    a: '#e2d9c4', b: '#8f8a78', c: '#f4ead8', k: [0, 0, 0, 0], rough: 0.72, wear: 0.4, coat: 0,
    head: `// chips of broken rock: x how near to the border between two of them, y the tone of the chip, z its height
      vec3 chip(vec3 q){q=q*vec3(.62,1.5,.62)*uK.y;q+=.22*vec3(n3(q*2.3),n3(q*2.3+5.),n3(q*2.3+9.));vec3 i=floor(q-.5),f=q-i;float a=9.,b=9.,t=0.,h=0.;
        for(int k=0;k<8;k++){vec3 g=vec3(k&1,(k>>1)&1,k>>2),o=g+.22+.56*vec3(h31(i+g),h31(i+g+17.),h31(i+g+31.)),r=o-f;float d=dot(r,r);if(d<a){b=a;a=d;t=h31(i+g+3.);h=dot(r,vec3(h31(i+g+5.),h31(i+g+7.),h31(i+g+11.))-.5);}else b=min(b,d);}
        return vec3(sqrt(b)-sqrt(a),t,h);}`,
    high: 'float g=fbm(q*22.);float r=0.;if(uK.y>0.){vec3 s=chip(q);return s.z*.42/uK.y+(fbm(q*13.)-.5)*.022+(g-.5)*.007-.006*(1.-smoothstep(.0,.06,s.x))*smoothstep(.40,.62,n3(q*2.6+8.));}if(uK.x>0.)r=uK.x*((fbm(q*vec3(1.6,17.,1.6)+3.)-.5)*.022+(fbm(q*5.+1.)-.5)*.030-.010*(1.-smoothstep(.0,.022,abs(fbm(q*vec3(.7,1.5,1.5)+7.)-.5)))*smoothstep(.5,.66,n3(q*1.7+2.)));return (g-.5)*.0042-.0022*smoothstep(.76,.92,n3(q*46.))+(n3(q*6.)-.5)*.004+r;',
    paint: `float g=fbm(q*22.);col=mix(uA,uC,smoothstep(.35,.7,big))*(.80+.36*g);col=mix(col,uB,smoothstep(.45,1.,nook*.6+(1.-open)*.7+.25*mid)*.75);
      col=mix(col,uC*1.06,rim*.5);col*=1.-.22*smoothstep(.76,.92,n3(q*46.));rough=uRough+.2*(g-.5);
      if(uK.x>0.){float beds=fbm(q*vec3(1.6,17.,1.6)+3.),lump=fbm(q*5.+1.),crack=(1.-smoothstep(.0,.02,abs(fbm(q*vec3(.7,1.5,1.5)+7.)-.5)))*smoothstep(.5,.66,n3(q*1.7+2.));
        col*=mix(1.,.52+.62*beds+.36*lump,uK.x);col=mix(col,uC,uK.x*.38*smoothstep(.56,.74,beds)*smoothstep(.4,.65,lump));col=mix(col,uB*.55,uK.x*crack*.5);
        float grit=smoothstep(.8,.9,n3(p*150.))*uNear;col+=uC*grit*.35*uK.x;rough-=uK.x*(.10+.3*grit)*(1.-crack);}
      if(uK.y>0.){vec3 s=chip(q);float grain=fbm(q*vec3(11.,26.,11.)+3.),sand=fbm(q*48.),far=1.-smoothstep(.004,.016,pixel),gap=1.-smoothstep(.0,.035+pixel,s.x),lip=smoothstep(.02,.07,s.x)*(1.-smoothstep(.07,.17,s.x));
        col=mix(uB,uA*1.12,clamp(.30+.55*s.y+.55*(big-.35),0.,1.))*(.60+.70*grain+.36*sand*far);
        float line=fract(q.y*6.+1.7*fbm(q*1.3)+.12*mid);col*=1.-.30*smoothstep(.10,.0,abs(line-.5))*smoothstep(.4,.6,n3(q*2.1+4.));
        col=mix(col,uC,.24*lip*smoothstep(.38,.62,n3(q*9.+2.))*smoothstep(.25,.8,s.y));col=mix(col,uB*.5,gap*.55*smoothstep(.40,.62,n3(q*2.6+8.)));
        col=mix(col,uC,rim*(.18+.4*smoothstep(.4,.7,n3(q*7.))));col=mix(col,uB*.8,smoothstep(.45,1.,nook*.6+(1.-open)*.7+.25*mid)*.7);
        float fleck=smoothstep(.76,.86,n3(q*62.))*far;col=mix(col,uC,fleck*.13);rough=uRough+.25*(sand-.5)-.2*fleck;}`,
  },
  // Fossil bone: porous, stained brown in its hollows, rubbed pale on its bulges, with cracks and veins of mineral that grew in them.
  // uA bone, uB the brown of hollows, uC the mineral. uK.x how cracked, uK.y how many veins, uK.z long grain (ribs, tusks), uK.w 1 for shapes from sculpt.mjs.
  bone: {
    a: '#c99f6c', b: '#4a2816', c: '#4fd6cf', k: [0.6, 0, 0, 0], rough: 0.56, wear: 0.4, coat: 0,
    high: `float c=abs(fbm(q*2.7+9.)-.5);return (fbm(q*17.)-.5)*.007-.0035*smoothstep(.70,.80,n3(q*41.))-.004*smoothstep(.66,.8,n3(q*15.+3.))-.006*uK.x*(1.-smoothstep(.001,.009,c))*smoothstep(.5,.7,n3(q*2.3+5.));`,
    paint: `float cav=vUvS.x*uK.w,bul=vUvS.y*uK.w,g=fbm(q*15.),c=abs(fbm(q*2.7+9.)-.5),in_=smoothstep(.5,.7,n3(q*2.3+5.));
      float run=fbm(vec3(q.x*2.2,q.y*24.,q.z*24.));col=mix(uA*.70,uA*1.14,smoothstep(.28,.72,mix(g,run,.25+.4*uK.z)*.6+big*.4));
      col=mix(col,col*vec3(.84,.64,.48),smoothstep(.5,.75,fbm(p*3.4+2.))*.45);
      col=mix(col,uB,clamp(smoothstep(.22,1.05,cav+(1.-open)*.2+.4*(mid-.5))*.85,0.,.85));
      col=mix(col,mix(uA,vec3(1.,.90,.72),.42),clamp(rim*.35+smoothstep(.35,.95,bul+.35*(mid-.5))*.5,0.,.6));
      col*=1.-(1.-.75*uK.z)*(.5*smoothstep(.70,.80,n3(q*41.))*(.4+.6*uNear)+.26*smoothstep(.66,.8,n3(q*15.+3.)));
      col*=mix(vec3(.66,.55,.50)+.14*uK.z,vec3(1.08),smoothstep(-1.05,.45,n.y)); // dust has made its upper side pale, damp its lower side brown
      col=mix(col,uB*.55,uK.x*in_*(1.-smoothstep(.001,.007,c))*(.4+.6*mid)*1.1);
      float v=uK.y*(1.-smoothstep(.004,.008+.03*mid*mid,abs(fbm(q*2.4+21.)-.5)))*smoothstep(.5,.62,n3(q*2.6+11.));col=mix(col,uC*(.6+.8*g),v);glow=uC*v*.22;
      rough=uRough+.24*(g-.5)-.35*v-.12*bul;`,
  },
  // Glazed ceramic: the glaze pools dark in the hollows and breaks pale over the edges; a fine crackle shows up close.
  ceramic: {
    a: '#2f9aa0', b: '#125a6c', c: '#e9dcc0', k: [1, 0, 0, 0], rough: 0.14, wear: 0.3, coat: 1,
    high: 'return (n3(q*8.)-.5)*.0020;',
    paint: `float pool=smoothstep(.2,.95,nook*.7+(1.-open)*.6+big*.35);col=mix(uA,uB,pool)*(.9+.2*mid);col=mix(col,uC,rim*.72*smoothstep(.25,.6,mid+.2));
      float crack=net(q.xy*34.+q.z*21.,1.)*uNear*uK.x;col*=1.-.32*crack;col=mix(col,col*.72,smoothstep(.72,.8,n3(q*70.))*.5*uNear);rough=uRough+.1*(mid-.5);`,
  },
  // Amethyst: bands and broken planes inside, seen shifting as you move, frosted at the broken edges, lit from within. uC the light inside.
  // uK.x how strongly it glows, uK.z at 1 a cut gem instead: every facet one calm tone from uB to uA, with sparks deep inside.
  crystal: {
    a: '#7a35c8', b: '#2a0f63', c: '#ff9df0', k: [0.55, 1, 0, 0], rough: 0.12, wear: 0.35, coat: 1,
    high: 'return (n3(q*vec3(2.,2.,2.))-.5)*.004+smoothstep(.62,.66,n3(q*vec3(3.,18.,3.)))*.0008;',
    paint: `vec3 e=normalize(vP-cameraPosition);float deep=0.,k=1.;vec3 r=refract(e,n,.68);
      for(int i=1;i<4;i++){vec3 s=q+r*float(i)*.07;float plane=abs(fract(dot(s,vec3(1.7,2.3,1.1))+n3(s*3.)*.8)-.5)*2.;deep+=k*(.55*smoothstep(.9,1.,plane)*step(.35,n3(s*5.))+.7*smoothstep(.45,.8,fbm(s*vec3(4.,1.6,4.))));k*=.62;}
      float cut=h31(floor(n*4.+9.5)),face=pow(max(0.,1.-abs(dot(e,n))),2.5);deep+=(cut-.35)*.9*smoothstep(.2,.7,fbm(q*2.3+cut*9.));deep=max(deep,0.);col=mix(uB,uA,clamp(.4+deep*.6+.25*mid,0.,1.));col=mix(col,uC,clamp(face*.55+deep*.16,0.,.7));
      float blush=smoothstep(.42,.72,fbm(q*1.5+3.)),crack=pow(net(q.xy*2.6+q.z*1.9+.6*n3(q*3.),0.),6.)*smoothstep(.4,.7,n3(q*2.1));col=mix(col,uC,blush*.45+crack*.35);deep+=blush*.35+crack*.5;float frost=rim*rim*smoothstep(.3,.75,fbm(q*31.)*.8+fine*.2);col=mix(col,mix(uC,vec3(1.),.35),frost*.42);rough=uRough+.5*frost+.08*fine;coat=1.-.7*frost;
      glow=mix(uA,uC,clamp(deep*.7+face*.5,0.,1.))*(.2+deep*deep*1.1+face*.55+frost*.3)*1.5*uK.x*(.5+.5*open);
      if(uK.z>0.){vec3 f=normalize(cross(dFdx(vP),dFdy(vP)));float tone=h31(floor(f*3.+7.3)),up=.5+.5*f.y,mist=fbm(q*5.+r*.3);
        vec3 gem=mix(uB,uA,clamp(tone*.75+up*.35+.35*(mist-.5),0.,1.));gem=mix(gem,uC,smoothstep(.72,1.,tone*.6+up*.5)*.45+smoothstep(.48,.75,mist)*.3);
        vec3 c=q*38.+r*1.5,i=floor(c);float spark=smoothstep(.24,.03,length(fract(c)-.5))*step(.86,h31(i))*(.3+.7*h31(i+9.));
        col=mix(col,gem,uK.z);rough=mix(rough,uRough,uK.z);coat=mix(coat,1.,uK.z);glow=mix(glow,gem*.22*uK.x+uC*spark*1.6*uK.x+uC*face*.10*uK.x,uK.z);}`,
  },
  // Three-ply rope. The kit's rope() gives it uv: along, and around.
  rope: {
    a: '#c9a36a', b: '#6f4a28', c: '#efd9ab', k: [0, 0, 0, 0], rough: 0.88, wear: 0.4, coat: 0,
    head: 'float ply(vec2 u){return abs(fract(3.*(u.x*.8+u.y))-.5)*2.;}',
    high: 'float s=ply(vUvS);return sqrt(max(0.,1.-s*s))*.0042+n3(vec3((vUvS.x-vUvS.y)*22.,(vUvS.x+vUvS.y)*5.,1.))*.0008*uNear;',
    paint: `float s=ply(vUvS),hair=n3(vec3((vUvS.x-vUvS.y)*20.,(vUvS.x+vUvS.y)*4.,3.));col=mix(uA,uB,smoothstep(.6,1.,s)*.75)*(.74+.46*hair);col=mix(col,uC,smoothstep(.55,.85,mid)*.35);rough=.9;`,
  },
  // Woven cloth: towels, sails, aprons, mats. uK.x threads per meter, uK.y soft pile. uC tints the hem and folds.
  // uK.z daylight that comes through from behind, strongest near the dome light of the room (0 none, 1 a tent in the sun).
  cloth: {
    a: '#efe6d4', b: '#a8987e', c: '#ffffff', k: [260, 0, 0, 0], rough: 0.92, wear: 0.4, coat: 0,
    head: 'float weave(vec3 q){vec2 u=q.xy*uK.x*3.1416+q.z*uK.x*1.7;return sin(u.x)*sin(u.y);}',
    high: 'return weave(q)*.00035*uNear+(fbm(q*vec3(30.))-.5)*.0030*uK.y+(n3(q*9.)-.5)*.0025;',
    paint: `float w=weave(q)*uNear;col=mix(uB,uA,.62+.2*w+.28*mid)*(.9+.2*fine);col=mix(col,uB*.8,smoothstep(.5,1.,(1.-open)*.8+nook*.4)*.6);col=mix(col,uC,rim*.25);
      float fuzz=pow(max(0.,1.-abs(dot(normalize(cameraPosition-vP),n))),3.);col+=uA*fuzz*.22;rough=.93;
      if(uK.z>0.){float far=length(uDome.xyz-vP),sun=1./(1.+pow(far/1.35,3.)),slub=n3(p*vec3(3.,30.,95.))*.5+n3(p*vec3(80.,30.,4.))*.5,patch_=smoothstep(.52-.07*min(uK.w,1.),.72-.1*min(uK.w,1.),fbm(p*vec3(.9,.9,1.7)+2.6));
        float thin=mix(.12,1.,smoothstep(.55,.98,abs(n.y)))*(.3+.7*smoothstep(.15,.7,open))*(.6+.8*slub);col*=(.72+.56*slub)*mix(.45,1.1,smoothstep(.55,.98,abs(n.y)));
        float old=min(uK.w,1.);glow=mix(uA*uA*1.4,uC*uA*1.6,min(1.,sun*1.2+patch_*.5))*uK.z*(.045+.85*sun+(.16+.5*old)*patch_)*thin*(1.-.6*nook);
        if(uK.w>1.5){float hot=1./(1.+pow(far/1.45,4.));glow+=mix(uA*vec3(1.,3.,1.),uC*vec3(1.,.74,.36),smoothstep(.2,.8,hot))*hot*(.5+.7*slub)*(.35+.65*open)*(uK.w-1.)*2.6;}} // the fourth number above 1: cloth around a hole in the tent glows from red to gold`,
  },
  // A thick woven rug, its border woven in. uA the wool, uB the brown of border and shade, uC the pale worn wool. The shape's uv counts meters from
  // the middle of the rug. uK.x stitches per meter, uK.y half its width, uK.z half its length.
  rug: {
    a: '#c08a34', b: '#6a4418', c: '#e0b460', k: [42, 0.65, 1.25, 0], rough: 0.95, wear: 0.4, coat: 0,
    head: `vec4 stitch(vec2 u){u*=uK.x*vec2(.62,1.55);float row=floor(u.y);u.x+=.5*mod(row,2.);vec2 i=floor(vec2(u.x,row)),f=vec2(u.x,u.y)-i-.5;return vec4(i,f);} // number of the stitch, place in it
      float bump(vec2 f){return sqrt(max(0.,1.-3.*f.x*f.x))*(1.-2.9*f.y*f.y);}`,
    high: 'vec4 s=stitch(vUvS);return bump(s.zw)*(.0034+.0012*h31(vec3(s.xy,2.)))+(n3(vec3(vUvS*260.,1.))-.5)*.0006*uNear;',
    paint: `vec4 s=stitch(vUvS);float px=length(fwidth(vUvS))*uK.x,near=1.-smoothstep(.3,1.1,px),h=mix(.62,bump(s.zw),near),tone=mix(.5,h31(vec3(s.xy,5.)),near);
      vec2 mid2=vec2((s.x+.5-.5*mod(s.y,2.))/uK.x/.62,(s.y+.5)/uK.x/1.55);vec2 to=uK.yz-abs(mix(vUvS,mid2,near));float e=min(to.x,to.y);
      float line=step(e,.022)+step(.052,e)*step(e,.074)+step(.098,e)*step(e,.12)+step(.17,e)*step(e,.186);
      float tread=smoothstep(.42,.75,fbm(vec3(vUvS*2.6,4.)))*wear*(1.-smoothstep(.3,.75,length(vUvS/uK.yz)));
      col=mix(uA,uC,.25*tone+.55*tread)*(.78+.38*tone);col=mix(col,uB*(.62+.5*tone),line*.92);col=mix(uB*.55,col,.55+.45*smoothstep(.1,.6,h));
      col*=.86+.28*mid;float fuzz=pow(1.-abs(dot(normalize(cameraPosition-vP),n)),3.);col+=uA*fuzz*.16;rough=.95;`,
  },
  // Velvet: dark where you look straight at it, glowing along the folds, brushed in patches, threadbare where it hangs over an edge.
  // uA the pile, uB the deep of the folds, uC the sheen. uK.x how strongly it is brushed.
  velvet: {
    a: '#8e1426', b: '#2a0410', c: '#ff6a62', k: [1, 0, 0, 0], rough: 0.95, wear: 0.35, coat: 0,
    high: 'return (fbm(q*vec3(260.,90.,260.))-.5)*.0006*uNear+(n3(q*vec3(14.,3.,14.))-.5)*.0030;',
    paint: `float brushed=smoothstep(.3,.7,fbm(p*vec3(5.,1.6,5.)+n3(p*2.)))*uK.x,look=abs(dot(normalize(cameraPosition-vP),n)),edge=pow(1.-look,2.2);
      col=mix(uB,uA,.38+.34*brushed+.28*mid)*(.86+.28*fine);col=mix(col,uB,smoothstep(.35,1.,(1.-open)*.9+nook*.4)*.8);
      col+=uC*edge*(.10+.22*brushed)*(.35+.65*open);float bald=smoothstep(.72,.95,rim*.7+fbm(q*vec3(40.,12.,40.))*.5)*wear;col=mix(col,mix(uA,uC,.45)*.8,bald*.6);rough=.95;`,
  },
  // Old ivory and tooth enamel: cream, honey toward the root and in the cracks, wet lacquer on top.
  // uA enamel, uB stain, uC the pale tip. uK.x how cracked (0 to 1), uK.y how stained (0 to 1).
  // uK.z how far the brown of the root reaches up (0 to 1 of the length; the shape's uv runs from 0 at the root to 1 at the tip).
  ivory: {
    a: '#ecd9b0', b: '#7a4a22', c: '#fff6e0', k: [0.6, 0.5, 0, 0], rough: 0.2, wear: 0.3, coat: 0.9,
    head: 'float split(vec3 q){vec3 s=q+.09*(fbm(q*5.)-.5);return pow(net(s.xy*2.4+s.z*1.7,2.),9.)*smoothstep(.45,.62,n3(q*1.9+7.));}',
    high: 'return (n3(q*vec3(60.,7.,60.))-.5)*.0002+(n3(q*6.)-.5)*.0035-split(q)*uK.x*.004;',
    paint: `float crack=split(q)*uK.x,line=n3(q*vec3(52.,5.,52.)),stain=smoothstep(.35,.95,nook*.7+(1.-open)*.75+fbm(q*vec3(5.,2.2,5.))*.55*uK.y);
      col=mix(uA,uC,smoothstep(.3,.75,big))*(.94+.08*line);col=mix(col,uB,stain*.8);if(uK.z>0.){float root=1.-smoothstep(uK.z*.3,uK.z,vUvS.y+(fbm(p*6.)-.5)*.3+(line-.5)*.05);col=mix(col,mix(mix(uA,uB,.55),uB*.85,root*root),root*.9);}col=mix(col,uB*.35,smoothstep(.15,.7,crack));col=mix(col,uC,rim*.4);
      float thin=pow(max(0.,1.-abs(dot(normalize(cameraPosition-vP),n))),2.5);col+=uA*thin*.14;rough=uRough+.12*(mid-.5)+.5*crack;coat*=1.-crack;`,
  },
  // Soft vinyl and rubber: bath toys, seals, cushions. A mold line of dust, thumb-shine, faint speckle.
  vinyl: {
    a: '#f2b52a', b: '#a8661a', c: '#fff2c4', k: [0, 0, 0, 0], rough: 0.42, wear: 0.35, coat: 0.35,
    high: 'return (n3(q*140.)-.5)*.00022*uNear+(n3(q*7.)-.5)*.0016;',
    paint: `col=mix(uA,uB,smoothstep(.4,1.,(1.-open)*.7+nook*.5)*.75)*(.92+.16*mid);col=mix(col,uC,rim*.22);rough=uRough+.2*(mid-.5)+.1*fine;col*=1.-.12*smoothstep(.7,.8,n3(q*90.))*uNear;`,
  },
  // Living skin of the crew: small pores, a second tone in drifts, a wet sheen. uB drifts, uC where blood is near.
  // uK.x (0 to 1): thick hide, bright along its cut edges (needs wear). uK.y (0 to 1): pits, scratches and glints of a very old hide. uK.z (0 to 1): every plane has a tone of its own, light above and dark below.
  skin: {
    a: '#6f9fc4', b: '#48708f', c: '#b58fc0', k: [0, 0, 0, 0], rough: 0.46, wear: 0, coat: 0.25,
    high: 'return (n3(q*110.)-.5)*.0006*uNear+(n3(q*15.)-.5)*.0014+(uK.y>0.?uK.y*((n3(q*4.)-.5)*.014-.004*smoothstep(.6,.74,fbm(q*11.+3.))+(n3(q*vec3(9.,60.,30.))-.5)*.0016):0.);',
    paint: `col=mix(mix(uA,uB,.22),uA,smoothstep(.2,.8,fbm(q*4.)));col=mix(col,uC,smoothstep(.5,1.,rim*.4+mid*.6)*.3);col*=.9+.2*fine;col=mix(col,uB*.7,(1.-open)*.5);
      float thin=pow(max(0.,1.-abs(dot(normalize(cameraPosition-vP),n))),2.5);col+=uC*thin*.18;col*=1.12;rough=uRough+.1*(fine-.5);
      if(uK.y>0.){float pit=smoothstep(.62,.75,fbm(q*11.+3.)),scar=smoothstep(.72,.8,n3(vec3(p.x*30.+p.y*22.,p.y*7.-p.x*5.,p.z*16.)+2.))*smoothstep(.5,.66,n3(p*3.4));col=mix(col,uB,.6*uK.y*pit);col=mix(col,uC*.7,.3*uK.y*scar);rough+=uK.y*(.3*mid-.1+.2*pit);col+=uC*uK.y*.5*smoothstep(.86,.92,n3(p*46.))*(1.-pit);}
      if(uK.z>0.)col*=mix(1.,(.34+.86*smoothstep(-.7,.8,n.y))*(.9+.34*sin(n.x*7.+n.y*13.+n.z*11.)),uK.z);
      if(uK.x>0.)col=mix(col,uC*(.8+.5*fine),clamp(rim*uK.x,0.,1.)*(.35+.5*smoothstep(-.4,.6,n.y)));`,
  },
  // Old damp wood or stone with moss growing up it: feet of tables and posts. uA moss, uB wet dark, uC what is under it.
  // uK.x height in the room up to which it grows thick, uK.y how patchy (0 to 1).
  moss: {
    a: '#7f8f3a', b: '#27301d', c: '#8a6a48', k: [0.1, 0.6, 0, 0], rough: 0.85, wear: 0.4, coat: 0,
    head: 'float grown(vec3 p){float up=(vP.y-.08)/max(uK.x,.01);return smoothstep(.42,.62,fbm(p*vec3(9.,13.,9.))*uK.y*1.1+(1.-uK.y)*.55+.62-up*.62+(n3(p*60.)-.5)*.18);}',
    high: 'float g=grown(p);return g*(.004+(fbm(p*85.)-.4)*.007)+(1.-g)*(fbm(q*vec3(3.,30.,30.))-.5)*.002;',
    paint: `float g=grown(p),tuft=fbm(p*85.),grain=fbm(q*vec3(3.,30.,30.));vec3 under=uC*(.55+.7*grain);under=mix(under,uB,smoothstep(.3,1.,nook*.6+(1.-open)*.6+(1.-smoothstep(0.,uK.x*1.4,vP.y-.08))*.4)*.7);
      vec3 green=mix(uB,uA,smoothstep(.25,.7,tuft))*(.75+.5*big);green=mix(green,uA*vec3(1.35,1.25,.8),smoothstep(.62,.8,tuft)*.6);
      col=mix(under,green,g);col=mix(col,under*1.3,rim*(1.-g)*.5);rough=mix(.45+.3*grain,.95,g);coat=(1.-g)*.35;`,
  },
  // A wet eye: clean, clear, with a window in it. Use one material for the white, the iris and the pupil, each with its own `a`.
  // uK.x red veins, for eyes that have watched too many shows.
  eye: {
    a: '#fbf6ea', b: '#c9b8c0', c: '#ffffff', k: [0, 0, 0, 0], rough: 0.08, wear: 0, coat: 0.25,
    high: 'return 0.;',
    paint: `col=mix(uA,uB,smoothstep(.35,.95,(1.-open)*.5+nook*.3)*.4);if(uK.x>0.){vec3 w=q+.05*(fbm(q*9.)-.5);col=mix(col,uB,smoothstep(.25,.8,fbm(q*4.+2.))*.45*uK.x);col=mix(col,vec3(.55,.05,.04),pow(net(w.xy*7.+w.z*5.,1.),5.)*smoothstep(.35,.65,n3(q*5.))*.75*uK.x);}vec3 back=reflect(normalize(vP-cameraPosition),n);
      glow=uC*.8*smoothstep(.98,.988,dot(back,normalize(vec3(-.45,.62,.64))));`,
  },
  // Leaves: a rib and veins when the shape has uv (x across from -1 to 1, y along), waxy on top, light coming through.
  // uK.x (0 to 1): leaves that lie on each other in rows, shaded where they go under.
  // uK.y (0 to 1.5): the sun stands behind the leaf and shines through in patches, brightest between the veins.
  leaf: {
    a: '#3f8f3a', b: '#1c5334', c: '#c4ea5e', k: [0, 0, 0, 0], rough: 0.42, wear: 0.2, coat: 0.3,
    high: 'float x=abs(vUvS.x);return -.0012*(1.-smoothstep(0.,.10,x))-.0006*(1.-smoothstep(0.,.18,abs(fract(vUvS.y*7.-x*1.4)-.5)));',
    paint: `float x=abs(vUvS.x),rib=1.-smoothstep(0.,.09,x),vein=1.-smoothstep(0.,.12,abs(fract(vUvS.y*7.-x*1.4)-.5));col=mix(uB,uA,.3+.7*mid);col=mix(col,uC,max(rib*.75,vein*.32*(1.-.7*uK.x)));col*=.85+.3*fine;
      if(uK.x>0.){col*=1.-.72*uK.x*(1.-smoothstep(.05,.62,vUvS.y));col=mix(col,uC,uK.x*.45*smoothstep(.86,1.,x)*vUvS.y);} // leaves laid like tiles: dark where the next row covers them, a pale rim at the tip
      glow=uC*.10*open;rough=uRough+.2*(mid-.5);
      if(uK.y>0.){float sun=smoothstep(.44,.66,fbm(vP*vec3(1.1,.7,1.1)+3.)),cells=1.-.35*vein-.45*rib;col=mix(col,uC,.5*smoothstep(.93,1.,x));glow+=(uA*.16+mix(uA*.55,uC*.62,sun)*sun)*cells*uK.y*(.8+.4*fine);}`,
  },
  // Printed card and paper: boxes, tins with a paper label.
  // uK.x above 0: wrapping paper, so many little stars and dots to the meter, in slanting bands, where the shape has uv. uB is then the shade, uC the print.
  paper: {
    a: '#d9b56f', b: '#8a6a3a', c: '#f6ead0', k: [0, 0, 0, 0], rough: 0.8, wear: 0.4, coat: 0,
    high: 'return (fbm(q*120.)-.5)*.0003*uNear+(n3(q*6.)-.5)*.0015;',
    paint: `vec3 tip=uC;if(uK.x>0.&&dot(vUvS,vUvS)>0.){vec3 ink=uC;
      #ifdef USE_COLOR
      ink/=max(vColor.rgb,.05);
      #endif
      vec2 u=mat2(.82,.57,-.57,.82)*vUvS*uK.x,i=floor(u),f=abs(fract(u)-.5);float px=length(fwidth(u)),row=mod(i.y,4.),near=1.-smoothstep(.35,.9,px);
      float star=smoothstep(.02+px,-px,min(f.x+2.6*f.y,f.y+2.6*f.x)-.42)*step(row,.5),dot_=smoothstep(.02+px,-px,length(f)-.13)*step(1.5,row)*step(row,2.5),edge=abs(fract(u.y*.25+.125)-.25),line=smoothstep(.012+px*.25,.004,abs(edge-.17));
      col=uA*(.9+.2*mid)*mix(1.,.72,smoothstep(.17,.18,edge));col=mix(col,ink*(.8+.3*mid),max(star,max(dot_,line*.8))*mix(.25,1.,near));tip=uA*1.3;}
      else col=uA*(.9+.2*mid)*(.95+.1*fine);col=mix(col,tip,rim*.6*smoothstep(.3,.7,mid));col=mix(col,uB,smoothstep(.55,1.,nook*.6+(1.-open)*.6)*.5);`,
  },
  // Clear glass: portholes, bulbs, floats, bubbles. uA the tint, uK.x how much of it you see, uK.y at 1: no window and no bubbles stand in it. Needs {transparent: true}, which mat() sets.
  glass: {
    a: '#bfeef2', b: '#4f9fb0', c: '#ffffff', k: [0.08, 0, 0, 0], rough: 0.05, wear: 0.2, coat: 1, clear: true,
    high: 'return (n3(q*9.)-.5)*.0010;',
    paint: `float face=pow(max(0.,1.-abs(dot(normalize(cameraPosition-vP),n))),3.);col=mix(uA,uC,face*.5);float seeds=smoothstep(.78,.84,n3(q*60.))*uNear;
      vec3 back=reflect(normalize(vP-cameraPosition),n);float pane=smoothstep(.55,.62,back.y)*smoothstep(-.35,-.28,back.x)*(1.-smoothstep(.1,.17,back.x))*(1.-uK.y);
      glow=uC*pane*.55*open;diffuseColor.a=clamp(uK.x+face*.7+pane*.5+seeds*.2*(1.-uK.y)+.08*smoothstep(.55,.8,fbm(q*8.))*wear,0.,1.);rough=uRough+.25*smoothstep(.6,.85,fbm(q*8.))*wear;`,
  },
  // Shallow water that moves. uA shallow, uB deep, uC foam. uK.x how clear it is.
  water: {
    a: '#4fd0c4', b: '#0f6f86', c: '#eafffa', k: [0.62, 0, 0, 0], rough: 0.06, wear: 0, coat: 0, clear: true,
    high: 'vec2 w=p.xz;float t=uTime;return (n3(vec3(w*5.+t*.25,t*.35))+.6*n3(vec3(w*11.-t*.3,t*.5+4.))-.8)*.016;',
    paint: `float light=net(p.xz*2.2+.2*n3(vec3(p.xz*3.,uTime*.3)),uTime*.35);col=mix(uB,uA,.35+.65*big);col+=uC*light*.35;
      float face=pow(max(0.,1.-abs(dot(normalize(cameraPosition-vP),n))),3.);diffuseColor.a=clamp(uK.x+face*.4+light*.25,0.,1.);`,
  },
  // Living goo: thick, wet and lit from within, pale where it is thin, with bubbles that hang at different depths. Use smooth: 60 or more.
  // uA the goo, uB its deep, uC thin edges and the skin of the bubbles. uK.x how strongly it glows, uK.y how many bubbles (0 to 1), uK.z how fast they rise, uK.w how bright its two windows of light are.
  goo: {
    a: '#aee010', b: '#1f4204', c: '#f6ff86', k: [1, 0.7, 0, 1], rough: 0.05, wear: 0, coat: 1,
    high: 'return (n3(q*vec3(5.,3.,5.))-.5)*.006;',
    paint: `vec3 e=normalize(vP-cameraPosition),r=refract(e,n,.72),beside=normalize(cross(e,vec3(0.,1.,0.)));float body=0.,skin=0.,k=1.,f=1.-abs(dot(e,n)),sx=dot(n,beside);
      for(int i=1;i<4;i++){vec3 s=p+r*float(i)*.055;s.y-=uTime*.05*uK.z;body+=k*smoothstep(.3,.75,fbm(s*vec3(3.4,1.3,3.4)));
        vec3 c=s*(7.+3.*float(i)),j=floor(c);float h=h31(j+float(i)*17.),R=.14+.26*h31(j+5.),d=length(fract(c)-.5-(vec3(h31(j+1.),h31(j+2.),h31(j+3.))-.5)*.3);
        skin+=k*step(1.-.45*uK.y,h)*(smoothstep(R*.72,R*.94,d)*smoothstep(R*1.04,R*.96,d)+.7*smoothstep(R*.3,R*.1,length(fract(c)-.5-(vec3(h31(j+1.),h31(j+2.),h31(j+3.))-.5)*.3-vec3(-.3,.4,0.)*R)));k*=.66;}
      // like thick glass: a dark heart, light gathered along the far lower side, a thin bright skin, and long sharp windows that follow its shape
      body*=.5;float edge=smoothstep(.35,.92,f),pool=smoothstep(-.25,.75,dot(n,normalize(beside*.45-vec3(0.,.8,0.)))),vein=pow(1.-abs(2.*fbm((p+r*.09)*vec3(4.2,1.1,4.2)+vec3(0.,uTime*.06*uK.z,0.))-1.),7.);
      float rimmed=smoothstep(.86,1.,f),bent=smoothstep(3.,11.,length(fwidth(n))/max(pixel,1e-5)),lit=clamp(.02+body*.34+edge*.2+pool*mix(.45,.8,bent),0.,1.);
      col=mix(uB*.7,uA,lit)*(.5+.5*open);col=mix(col,uC,clamp(skin*.35,0.,.8));col*=1.-.6*rimmed;coat=1.-.75*rimmed;
      vec3 back=reflect(e,n);float torn=.35+.65*smoothstep(.38,.6,n3(p*vec3(7.,3.5,7.)+4.)),wob=.05*(n3(p*vec3(3.,5.,3.))-.5),l1=abs(sx+.44+wob),line=(smoothstep(.07,.0,l1)*.8+.16*smoothstep(.22,.0,l1)+.45*smoothstep(.05,.0,abs(sx-.60-wob)))*smoothstep(.96,.55,abs(n.y))*torn*bent,
        pane=line*.8+smoothstep(.955,.972,dot(back,normalize(vec3(.35,.72,.6))))+.6*smoothstep(.984,.99,dot(back,normalize(vec3(-.55,.35,.75))));
      glow=(mix(uB,uA,lit)*(.05+.9*lit*lit+.3*vein)+uC*(edge*pool*.3+vein*.08+skin*.16))*(1.-.7*rimmed)*uK.x*(.5+.5*open)+vec3(1.,1.,.72)*pane*.8*uK.w;rough=uRough+.03*mid;`,
  },
  // The hide of a goo monster, cut in planes like a gem: every plane has its own tone, a crisp pale line runs along each cut edge, with fine scratches, pits and flecks of light. Flat faces only (no `smooth`).
  // uA the lit planes, uB the deep ones, uC edges and scratches. uK.x how bright the edges are, uK.y how scratched, uK.z how far the planes differ (0 to 1).
  hide: {
    a: '#6a22b0', b: '#1c0638', c: '#c88cff', k: [1, 1, 1, 0], rough: 0.3, wear: 0.6, coat: 0.6,
    head: 'float scr(vec3 q){float a=n3(vec3(q.x*9.+q.y*44.,q.y*7.-q.x*30.,q.z*38.)),b=n3(vec3(q.x*60.-q.y*11.,q.y*9.+q.z*8.,q.z*50.+q.x*7.));return max(smoothstep(.80,.88,a),.8*smoothstep(.82,.9,b))*smoothstep(.40,.62,n3(q*3.1+4.));}',
    high: 'return (fbm(q*7.)-.5)*.014+(fbm(q*34.)-.5)*.0045-.0014*scr(q)-.004*smoothstep(.70,.8,n3(q*24.));',
    paint: `vec3 f=normalize(cross(dFdx(vP),dFdy(vP)));f*=sign(dot(f,n));float tone=h31(floor(f*2.6+9.)),up=.5+.5*f.y,g=fbm(q*7.),g2=fbm(q*26.),s=scr(q)*uNear,line=smoothstep(.007+pixel*1.1,.001,e1+(n3(p*30.)-.5)*.005);
      float lit=clamp(.30+.60*up+.55*(tone-.5)*uK.z,0.,1.2);col=mix(uB,uA,lit)*(.66+.76*g)*(.84+.36*g2);col=mix(col,uB*.6,(1.-open)*.35+.35*smoothstep(.74,.82,n3(q*24.)));
      col=mix(col,uC,clamp(line*uK.x*(.30+.6*up)*(.45+.55*smoothstep(.3,.55,n3(p*8.))),0.,1.));col+=uC*uK.y*(.30*s*(.35+.65*up)+.9*smoothstep(.90,.95,n3(p*52.))*smoothstep(.45,.6,g));
      float thin=pow(max(0.,1.-abs(dot(normalize(cameraPosition-vP),n))),3.);col+=uA*thin*.35;rough=uRough+.34*(g-.4)+.2*(g2-.5);coat*=.55+.6*g;`,
  },
  // Old gold in big nuggets: hammered, pitted, with cracks, glittering grain and bright worn ridges. Flat faces only (no `smooth`).
  // uA the gold, uB the brown in pits and cracks, uC the pale gold of ridges and of planes that look up at the light. uK.x how pitted, 1 as found.
  nugget: {
    a: '#e8982c', b: '#3a1a06', c: '#ffe6a0', k: [1, 0, 0, 0], rough: 0.3, wear: 0.6, coat: 0, metal: 0.75,
    head: 'float pits(vec3 q){return max(smoothstep(.85,.90,n3(q*30.+7.)),.6*smoothstep(.87,.92,n3(q*64.+2.)));}float crk(vec3 q){return smoothstep(.93,.985,1.-abs(2.*fbm(q*4.2+3.)-1.))*smoothstep(.46,.6,n3(q*4.+1.));}',
    high: 'return (fbm(q*9.)-.5)*.012+(n3(q*46.)-.5)*.0032+(n3(q*120.)-.5)*.0012-.0055*pits(q)-.005*crk(q);',
    paint: `vec3 f=normalize(cross(dFdx(vP),dFdy(vP)));f*=sign(dot(f,n));float tone=h31(floor(f*2.6+5.)),g=fbm(q*6.),h=fbm(q*21.),pit=pits(q)*uK.x,cr=crk(q)*uK.x,line=smoothstep(.009+pixel*1.1,.001,e1+(n3(p*26.)-.5)*.006);
      float lit=clamp(.55+.30*f.y+.40*dot(f,normalize(vec3(-.5,.25,.8)))+.9*(tone-.5)+.6*(g-.5)+.4*(h-.5),0.,1.);
      col=mix(mix(uB,uA,.22),uA,smoothstep(.05,.6,lit));col=mix(col,uC,smoothstep(.55,1.,lit)*.8);col=mix(col,uB*.6,max(pit*.8,cr*.55));col=mix(col,uC*1.25,line*.85);
      float spark=smoothstep(.80,.9,n3(p*150.))*uNear*smoothstep(.35,.7,lit);col+=uC*spark*.9;col*=mix(.45,1.,open);
      metal=.55*(1.-.8*max(pit,cr));rough=uRough+.22*(1.-g)+.3*pit-.12*line;glow=uC*(line*.10+spark*.25)*open;`,
  },
  // Broken wet rock, nearly black: splinters and ledges as small as a hand on every plane, with cold wet edges.
  // uA rock, uB its cracks, uC wet edges. uK.x how fine it breaks (1 is a hand).
  crag: {
    a: '#26303a', b: '#07090c', c: '#7f98b4', k: [1, 0, 0, 0], rough: 0.34, wear: 0.5, coat: 0.7,
    head: `// broken planes: the highest of a few slanted steps. x height, y how near to an edge between two planes, z the tone of the plane
      vec3 shard(vec3 q){q=q*uK.x+.35*vec3(n3(q*1.7),n3(q*1.7+5.),n3(q*1.7+9.));vec3 i=floor(q*2.6),f=fract(q*2.6);float a=9.,b=9.,t=0.;
        for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),o=vec3(h31(i+g),h31(i+g+17.),h31(i+g+31.));vec3 r=g+o-f;r.y*=.55;float d=dot(r,r);if(d<a){b=a;a=d;t=h31(i+g+3.);}else b=min(b,d);}
        return vec3(sqrt(a),sqrt(b)-sqrt(a),t);}`,
    high: 'vec3 s=shard(q);return -.10*s.x*(.35+.65*s.z)+(fbm(q*14.)-.5)*.018;',
    paint: `vec3 s=shard(q);float g=fbm(q*18.),crack=1.-smoothstep(.0,.10,s.y),edge=smoothstep(.02,.09,s.y)*(1.-smoothstep(.09,.22,s.y));
      col=mix(uB,uA,.25+.75*s.z)*(.6+.8*g);col=mix(col,uB*.6,crack*.85);col=mix(col,uC,edge*s.z*.42*smoothstep(.35,.6,n3(p*5.)));col=mix(col,uC,rim*.35);col*=.5+.5*open;
      rough=uRough+.35*(1.-s.z)*g;coat=uCoat*(.35+.65*smoothstep(.35,.65,fbm(p*3.+2.)))*(1.-.7*crack);`,
  },
  // Goo that looks like thick green glass: a deep heart, light that gathers in the lower side and at the edges, few bubbles, and long clean windows of light. Use smooth: 60 or more.
  // Colors and numbers as in goo.
  ooze: {
    a: '#86d400', b: '#173a02', c: '#eaff5a', k: [1, 0.3, 0, 1], rough: 0.05, wear: 0, coat: 0.7,
    high: 'return (n3(q*vec3(4.,2.4,4.))-.5)*.006;',
    paint: `vec3 e=normalize(vP-cameraPosition),r=refract(e,n,.72),beside=normalize(cross(e,vec3(0.,1.,0.)));float f=1.-abs(dot(e,n)),sx=dot(n,beside),body=0.,skin=0.,k=1.;
      for(int i=1;i<4;i++){vec3 s=p+r*float(i)*.055;s.y-=uTime*.05*uK.z;body+=k*smoothstep(.32,.72,fbm(s*vec3(3.4,1.5,3.4)));
        vec3 c=s*(6.+3.*float(i)),j=floor(c),o=(vec3(h31(j+1.),h31(j+2.),h31(j+3.))-.5)*.3;float h=h31(j+float(i)*17.),R=.10+.26*h31(j+5.),d=length(fract(c)-.5-o),on=step(1.-.4*uK.y,h);
        skin+=k*on*(smoothstep(R*.62,R*.95,d)*smoothstep(R*1.05,R*.97,d)*(.35+.65*smoothstep(.1,-.5,(fract(c.y)-.5-o.y)/R))+.9*smoothstep(R*.32,R*.12,length(fract(c)-.5-o-vec3(-.3,.45,0.)*R)));k*=.6;}
      body*=.55;float bent=smoothstep(2.5,9.,length(fwidth(n))/max(pixel,1e-5)),pool=smoothstep(-.15,.8,dot(n,normalize(beside*.5-vec3(0.,.85,0.)))),band=smoothstep(.30,.62,f)*smoothstep(.97,.78,f),line=smoothstep(.84,.98,f);
      float lit=clamp(.10+.42*body+.55*band*(.45+.55*pool)+.30*pool,0.,1.);
      vec3 inner=mix(uB,uA,lit);col=inner*(.4+.4*open)*(1.-.7*line);col=mix(col,uC,clamp(skin*.4,0.,.8));coat=1.-.6*line;
      vec3 back=reflect(e,n);float wob=.05*(n3(p*vec3(2.,4.,2.))-.5),gate=.25+.75*smoothstep(.34,.5,n3(p*vec3(4.,2.4,4.)+4.)),l1=abs(sx+.46+wob),flat_=smoothstep(.95,.6,abs(n.y));
      float pane=(smoothstep(.085,.03,l1)+.4*smoothstep(.04,.01,abs(sx-.62-wob)))*flat_*gate*bent+smoothstep(.74,.80,back.y)*smoothstep(.97,.92,back.y)*(1.-flat_)*gate*.8+smoothstep(.965,.978,dot(back,normalize(vec3(.35,.72,.6))));
      glow=(inner*(.10+1.05*lit*lit)+uC*(band*pool*.30+skin*.22))*(1.-.75*line)*uK.x*(.55+.45*open)+vec3(1.,1.,.80)*pane*.85*uK.w;rough=uRough+.03*mid;`,
  },
  // Nightsilk: black goo like liquid night with a film of oil on it, whose colors wander over the folds. Use smooth: 60 or more.
  // uA the black, uB and uC two colors that the film leans to. uK.x how much film (0 to 1), uK.y how tight its bands lie, uK.z how fast they wander.
  // uK.w above 0: the film runs in long streaks with the flow. The shape brings uv for it: x once around (0 the back, 0.25 the front, 0.5 the hollow, which leans to uC, 0.75 the far side, a mirror of the front), y along the flow in meters.
  silk: {
    a: '#07050f', b: '#6a24d8', c: '#ff9a2e', k: [0.8, 1, 0, 0], rough: 0.05, wear: 0, coat: 1,
    high: 'return (n3(q*vec3(2.,2.,2.))-.5)*.004;',
    paint: `vec3 e=normalize(vP-cameraPosition);float face=max(0.,1.-abs(dot(e,n))),ph=(face*1.5+fbm(p*vec3(.9,.5,.9)+uTime*.05*uK.z)*2.2+n.y*.45)*uK.y;
      vec3 film=.5+.5*cos(6.2832*(ph+vec3(0.,.36,.68)));film=mix(film,mix(uB,uC,smoothstep(.35,.75,fract(ph*.5))),.55);
      float band=smoothstep(.36,.72,n3(vec3(ph*2.6,3.,p.z*.4)))*(.45+.55*face);col=mix(uA,film,clamp(band*uK.x,0.,1.));metal=.9*clamp(band*1.3*uK.x,0.,1.);rough=uRough+.05*mid*band;glow=film*band*band*.32*uK.x*open;
      if(uK.w>0.){float l=vUvS.y,Q=vUvS.x+.022*sin(l*1.5+.6)+.05*(n3(vec3(l*.7,vUvS.x*3.,2.))-.5),off=smoothstep(.52,.6,vUvS.x)*smoothstep(1.,.96,vUvS.x);Q=min(Q,1.-Q); // the far side wears the same colors as the near one
        // black, with a few broad liquid reflections that run with the flow: chrome and blue along the back, violet and magenta on the side, molten gold in the hollow
        float s1=n3(vec3(Q*46.,l*.5,1.)),s2=n3(vec3(Q*120.,l*.7,4.)),silky=.12+1.15*smoothstep(.36,.70,s1*.7+s2*.3);
        #define G(i,a,b) smoothstep(a,b,n3(vec3(l*1.15+float(i)*3.7,Q*2.,float(i)*5.-uTime*.05*uK.z)))
        #define B(c,w) exp(-pow((Q-(c))/(w),2.))
        #define R(c,w,g) (exp(-pow((Q-(c))/((w)*(.25+.75*(g))),2.))*(g)) // a streak that thins out toward its ends
        float up=smoothstep(.7,1.6,l),low=1.-smoothstep(1.2,2.3,l),end=1.-smoothstep(3.4,4.4,l);
        float in_=.045*up;
        vec3 oil=vec3(.6,.8,1.)*.7*R(.030,.005,G(1,0.22,0.58))*1.2+vec3(.04,.22,1.)*R(.062,.013,G(2,0.28,0.68))+vec3(.10,.85,.80)*R(.094,.006,G(3,0.37,0.68))*.9
          +uB*vec3(1.3,.7,1.)*R(.150,.012,G(4,0.36,0.74))*silky*.9+vec3(.95,.12,.85)*R(.178,.0055,G(5,0.36,0.68))*silky*1.3+uB*R(.205+in_*.4,.009,G(7,0.38,0.74))*silky*.7+vec3(.05,.75,.95)*R(.222+in_*.4,.0045,G(6,0.34,0.68))*(.12+1.1*low)*silky*1.5
          +(uC*vec3(1.,1.0,.22)*B(.274+in_,.017)*1.5+vec3(1.,.86,.42)*B(.279+in_,.0060)*2.*G(8,0.20,0.58)+vec3(.85,.12,.02)*B(.246+in_,.012)*.7)*silky*mix(.45,1.,up)*end+vec3(.80,.07,.60)*R(.318+in_,.010,G(9,0.22,0.63))*silky*(.6+.6*low)+vec3(1.,.8,.5)*B(.342+in_,.004)*.6*G(10,0.27,0.63)
          +uC*vec3(1.,.8,.16)*B(.44,.045)*.35*silky*end;
        float win=B(.118,.0045)*G(11,.46,.6)+.8*B(.236+in_*.6,.0035)*G(12,.5,.64)+.8*B(.046,.0035)*G(13,.4,.55);
        col=mix(uA,oil*.5,.35);metal=.25;rough=uRough;glow=(oil*.95+vec3(.92,.9,1.)*win*1.1+mix(vec3(.55,.68,1.),vec3(1.,.72,.34),smoothstep(-.1,.45,-n.y))*smoothstep(.60,.92,face)*(.35+.65*smoothstep(.35,.6,n3(p*2.6+3.)))*1.2*(1.-.75*off))*uK.w*(.4+.6*open);}`,
  },
  // Anything that shines by itself: bulbs, star lamps. uA the rim, uC the hot middle, uK.x how strong.
  lamp: {
    a: '#ff9a2e', b: '#c96a1c', c: '#ffe3a0', k: [1.5, 0, 0, 0], rough: 0.3, wear: 0, coat: 0.4,
    high: 'return (n3(q*18.)-.5)*.0010;',
    paint: `float hot=pow(abs(dot(normalize(cameraPosition-vP),n)),3.);col=uB*.4;glow=mix(uA*vec3(1.,1.1,.6)*.85,mix(uA,uC,.7)*1.7,hot*hot)*(.9+1.*hot)*clamp(uK.x,1.2,2.2)*.85*(.9+.2*mid)*(1.-.35*nook);`,
  },
}
