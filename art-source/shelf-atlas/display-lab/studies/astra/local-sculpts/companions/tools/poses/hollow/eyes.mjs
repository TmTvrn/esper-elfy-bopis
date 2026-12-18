// Both idle eyes are rendered by the original game's live effect calls.
// Collect opaque pixel centers and sample them on each existing front face.
import assert from "node:assert/strict";
import path from "node:path";
import {sparkyRepo} from "./capture.mjs";
import {pathToFileURL} from "node:url";
const mod=(s)=>import(pathToFileURL(path.join(sparkyRepo,s)).href);
const pack=name=>mod("web/src/content/packs/"+name);
const {fx:bastion}=await pack("bastion/look_3d.js");
const {fx:brood}=await pack("brood/look.js");
const {FACE_G,FEET,wallX,wallY,WALL}=await pack('bastion/layout.js');
const {WALL_ORIGIN}=await mod("tools/art/bosses_3d/bastion_jaw_3d_poses.mjs");
const {ORIGIN}=await mod("tools/art/bosses_3d/brood_heart_3d_draw.mjs");
const {CP,SP}=await mod("tools/art/legacy/bastion_jaw_3d_scene.mjs");

export function liveEyes(t){
 const gate=t.id==='bastion_wall_3d';
 const fx=gate?bastion:brood;
 const pixels=new Map();
 const {w,h}=t.frame,rgba=Buffer.from(t.frame.rgba);
 const state={x:gate?wallX(WALL.mouth.x):0,y:gate?wallY(WALL.mouth.y):0,phase:1,flash:0,hints:{}};
 const put=(x,y,c,opacity)=>{
  assert.equal(opacity,1);
  const [u,v]=gate?[Math.round(x-FACE_G),Math.round(y-FEET)]:[Math.round(x),Math.round(y)];
  const rgb=c.slice(1).match(/../g).map(v=>parseInt(v,16));
  const [i,j]=gate?[WALL_ORIGIN[0]-1-u,WALL_ORIGIN[1]-6+v]:[ORIGIN[0]+u,ORIGIN[1]+v];
  assert(i>=0&&i<w&&j>=0&&j<h);
  rgba.set([...rgb,255],(j*w+i)*4);
  pixels.set(u*1000+v,rgb);
 };
 fx({put,glow(){}},state,0,"front");
 assert(pixels.size>45&&pixels.size<120);
 t.eyes={frame:{w,h,rgba},state,pixels:pixels.size};
 return i=>{
  const {pos}=t.bands[i];
  const center=[0,1,2].map(k=>(Math.min(...pos.map(q=>q[k]))+Math.max(...pos.map(q=>q[k])))/2);
  return {
   filter:Q=>Q.some(q=>q[2]>=center[2]),
   select:(rgb,base,q)=>{
    if(q[2]<center[2])return base;
    const u=Math.floor(q[0]),v=Math.floor(SP*q[2]-CP*q[1]);
    return pixels.get(1000*u+v)??base;
   }
  };
 };
}
