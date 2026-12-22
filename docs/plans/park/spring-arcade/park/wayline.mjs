// The brass line carries on upstairs: up the spring ramp here, and round the two rings as plan routes (plan_loop,
// plan_attic). Discs at the forks are signs of kind 'disc' (signage.mjs).
import * as T from 'three'
import {ctx} from '../model.mjs'
import {builder,sin,cos} from './kit.mjs'
import {angleOf,slope} from './hub.mjs'

export function wayline(){
 const b=builder(),R=12.5,CZ=28
 const at=(s,dr,dy)=>{const a=angleOf(s),r=R+dr;return [r*cos(a),slope(s)+dy,CZ+r*sin(a)]}
 const band=(s0,s1,r0,r1,dy,c)=>{const A=at(s0,r0,dy),B=at(s0,r1,dy),C=at(s1,r1,dy),D=at(s1,r0,dy);b.tri(A,B,C,{c});b.tri(A,C,D,{c});b.tri(A,C,B,{c});b.tri(A,D,C,{c})}
 for(let s=0;s<184;s+=.6){band(s,s+.6,-.085,.085,.022,'#171024');band(s,s+.6,-.06,.06,.028,'#e0a34a')}
 for(let s=2;s<184;s+=4){const tip=at(s+.2,0,.034),l=at(s-.05,-.15,.034),m=at(s+.03,0,.034),r=at(s-.05,.15,.034),c='#ffd98a';for(const [p,q] of [[l,m],[m,r]]){b.tri(tip,p,q,{c});b.tri(tip,q,p,{c})}}
 const o=new T.Mesh(b.done(false).solid,new T.MeshStandardMaterial({vertexColors:true,roughness:.4,metalness:.3}))
 o.name='brass line on the ramp';ctx.group('spring').add(o)
}
