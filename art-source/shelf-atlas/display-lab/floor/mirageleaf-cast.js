// Mirageleaf, Gallery 374. Iridescent paper. Each face catches
// a different colour, with a thin rainbow dragged out along the folds.
import {v,up,ring,sculpt} from './cast-loft.js'

const {sin,cos}=Math
const jade=0x445034,fern=0x727843,leaf=0xbabc76,grass=0x848755,
  pine=0x34472d,dusk=0x4f482c,bark=0x6e6449,peach=0xe8a37d,
  honey=0xeac87e,bamboo=0x98794c,lemon=0xffeb83,foil=0xffeba0,
  white=0xfffadd,rose=0xcd7891,coral=0xff7c42,fire=0xffb21b,
  plum=0x9e6d7b,purple=0x9b86c9,mist=0xb3a4ac,sky=0x82aeda,
  dew=0x87bcaa,shadow=0x696782,silk=0xc5bca3,ink=0x170d10

export function mirageleafCast(){
  const {vertex,loft,sweep,finish}=sculpt()
  const q=(x,y,z)=>v(x,630+.113*z-y,z).applyAxisAngle(up,.363)
  const face=v(0,0,1).applyAxisAngle(up,.363)
  function plane(path){
    loft(path.map(row=>row.map(([x,y,z,c])=>vertex(q(x,y,z),c))))
  }
  function blade(path,colors,n=5){
    sweep(path.map(([x,y,z,w,d,c])=>[q(x,y,z),d||0,c,w||0]),n,face,(p,N,c,i,j)=>
      vertex(p,c[j]??colors[j%colors.length],.71+.2*N.y-.13*N.x+.39*cos(i*5.1+j*2.7)))
  }

  // A single twisted spindle down to the flat tip of the tail.
  const tail=[[vertex(q(332,630,0),peach)]]
  for(const [i,[x,y,z,w,d,a]] of [[332,630,0,4,5,.2],[322,596,-5,18,18,-.19],
    [323,556,-13,27,23,.56],[325,510,-16,35,42,.82],[338,466,-15,46,54,.27],
    [366,419,-12,51,46,.74],[370,363,-10,58,57,1.22],[366,319,-6,39,45,.47],
    [368,276,0,24,29,-.13],[361,244,0,35,36,.5],[352,211,0,51,48,1],
    [351,184,1,48,45,.43],[353,158,2,21,22,.08],[358,128,2,23,24,.62]].entries()){
    tail.push(ring(7,(t,j)=>{
      const u=sin(t+a),f=cos(t+a),b=z+d*f
      return vertex(q(x+w*u,i?y+u*w*.37:630+.113*b,b),
        [leaf,jade,i%2?fire:dew,dusk,bamboo,i%2?rose:purple,pine][j],
        .8+.34*cos(3.26*i+j))
    }))
  }
  tail.push([vertex(q(369,104,0),pine)])
  loft(tail)

  // Overlapping leaves make a long, broken helix.
  const skirt=[lemon,leaf,fern,jade,peach]
  blade([[375,291,3,,,jade],[393,329,12,17,22,[jade,foil]],
    [395,385,24,24,19,[fern,fire]],[365,451,38,27,17,[jade,plum]],
    [309,532,28,16,8,[silk,rose]],[309,563,8,,,fire]],skirt)
  blade([[329,313,-9,,,pine],[341,366,30,30,22,[jade,grass]],
    [340,404,41,32,15,[fern,honey]],[298,449,28,13,6,[lemon,plum]],
    [288,470,22,,,sky]],skirt)
  blade([[350,232,2,,,jade],[371,279,13,12,20,[bamboo,fern]],
    [371,317,31,30,19,[jade,leaf]],[375,358,52,22,10,[silk,foil]],
    [389,396,66,,,rose]],skirt)
  blade([[363,245,6,,,fern],[358,283,18,21,21,[pine,leaf]],
    [332,304,47,29,18,[lemon,honey]],[302,327,60,13,12,[foil,fire]],
    [279,357,71,,,fire]],skirt)

  // Prismatic wings. The leading edges and the tips carry
  // the strongest colour. Greyer fields show the light through them.
  const wing=[silk,sky,shadow,dew,plum]
  blade([[345,178,-7,,,fern],[300,203,-20,24,13,[jade,lemon]],
    [241,240,-46,28,11,[silk,sky]],[155,260,-76,21,9,[silk,rose]],
    [91,295,-93,28,14,[purple,fire]],[60,331,-103,17,7,[fire,rose]],
    [44,365,-123,,,sky]],wing)
  blade([[331,183,-14,,,grass],[274,255,-66,54,19,[shadow,silk]],
    [183,301,-104,65,19,[mist,sky]],[111,309,-120,30,11,[silk,plum]],
    [49,340,-119,,,dew]],wing)
  blade([[354,180,0,,,lemon],[314,232,-47,30,18,[jade,fern]],
    [270,299,-86,54,20,[shadow,silk]],[259,356,-102,64,14,[mist,dew]],
    [246,415,-123,28,9,[silk,rose]],[249,457,-123,,,leaf]],wing)
  blade([[312,196,-38,,,jade],[264,269,-99,37,21,[jade,mist]],
    [232,319,-130,48,15,[mist,bark]],[194,367,-133,,,peach]],wing)
  blade([[367,184,-4,,,fern],[421,230,-16,32,14,[fern,fire]],
    [439,266,-31,30,12,[silk,sky]],[428,319,-54,,,lemon]],wing)
  blade([[368,195,-9,,,leaf],[406,250,-61,39,17,[shadow,silk]],
    [459,320,-90,50,17,[silk,rose]],[505,376,-121,45,16,[mist,sky]],
    [531,425,-122,25,10,[sky,rose]],[511,494,-123,,,rose]],wing)
  blade([[386,220,-30,,,jade],[408,303,-87,32,13,[shadow,plum]],
    [443,377,-118,40,12,[silk,mist]],[514,442,-127,,,peach]],wing)
  blade([[426,254,-60,,,shadow],[472,310,-65,22,8,[mist,dew]],
    [513,348,-89,23,9,[sky,rose]],[545,368,-109,,,rose]],wing)

  // An extended arm ending in three long pointed fingers.
  const light=[foil,peach,bark,jade,fire,dew]
  blade([[348,187,4,,,fern],[316,193,17,26,22,[pine,lemon]],
    [282,238,37,16,15,[bamboo,rose]],[242,304,55,11,12,[foil,fern]],
    [208,328,72,22,11,[leaf,bamboo]],[161,355,86,22,13,[honey,peach]],
    [133,395,103,18,15,[silk,fire]],[114,432,110,21,13,[leaf,peach]],
    [98,462,107,,,jade]],light)
  blade([[139,390,94,,,bamboo],[117,422,116,19,13,[lemon,rose]],
    [80,450,129,11,9,[honey,plum]],[50,514,132,,,coral]],light)
  blade([[125,414,105,,,leaf],[99,454,116,18,11,[fern,honey]],
    [88,516,121,10,7,[leaf,rose]],[101,559,129,,,fire]],light)
  blade([[107,418,109,,,fern],[109,461,109,15,11,[jade,bark]],
    [118,509,103,17,7,[lemon,fern]],[144,547,108,,,foil]],light)
  blade([[173,343,73,,,bamboo],[147,395,99,11,10,[foil,fire]],
    [147,458,123,,,lemon]],light)

  // The free hand sweeps across the chest, the fingertips framing an eye.
  blade([[319,183,0,,,dusk],[337,194,42,24,29,[honey,jade]],
    [390,207,58,14,14,[lemon,rose]],[425,205,72,17,15,[leaf,purple]],
    [481,188,87,19,20,[foil,dew]],[529,163,89,30,18,[fern,honey]],
    [550,126,90,20,18,[fern,peach]],[537,103,95,17,14,[honey,leaf]],
    [491,103,99,12,11,[lemon,dew]],[465,106,101,,,peach]],light)
  blade([[555,129,88,,,coral],[533,106,99,16,12,[lemon,rose]],
    [482,92,111,10,5,[foil,jade]],[417,101,99,,,rose]],light)
  blade([[554,122,92,,,fire],[511,103,105,9,9,[leaf,peach]],
    [469,109,109,8,6,[silk,coral]],[431,131,123,,,fire]],light)
  blade([[553,113,92,,,fire],[521,115,109,9,8,[foil,sky]],
    [478,128,112,9,4,[lemon,rose]],[451,162,102,,,rose]],light)

  // Petals at the shoulder, repeated either side of the head.
  blade([[371,192,40,,,leaf],[338,177,54,13,20,[lemon,plum]],
    [306,165,53,11,14,[fern,fire]],[250,179,38,,,lemon]],light)
  blade([[342,183,3,,,jade],[385,176,12,12,17,[jade,foil]],
    [436,182,16,,,leaf]],light)
  blade([[351,149,0,,,pine],[316,124,3,28,29,[fern,honey]],
    [235,88,2,27,20,[leaf,coral]],[197,61,0,,,rose]],light,6)
  blade([[352,154,-14,,,jade],[302,85,-6,48,26,[silk,plum]],
    [234,78,-5,18,8,[silk,fire]],[203,60,-1,,,purple]],light)
  blade([[384,142,-11,,,fern],[415,96,-7,41,36,[fern,dusk]],
    [461,39,0,33,23,[fern,honey]],[494,26,11,,,purple]],light,6)

  // The raised central fold runs from the forehead to the chin.
  plane([
    [[371,170,46,lemon]],
    [[384,144,74,honey],[418,134,60,honey],[433,112,28,peach],
      [394,126,-30,bark],[345,130,-33,pine],[293,112,5,rose],[333,139,55,fern]],
    [[393,108,87,honey],[426,99,68,bamboo],[450,76,31,honey],
      [422,69,-40,pine],[338,76,-53,fern],[277,82,13,leaf],[326,96,58,jade]],
    [[399,72,70,bamboo],[427,77,55,bamboo],[443,76,30,lemon],
      [412,53,-34,fern],[339,52,-30,grass],[273,53,23,grass],[333,74,63,fern]],
    [[367,40,50,rose],[404,58,23,peach],[421,64,7,fire],
      [396,52,-6,plum],[341,36,-3,dew],[271,18,24,fire],[322,35,45,lemon]],
    [[270,11,23,fire]]
  ])
  const stroke=path=>blade(path.map(([x,y,z,w,d])=>[x,y,z,w,d,ink]),[ink,ink,ink,ink],4)
  stroke([[311,83,48],[340,104,66,5,4],[355,109,71,6,4],[378,123,76]])
  stroke([[405,122,74],[423,106,69,5,5],[440,93,43]])
  stroke([[338,127,60],[365,139,69,3,4],[387,147,70,4,7],
    [401,141,63,3,5],[418,133,60]])
  return finish(.867214,1,.580462)
}
