// The two checkouts are read-only. Hooks instrument the in-memory export run.
// Only a posed source frame and geometry callbacks are retained for each figure.
import { registerHooks } from "node:module";
import { pathToFileURL, fileURLToPath } from "node:url";
import path from "node:path";

export const main=path.resolve(process.env.BOPIS_REPO ?? process.cwd());
export const lab=path.join(main,"art-source/shelf-atlas/display-lab");
export const sparkyRepo=path.resolve(main,"../esper-elfy-save-sparky");
export const bosses=path.join(sparkyRepo,"tools/art/bosses_3d");
const patch=new Map([
 [path.join(lab,"tools/sparky.mjs"),[
  ["LIVE.frame(pose)","globalThis._glassRecord.frame=LIVE.frame(pose)"],
  ["cast(mesh,out,detail,name==='scoreblaze'?i:null)",
   "{const s=out.position.length/9;cast(mesh,out,detail,name==='scoreblaze'?i:null);globalThis._glassRecord.ranges[i]=[s,out.position.length/9]}"],
  ["if(dome)glassDome(bySource.get(glass).pieces[0],out)",
   "const startGlass=out.position.length/9; if(dome)glassDome(bySource.get(glass).pieces[0],out); Object.assign(globalThis._glassRecord,{startGlass,pose,kit:kit.pieces.filter(x=>!x.wire),bands:bands.pieces.slice(),glass:bySource.get(glass).pieces[0],cast,legacyCast,facePrint,glassDome,linear})"],
  // Print around the sides of selected pieces when sampling the new surfaces.
  ["normal[2]>.3||part.cowl","normal[2]>.3||part.cowl||part.allAngles"],
  // The stock merger ignores a tone shift when ramp and fixed shade match.
  // The Soak also uses that shift to draw the glossy edge of its skin.
  ["left?.[3]===right?.[3]","left?.[3]===right?.[3]&&(!globalThis._compareSkinShift||left?.[1]===right?.[1])"],
 ]],
 [path.join(lab,"tools/legacy-casts.mjs"),[
  ["for(const entry of bands.pieces)band(entry,emit)",
   "for(const entry of bands.pieces){const s=out.position.length/9;band(entry,emit);globalThis._glassRecord?.spans.push([s,out.position.length/9])}"],
 ]],
 [path.join(bosses,"snowglobe_oracle_3d_draw.mjs"),[
  ["const cam = undo([0, SP, CP]), down = undo([0, -1, 0]);",
   "const cam = undo([0, SP, CP]), down = undo([0, -1, 0]);if(globalThis._glassRecord)globalThis._glassRecord.oracle={cam,GR,GC,CP,SP,SNOW,WHITE,flakes:[]}"],
  ["S.dot2(s[0], s[1], s[2] > 0 ? SNOW[2] : SNOW[1],",
   "globalThis._glassRecord?.oracle.flakes.push({v,rgb:s[2]>0?SNOW[2]:SNOW[1],alpha:s[2]>0?.9:.55,face:false});S.dot2(s[0], s[1], s[2] > 0 ? SNOW[2] : SNOW[1],"],
  ["S.dot2(s[0], s[1], c, (0.55 + 0.45 * k)",
   "globalThis._glassRecord?.oracle.flakes.push({v,rgb:c,alpha:1,face:true});S.dot2(s[0], s[1], c, (0.55 + 0.45 * k)"],
 ]],
 [path.join(bosses,"the_soak_3d_draw.mjs"),[
  ["const mesh = blobMesh(p), m = mouthOf(p), H = height(p);",
   "const mesh = blobMesh(p), m = mouthOf(p), H = height(p);if(globalThis._glassRecord)globalThis._glassRecord.soak={p,m,glints:[],bubbles:[]}"],
  ["if (lid > -0.2) { const g = S.where(",
   "if (lid > -0.2) { globalThis._glassRecord?.soak.glints.push(unit(add(toModel(LIGHT,yawM),mul(L,.6))));const g = S.where("],
  ["S.dot2(w[0], w[1], C(SKIN, 5), 0.55);",
   "globalThis._glassRecord?.soak.bubbles.push({at,rgb:C(SKIN,5)});S.dot2(w[0], w[1], C(SKIN, 5), 0.55);"],
 ]],
]);
// Keep full precision for the original fingerprint. Only the optional shelf dome
// asks for coarser paint subdivisions.
patch.get(path.join(lab,"tools/sparky.mjs")).push(
 ["function glassDome({r,c,cut,water,tint,rim,dark,wetOver,dryOver},out)",
  "function glassDome({r,c,cut,water,tint,rim,dark,wetOver,dryOver,shelf=false},out)"],
 ["artwork(...tri,...tri,r*.042,sample,emit)","artwork(...tri,...tri,r*(shelf?.078:.042),sample,emit)"]);
const hook=registerHooks({load(url,ctx,next){
 const m=next(url,ctx), file=url.startsWith("file:")&&fileURLToPath(url);
 if(!patch.has(file))return m;
 let src=Buffer.from(m.source).toString();
 for(const [before,after] of patch.get(file)){
  if(!src.includes(before))throw Error("Adapter changed in "+file+" near "+before);
  src=src.replace(before,()=>after);
 }
 return {...m,source:src};
}});
const {sparky}=await import(pathToFileURL(path.join(lab,"tools/sparky.mjs")));
export async function capture(id) {
 const t={id,ranges:[],spans:[]}; globalThis._glassRecord=t;
 try { t.original=await sparky(id) } finally { delete globalThis._glassRecord }
 if(id==='snowglobe_oracle_3d'&&!t.oracle||id==='the_soak_3d'&&!t.soak)throw Error("Source frame hook missing "+id);
 if(!t.frame?.rgba || t.original.position.length%9)throw Error("Bad frame "+id);
 return t;
}
export function endCapture(){hook.deregister()}
