// In-memory capture of the shelf pose, GPU-independent game frame and
// authored paint functions. All repository files are inputs only.
import {registerHooks} from 'node:module';
import {fileURLToPath,pathToFileURL} from 'node:url';
import path from 'node:path';
export const main=path.resolve(process.env.BOPIS_REPO ?? process.cwd());
export const lab=path.join(main,'art-source/shelf-atlas/display-lab');
export const sparkyRepo=path.resolve(main,'../esper-elfy-save-sparky');
export const bosses=path.join(sparkyRepo,'tools/art/bosses_3d');
export const ids=["sever_3d","cutter_kites_3d","cutter_kites_twin_3d","gale_warden_3d","harvester_3d","stitched_seraph_3d","thornwire_3d"];
export const idsToRepair=[0,1,2,3,4,5,6].map(i=>ids[i]);
const paths=new Map([
 [path.join(lab,'tools/sparky.mjs'),[
  ["LIVE.frame(pose)","globalThis._gale.frame=LIVE.frame(pose)"],
  ["cast(mesh,out,detail,name==='scoreblaze'?i:null)",
   "{const a=out.position.length/9;cast(mesh,out,detail,name==='scoreblaze'?i:null);globalThis._gale.ranges[i]=[a,out.position.length/9]}"],
  ["const bandCast=","Object.assign(globalThis._gale,{pose,wires:kit.pieces.filter(p=>p.wire),ornaments,kit:kit.pieces.filter(p=>!p.wire),bands:bands.pieces.slice(),cast,artwork,linear,legacyCast}); const bandCast="],
  // Keep archived geometry and split the selected surface's paint only.
  ["const collapse=spokes(part,size)","const collapse=spokes(part,part.gale?0:size)"],
  ["const ink=panel!=null ? [0,0] : size&&(normal[2]>.3||part.cowl) ? artwork(p,q,r,rest[a],rest[b],rest[c],size,sample,emit) : sample(at)",
   "const ink=part.gale ? part.gale({p,q,r,A:rest[a],B:rest[b],C:rest[c],at,normal,sample,emit,artwork}) : panel!=null ? [0,0] : size&&(normal[2]>.3||part.cowl) ? artwork(p,q,r,rest[a],rest[b],rest[c],size,sample,emit) : sample(at)"],
 ]],
 [path.join(lab,'tools/legacy-casts.mjs'),[
  ["for(const entry of bands.pieces)band(entry,emit)",
   "for(const entry of bands.pieces){const s=out.position.length/9;band(entry,emit);globalThis._gale?.spans.push([s,out.position.length/9])}"],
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
 globalThis._gale=t;
 try { t.original=await sparky(id) } finally { delete globalThis._gale }
 return t;
}
export const endCapture=()=>hook.deregister();
