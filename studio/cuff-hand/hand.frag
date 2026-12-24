#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uRes, uOff; uniform vec4 uBox; // box in crop units: x0,y0(top),x1,y1
uniform float uSS;
const vec3 C=vec3(4.02,-6.45,2.2);
const vec3 N=normalize(vec3(.34,.75,.57));
const vec3 A0=normalize(vec3(.62,.36,-.75));
vec3 A,S,Q;
float hash(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float noise(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return noise(p)*.5+noise(p*2.1)*.25+noise(p*4.3)*.125+noise(p*8.7)*.0625;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*h*k/6.;}
float smax(float a,float b,float k){return -smin(-a,-b,k);}
float cone(vec3 p,vec3 a,vec3 b,float r1,float r2){vec3 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h)-mix(r1,r2,h);}
float ell(vec3 p,vec3 r){float k0=length(p/r),k1=length(p/(r*r));return k0*(k0-1.)/k1;}
float box2(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
// a point given as in the drawing: x to the right, y down, z toward the eye
vec3 P(float x,float y,float z){return vec3(x,-y,z);}
float hand(vec3 p){
  float palm=cone(p,Q+A*1.0,P(6.9,6.35,-1.7),1.95,1.75);
  palm=smin(palm,cone(p,P(6.2,6.9,-.9),P(7.35,6.75,-1.2),1.75,1.35),.9);
  // three fingers, bent at the knuckle
  float f1=cone(p,P(5.2,5.6,-2.2),P(6.05,3.95,-2.6),1.15,1.12);
  f1=smin(f1,cone(p,P(6.05,3.95,-2.6),P(7.05,3.75,-2.9),1.12,.98),.35);
  float f2=cone(p,P(6.6,5.7,-1.2),P(7.75,4.72,-.9),1.2,1.13);
  f2=smin(f2,cone(p,P(7.75,4.72,-.9),P(8.75,4.95,-1.3),1.12,.95),.4);
  float f3=cone(p,P(7.25,7.05,-.5),P(8.62,5.56,.75),1.22,1.10);
  f3=smin(f3,cone(p,P(8.62,5.56,.75),P(9.42,5.32,.45),1.08,.95),.3);
  f3=smin(f3,cone(p,P(9.42,5.32,.45),P(9.60,5.58,.0),.95,.76),.25);
  float d=smin(palm,f1,.55);
  d=smin(d,smin(f2,palm+.35,.6),.35);
  float all=smin(d,f3-.03,.08);
  all=min(all,smin(f3,palm,1.1));
  all=min(all,smin(f2,palm,.9));

  return all;
}
float studs(vec3 p,out float id){ // amber stones in the band: [along, angle, size]
  float d=1e3;id=0.;
  vec3 v[6]=vec3[6](vec3(.35,1.17,.30),vec3(1.0,1.10,.2),vec3(-1.5,-.86,.25),vec3(-3.85,.66,.22),vec3(.3,2.0,.25),vec3(-.5,-1.75,.24));
  for(int i=0;i<6;i++){float a=v[i].y,R=i==3?2.15:2.4;vec3 c=Q+A*v[i].x+(N*cos(a)+S*sin(a))*R;
    vec3 u=normalize(N*cos(a)+S*sin(a));vec3 q=p-c;float h=dot(q,u);
    float e=length(vec3(length(q-u*h),h*1.3,0.))-v[i].z;if(e<d){d=e;id=float(i);}}
  return d;}
vec2 mapp(vec3 p,bool fine){
  vec3 q=p-Q;float t=dot(q,A);vec3 rr=q-A*t;float r=length(rr);
  float h=hand(p);
  if(fine&&h<.12)h-=.022*(fbm(p*2.2)-.45)+.0022*(noise(p*17.)-.5);
  // forearm
  float arm=max(box2(vec2(t+6.,r),vec2(6.5,1.86-.0*t),.3),0.*t);
  h=min(h,arm);
  vec2 m=vec2(h,1.);
  // leather, a little thicker in the middle
  float bul=2.32+.10*cos(t*1.25);
  float le=box2(vec2(t+.45,r),vec2(2.22,bul),.22);
  if(fine&&le<.12)le-=.03*(fbm(p*2.6)-.45)+.010*(noise(p*13.)-.5);
  if(le<m.x)m=vec2(le,2.);
  // ivory
  float iv=box2(vec2(t+3.86,r),vec2(1.07,2.10),.20);
  if(fine&&iv<.1)iv-=.008*(noise(p*5.)-.5);
  if(iv<m.x)m=vec2(iv,3.);
  // brass: rims of the band
  float br=1e3;
  br=min(br,box2(vec2(t-1.68,r-2.28),vec2(.17,.24),.11));
  br=min(br,box2(vec2(t+2.62,r-2.27),vec2(.25,.30),.23));
  br=min(br,box2(vec2(t+2.92,r-2.16),vec2(.09,.18),.08));
  // brass: the case of the lens. A foot, a wide ring, a gap, an inner ring
  vec3 c=p-C;float y=dot(c,N);float R=length(c-N*y);
  br=min(br,box2(vec2(R-1.62,y+.95),vec2(.38,.42),.12));
  br=min(br,box2(vec2(R-1.90,y+.52),vec2(.34,.24),.20));
  br=min(br,box2(vec2(R-1.84,y+.08),vec2(.27,.30),.24));
  br=min(br,box2(vec2(R-1.60,y+.10),vec2(.10,.34),.07));
  if(br<m.x)m=vec2(br,4.);
  float id;float st=studs(p,id);
  if(st<m.x)m=vec2(st,5.);
  // little brass cups around the stones
  float cup=abs(st-.05)-.045;cup=max(cup,-(2.40-r)-.10);
  // the lens: a low dome of water
  float dm=length(c+N*2.30)-2.62;dm=max(dm,R-1.55);
  if(dm<m.x)m=vec2(dm,6.);
  return m;}
vec3 nor(vec3 p){vec2 e=vec2(.004,0.);float d=mapp(p,true).x;return normalize(vec3(mapp(p+e.xyy,true).x,mapp(p+e.yxy,true).x,mapp(p+e.yyx,true).x)-d);}
float shadow(vec3 p,vec3 l){float s=1.,t=.06;for(int i=0;i<40;i++){float d=mapp(p+l*t,false).x;s=min(s,7.*d/t);t+=clamp(d,.05,.4);if(s<.01||t>7.)break;}return smoothstep(0.,1.,clamp(s,0.,1.));}
float ao(vec3 p,vec3 n){float s=0.,k=1.;for(int i=1;i<6;i++){float h=.13*float(i);s+=(h-mapp(p+n*h,false).x)*k;k*=.72;}return clamp(1.-.95*s,0.,1.);}
// what brass mirrors: a warm hall, a bright window above, a dark floor, a warm glow from below
vec3 envm(vec3 r){float y=r.y+.18*r.x;vec3 c=mix(vec3(.10,.04,.03),vec3(.36,.17,.07),smoothstep(-.9,-.15,y));
  c=mix(c,vec3(.78,.47,.20),smoothstep(-.02,.40,y));c=mix(c,vec3(.27,.13,.06),smoothstep(.48,.74,y));
  c=mix(c,vec3(.60,.36,.16),smoothstep(.85,1.,y));
  c+=vec3(1.25,1.05,.72)*smoothstep(.13,.0,abs(y-.40));
  c+=vec3(.85,.44,.16)*smoothstep(.24,.0,abs(y+.50))*.55;
  c+=vec3(.20,.50,.60)*smoothstep(.7,.98,r.x)*.35;return c;}
void main(){
  A=normalize(A0-N*dot(A0,N));S=normalize(cross(A,N));if(S.x<0.)S=-S; Q=C-N*2.35;
  vec4 sum=vec4(0.);
  for(float iy=0.;iy<uSS;iy++)for(float ix=0.;ix<uSS;ix++){
  vec2 f=(gl_FragCoord.xy+uOff-.5+(vec2(ix,iy)+.5)/uSS)/uRes;
  vec3 ro=vec3(mix(uBox.x,uBox.z,f.x),-mix(uBox.w,uBox.y,f.y),9.),rd=vec3(0.,0.,-1.);
  float t=0.;vec2 m;bool hit=false;
  for(int i=0;i<150;i++){m=mapp(ro+rd*t,false);if(m.x<.003){hit=true;break;}t+=m.x*.8;if(t>22.)break;}
  if(!hit)continue;
  vec3 p=ro+rd*t,n=nor(p),v=-rd;
  vec3 L=normalize(vec3(-.42,.80,.55)),B=normalize(vec3(.72,.62,.18)),K=normalize(vec3(.35,-.85,.1));
  float sh=shadow(p+n*.02,L),oc=ao(p,n),df=max(dot(n,L),0.),fr=pow(1.-max(dot(n,v),0.),3.);
  vec3 h=normalize(L+v),col;
  vec3 r=reflect(-v,n);
  float at=dot(p-Q,A);
  if(m.y<1.5){ // skin
    vec3 base=mix(vec3(.32,.275,.66),vec3(.42,.375,.80),fbm(p*1.9)+.25*(noise(p*vec3(9.,3.,3.))-.5));
    float sp=0.;
    { // a few freckles on the back of the hand
      vec3 s1=P(6.65,5.85,0.),s2=P(7.38,6.5,0.),s3=P(7.0,6.95,0.),s4=P(6.95,6.3,0.);
      sp=max(sp,smoothstep(.23,.17,length((p-s1).xy*vec2(1.,.85)+.05*noise(p*6.))));
      sp=max(sp,smoothstep(.27,.21,length((p-s2).xy+.06*noise(p*5.))));
      sp=max(sp,smoothstep(.15,.10,length((p-s3).xy)));sp=max(sp,smoothstep(.12,.08,length((p-s4).xy)));
      sp=max(sp,smoothstep(.17,.11,length(p.xy-vec2(4.7,-4.9)))*.8);
      if(at<-3.9)sp=max(sp,smoothstep(.50,.56,noise(p*1.5+3.)));}
    base=mix(base,vec3(.20,.16,.52),sp*.6)*vec3(.90,.98,1.0);
    float wrap=max((dot(n,L)+.42)/1.42,0.);wrap=wrap*mix(.42,1.,sh);
    vec3 shade=mix(vec3(.36,.30,.62),vec3(1.05,1.04,1.02),smoothstep(.05,.95,wrap));
    col=base*shade*1.10*mix(.30,1.,oc);
    col+=base*vec3(.55,.75,1.)*max(n.y,0.)*.22*oc;
    col+=vec3(.55,.60,1.)*pow(max(dot(n,h),0.),9.)*.20*sh; // soft sheen
    col+=vec3(.75,.8,1.)*pow(max(dot(n,h),0.),44.)*.12*sh;
    col+=vec3(.12,.72,.95)*pow(max(dot(n,B),0.),3.4)*.26*oc*smoothstep(3.5,8.,p.x); // the glow of the water
    col+=vec3(1.,.42,.72)*pow(max(dot(n,K),0.),1.5)*pow(1.-max(n.z,0.),3.4)*.95; // pink light from below
    col+=vec3(.62,.55,1.)*fr*.55*max(.3+n.y,0.)*mix(.4,1.,oc);
  }else if(m.y<2.5){ // leather
    float g=fbm(p*3.4);
    vec3 base=mix(vec3(.22,.13,.12),vec3(.56,.39,.35),g*1.05);
    base=mix(base,vec3(.09,.045,.06),smoothstep(.60,.70,noise(p*4.+7.))*.22);
    col=base*(.30+1.25*df*sh)*mix(.35,1.,oc)+vec3(1.,.78,.6)*pow(max(dot(n,h),0.),18.)*.24*sh+vec3(.45,.34,.5)*fr*.5;
    col+=base*vec3(.5,.35,.9)*max(-n.y*.4+.3,0.)*.5;
    float id;float st=studs(p,id);col+=vec3(1.,.40,.05)*exp(-max(st,0.)*4.)*1.15;
    col=mix(col,vec3(.16,.06,.02),smoothstep(.12,.06,st)*.75);
    vec3 c=p-C;float R=length(c-N*dot(c,N));col=mix(vec3(.03,.38,.52),col,smoothstep(1.56,1.62,R)); // the wet floor of the case
  }else if(m.y<3.5){ // ivory
    vec3 base=mix(vec3(.74,.66,.63),vec3(.93,.87,.82),fbm(p*2.));
    float w=max((dot(n,L)+.35)/1.35,0.)*mix(.5,1.,sh);
    col=mix(vec3(.36,.24,.38),vec3(1.05,1.0,.97),smoothstep(.05,.9,w))*base*mix(.5,1.,oc);
    col*=1.-.22*smoothstep(.03,.0,abs(at+3.30+.01*noise(p*9.)));
    col+=vec3(1.)*pow(max(dot(n,h),0.),30.)*.22*sh;
    float id;float st=studs(p,id);col=mix(col,vec3(.62,.30,.08),smoothstep(.10,.03,st)*.85);col+=vec3(1.,.45,.08)*exp(-max(st,0.)*7.)*.45;
  }else if(m.y<4.5){ // brass
    vec3 e=envm(normalize(r+.05*(vec3(noise(p*3.),noise(p*3.+9.),0.)-.5)));
    vec3 base=vec3(1.,.86,.60);
    col=e*base*1.12*mix(.42,1.,oc)*mix(.60,1.,sh)+base*vec3(.24,.17,.10)*df*sh;
    col+=vec3(1.,.95,.8)*pow(max(dot(n,h),0.),70.)*.95*sh;
    col+=vec3(.85,.6,.75)*fr*.25;
    vec3 c=p-C;float R=length(c-N*dot(c,N));if(R<1.75)col+=vec3(.05,.65,.75)*smoothstep(1.75,1.5,R)*.35;
  }else if(m.y<5.5){ // amber
    float c=max(dot(n,v),0.);
    col=mix(vec3(.86,.28,.02),vec3(1.,.62,.08),smoothstep(.15,.7,c));
    col=mix(col,vec3(1.,.95,.55),smoothstep(.55,1.,c));
    col+=vec3(1.,.95,.8)*pow(max(dot(n,h),0.),40.)*.8;
  }else{ // the lens of water
    vec3 c=p-C;vec2 q=vec2(dot(c,normalize(cross(N,vec3(0.,0.,1.)))),0.);q.x=dot(c,vec3(.91,-.42,0.));q.y=dot(c-N*dot(c,N),normalize(cross(N,vec3(.91,-.42,0.))));
    if(q.y*0.!=0.)q.y=0.;
    float R=length(c-N*dot(c,N))/1.55;
    vec2 w=q;float a=1.6*exp(-dot(q,q)*.5);w=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
    float f1=fbm(vec3(w*1.6,2.));float ca=pow(1.-abs(2.*fract(f1*2.2)-1.),5.);
    col=mix(vec3(.16,.74,.86),vec3(.02,.34,.55),smoothstep(.3,1.,R));
    col=mix(col,vec3(.25,.93,.95),smoothstep(.35,.75,f1+.25*q.x)*.7*(1.-R*.6));
    col+=vec3(.55,1.,1.)*ca*.70*(1.-smoothstep(.7,1.,R));
    col+=vec3(.2,.95,1.)*smoothstep(.82,.98,R)*smoothstep(-.4,.9,-c.y)*.8;
    col*=1.-.42*smoothstep(.55,1.,R)*smoothstep(-.1,.9,c.y);
    vec2 g=(p.xy-(C.xy+vec2(-.62,.12)));float ga=-.42;g=mat2(cos(ga),-sin(ga),sin(ga),cos(ga))*g;
    col+=vec3(.95,1.,1.)*smoothstep(1.,.1,length(g/vec2(.62,.24)))*.95;
    g=(p.xy-(C.xy+vec2(.35,-.62)));g=mat2(cos(.45),sin(.45),-sin(.45),cos(.45))*g;
    col+=vec3(.6,1.,1.)*smoothstep(1.,.2,length(g/vec2(.7,.09)))*.55;
    col+=vec3(1.)*pow(max(dot(n,normalize(L+v*.6)),0.),90.)*.5;
    col=col*1.22+vec3(.02,.06,.07);
  }
  if(m.y<1.5&&at>1.){ // skin folds where the fingers bend
    vec2 k=p.xy;float f=0.;
    vec4 F[4]=vec4[4](vec4(7.95,-4.0,.62,-.25),vec4(8.15,-4.05,.5,-.2),vec4(8.95,-4.75,.55,-.35),vec4(6.1,-3.35,.55,-.1));
    for(int i=0;i<4;i++){vec2 q=k-F[i].xy;float c=cos(F[i].w),s=sin(F[i].w);q=vec2(c*q.x-s*q.y,s*q.x+c*q.y);
      f=max(f,smoothstep(.13,.0,abs(q.x-.35*q.y*q.y))*smoothstep(F[i].z,.1,abs(q.y)));}
    col*=1.-.13*f;}
  col=clamp(col,0.,4.);col=col/(1.+.18*col)*1.13;
  col=mix(vec3(dot(col,vec3(.3,.6,.1))),col,1.04);
  sum+=vec4(clamp(col,0.,1.),1.);}
  o=sum/(uSS*uSS); // the colors are already as they should look; alpha is laid in
}
