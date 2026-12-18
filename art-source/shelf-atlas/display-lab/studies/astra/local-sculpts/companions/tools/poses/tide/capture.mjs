// The two checkouts are read-only. Hooks instrument the in-memory export run.
// Only a posed source frame and geometry callbacks are retained for each figure.
import { registerHooks } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import fs from "node:fs";
import path from "node:path";

export const main=path.resolve(process.env.BOPIS_REPO ?? process.cwd());
export const lab=path.join(main,"art-source/shelf-atlas/display-lab");
export const sparkyRepo=path.resolve(main,"../esper-elfy-save-sparky");
export const bosses=path.join(sparkyRepo,"tools/art/bosses_3d");
export const ids=["tide_contessa_3d","attendant_3d","mother_drain_3d","drain_wyrm_3d","bishop_bubblegulp_3d","abbot_barnacle_3d","sommelier_3d","ozeki_kappa_3d","anchor_annie_3d","anchor_annie_ball_3d","widow_cake_3d","weeping_palm_3d"];
export const idsToRepair=ids.slice();
const patch=new Map([
 [path.join(lab,"tools/sparky.mjs"),[
  ["LIVE.frame(pose)","globalThis._tideRecord.frame=LIVE.frame(pose)"],
  ["cast(mesh,out,detail,name==='scoreblaze'?i:null)",
   "{const s=out.position.length/9;cast(mesh,out,detail,name==='scoreblaze'?i:null);globalThis._tideRecord.ranges[i]=[s,out.position.length/9]}"],
  ["if(dome)glassDome(bySource.get(glass).pieces[0],out)",
   "const startGlass=out.position.length/9; if(dome)glassDome(bySource.get(glass).pieces[0],out); Object.assign(globalThis._tideRecord,{startGlass,pose,kit:kit.pieces.filter(x=>!x.wire),bands:bandCast.pieces.slice(),wires,glass:bySource.get(glass).pieces[0],cast,legacyCast,facePrint,glassDome,linear})"],
  // Insert a local resampler inside the real source shader. Size stays
  // zero, so the archive's spoke reduction, lighting and winding all hold.
  ["const ink=panel!=null", "if(part.tide){part.tide([p,q,r],[rest[a],rest[b],rest[c]],sample,emit);continue} const ink=panel!=null"],
 ]],
 [path.join(lab,"tools/legacy-casts.mjs"),[
  ["const ink=o.paintFace?","function rgbAt(q){const ink=o.paintFace?"],
  ["emit(p,o.ramps[ink[0]][tone],both)", "return o.ramps[ink[0]][tone]} if(m.tide){m.tide(p,ids.map(i=>rest[i]),rgbAt,(a,b,c,rgb)=>emit([a,b,c],rgb,both));return}const rgb=rgbAt(q);if(rgb)emit(p,rgb,both)"],
  ["for(const entry of bands.pieces)band(entry,emit)",
   "for(const entry of bands.pieces){const s=out.position.length/9;band(entry,emit);globalThis._tideRecord?.spans.push([s,out.position.length/9])}"],
 ]],
]);
const edits=new Set();
const hook=registerHooks({load(url,ctx,next){
 const m=next(url,ctx), file=url.startsWith("file:")&&fileURLToPath(url);
 if(!patch.has(file))return m;
 let src=Buffer.from(m.source).toString();
 for(const [before,after] of patch.get(file)){
  if(!src.includes(before))throw Error("Adapter changed in "+file+" near "+before);
  src=src.replace(before,()=>after);
 }
 edits.add(file);
 return {...m,source:src};
}});
const {sparky}=await import(pathToFileURL(path.join(lab,"tools/sparky.mjs")));
export async function capture(id) {
 const t={id,ranges:[],spans:[]}; globalThis._tideRecord=t;
 try { t.original=await sparky(id) } finally { delete globalThis._tideRecord }

 if(!t.frame?.rgba || t.original.position.length%9)throw Error("Bad frame "+id);
 return t;
}
export function endCapture(){hook.deregister();for(const file of patch.keys())if(!edits.has(file))throw Error("Missing source "+file)}
