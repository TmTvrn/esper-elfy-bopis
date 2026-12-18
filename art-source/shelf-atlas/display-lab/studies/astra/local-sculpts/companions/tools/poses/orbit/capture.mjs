// In-memory capture of the shelf pose, GPU-independent game frame and
// authored paint functions. All repository files are inputs only.
import {registerHooks} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
export const main=path.resolve(process.env.BOPIS_REPO ?? process.cwd());
export const lab=path.join(main,'art-source/shelf-atlas/display-lab');
export const sparkyRepo=path.resolve(main,'../esper-elfy-save-sparky');
export const bosses=path.join(sparkyRepo,'tools/art/bosses_3d');
export const ids=["lady_gloss_3d","lady_gloss_glass_3d","proprietress_3d","four_phases_3d","unborn_sun_3d","madame_perigee_3d","spore_abbot_3d","molting_saint_3d","vesper_maw_3d","madame_vesper_3d","little_tubbs_3d","plague_cherubs_3d","pallbearers_3d"];
export const idsToRepair=[0,1,2,4,5,6,8,10,11,12].map(i=>ids[i]);
const paths=new Map([
 [path.join(lab,'tools/sparky.mjs'),[
  ["LIVE.frame(pose)","globalThis._orbit.frame=LIVE.frame(pose)"],
  ["cast(mesh,out,detail,name==='scoreblaze'?i:null)",
   "{const a=out.position.length/9;cast(mesh,out,detail,name==='scoreblaze'?i:null);globalThis._orbit.ranges[i]=[a,out.position.length/9]}"],
  ["const bandCast=","Object.assign(globalThis._orbit,{pose,kit:kit.pieces.filter(p=>!p.wire),bands:bands.pieces.slice(),cast,artwork,linear,legacyCast}); const bandCast="],
  // Keep archived geometry and split the selected surface's paint only.
  ["const collapse=spokes(part,size)","const collapse=spokes(part,part.orbit?0:size)"],
  ["const ink=panel!=null ? [0,0] : size&&(normal[2]>.3||part.cowl) ? artwork(p,q,r,rest[a],rest[b],rest[c],size,sample,emit) : sample(at)",
   "const ink=part.orbit ? part.orbit({p,q,r,A:rest[a],B:rest[b],C:rest[c],at,normal,sample,emit,artwork}) : panel!=null ? [0,0] : size&&(normal[2]>.3||part.cowl) ? artwork(p,q,r,rest[a],rest[b],rest[c],size,sample,emit) : sample(at)"],
 ]],
 [path.join(lab,'tools/legacy-casts.mjs'),[
  ["for(const entry of bands.pieces)band(entry,emit)",
   "for(const entry of bands.pieces){const s=out.position.length/9;band(entry,emit);globalThis._orbit?.spans.push([s,out.position.length/9])}"],
 ]],
]);
const hook=registerHooks({load(url,ctx,next){
 const mod=next(url,ctx),file=url.startsWith('file:')&&fileURLToPath(url);
 if(!paths.has(file))return mod;
 let source=Buffer.from(mod.source).toString();
 for(const [a,b] of paths.get(file)){
  if(!source.includes(a))throw Error('Adapter changed near '+a);
  source=source.replace(a,()=>b);
 }
 return {...mod,source};
}});
const {sparky}=await import(pathToFileURL(path.join(lab,'tools/sparky.mjs')));
export async function capture(id){
 const t={id,ranges:[],spans:[]};
 globalThis._orbit=t;
 try { t.original=await sparky(id) } finally { delete globalThis._orbit }
 if(id===ids[1]){
  const art=await import(pathToFileURL(path.join(bosses,'lady_gloss_3d_draw.mjs')));
  const m=await import(pathToFileURL(path.join(bosses,'lady_gloss_3d_poses.mjs')));
  const {GLASS}=await import(pathToFileURL(path.join(sparkyRepo,'web/src/content/packs/gloss/palette.js')));
  const pose=m.glassPoses().w_idle.frames[0];
  t.mirror={art,pose,GLASS,frame:m.glossPoseFrame(pose)};
 }
 return t;
}
export const endCapture=()=>hook.deregister();
