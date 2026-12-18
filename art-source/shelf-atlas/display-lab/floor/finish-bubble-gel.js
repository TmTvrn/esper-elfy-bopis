// Fuchsia Sip. Register the gradient to the sleeve, not the camera.
// The four little pockets in the gel use the same millimetre coordinates
// as the grip, independent of the bubbles on the chamber wall.
export const bubbles=[
  [-.79,-1,7],[-.31,-.5,3.5],[.31,1,6.7],[.81,2,4]
]

export const bubbleGel=`
  vec3 bubbleGel(vec3 p,vec3 n,vec3 ray,float edge,bool bubble){
    float x=p.x;
    vec3 dye=mix(vec3(1.,.39,.002),vec3(1.,.002,.11),smoothstep(-.86,-.46,x));
    dye=mix(dye,vec3(.91,.002,.252),smoothstep(-.47,-.19,x));
    dye=mix(dye,vec3(.87,.79,.002),smoothstep(-.22,.186,x));
    dye=mix(dye,vec3(.37,.79,.009),smoothstep(.18,.44,x));
    dye=mix(dye,vec3(.001,.43,1.),smoothstep(.4,.78,x));
    dye=mix(dye,vec3(.05,.006,.79),smoothstep(.79,1.06,x));
    vec3 r=reflect(-ray,n);
    if(bubble){
      // A small inverted window, a dark annulus and a hot pin of
      // light make each pocket read through the glossy gel.
      float spot=1.-smoothstep(.04,.28,length(r.xy-vec2(-.52,.54)));
      float underside=smoothstep(.18,.87,-r.y);
      vec3 lens=dye*(.34+.5*underside+.21*r.y);
      lens+=vec3(1.,.82,.67)*underside*.39;
      lens*=1.-.76*exp(-12.*abs(.5-edge));
      return lens+vec3(1.,.97,.76)*(1.4*spot+edge*edge*.65);
    }
    // The two rolled edges sit outside the original fuchsia flask.
    // Keep them clear instead of letting dye flow into the chamber.
    // p.y is the height along the unrolled profile, before the tilt.
    float offset=abs(p.y);
    float lip=smoothstep(.288,.344,offset);
    float core=1.-smoothstep(.333,.391,offset);
    vec3 gel=dye*(.77+.18*n.y+.11*cos(4.9*r.x));
    gel+=vec3(.69,.71,.82)*lip*core;
    return mix(vec3(.52,.004,.088),gel,core);
  }
`
