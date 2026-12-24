// Noise for the recipes.
export const NOISE = `
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){return n3(p)*.53+n3(p*2.03+7.1)*.27+n3(p*4.1+3.7)*.13+n3(p*8.3+1.3)*.07;}
// Lines where cells meet: light on the bottom of a pool, cracks in a glaze. t moves it.
float net(vec2 u,float t){vec2 i=floor(u),f=fract(u);float a=9.,b=9.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y),o=vec2(h31(vec3(i+g,1.)),h31(vec3(i+g,2.)));o=.5+.42*sin(t+6.2831*o);float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}
  return 1.-smoothstep(.0,.11,b-a);}
`
