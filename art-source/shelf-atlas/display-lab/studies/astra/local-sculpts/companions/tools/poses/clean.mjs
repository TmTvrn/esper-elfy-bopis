import { strict as assert } from 'node:assert';
import { positions, compact, indexBuffer } from '../glb.mjs';

// Smallest cyclic rotation only. Swapping two corners changes the key.
// Three 16-bit source indices fit exactly in a 53-bit JavaScript integer.
export function oriented(i,j,k) {
  if(i<j&&i<k) return (i*65536+j)*65536+k;
  if(j<k) return (j*65536+k)*65536+i;
  return (k*65536+i)*65536+j;
}
function unionFind(n) {
  const p=Int32Array.from({length:n},(_,i)=>i);
  const size=new Uint32Array(n).fill(1);
  function find(i) { while(i!==p[i]) {p[i]=p[p[i]];i=p[i];} return i; }
  function link(a,b) {
    a=find(a);b=find(b);
    if(a===b)return;
    if(size[b]>size[a])[a,b]=[b,a];
    p[b]=a;size[a]+=size[b];
  }
  return {find,link};
}
function cross(a,b,c) {
  const x=b[0]-a[0], y=b[1]-a[1], z=b[2]-a[2];
  const u=c[0]-a[0], v=c[1]-a[1], w=c[2]-a[2];
  return [y*w-z*v,z*u-x*w,x*v-y*u];
}
// An IEEE-754 binary32 is an integer multiple of 2^-149.
// Use that exact integer for any ambiguous zero and affected normal fan.
const float=new Float32Array(1), bits=new Uint32Array(float.buffer);
function dyadic(x) {
  float[0]=x;
  const b=bits[0], exponent=(b>>>23)&255;
  const integer=BigInt((b&0x7fffff)|(exponent?0x800000:0));
  return (b>>>31?-integer:integer)<<BigInt(Math.max(0,exponent-1));
}
export function exactCoordinates(points,quantized) {
  const cache=[];
  return i=>cache[i]??=points[i].map(quantized?BigInt:dyadic);
}
function isZero(v) {return !v[0]&&!v[1]&&!v[2];}
const zero=()=>[0n,0n,0n];
function sameDirection(a,b) {
  if(isZero(a)||isZero(b))return isZero(a)&&isZero(b);
  return isZero(cross(zero(),a,b)) && a[0]*b[0]+a[1]*b[1]+a[2]*b[2]>0n;
}
function protectFans(indices,n,remove,exact) {
  // No authored normals are present. Preserve the original area-weighted
  // smooth direction as well, even for a viewer that generates its own.
  const groups=unionFind(n), candidates=new Map();
  for(let j=0;j<indices.length;j+=3)if(remove[j/3]===2) {
    groups.link(indices[j],indices[j+1]);groups.link(indices[j],indices[j+2]);
    for(let k=j;k<j+3;k++)candidates.set(indices[k],[zero(),zero()]);
  }
  if(!candidates.size)return 0;
  const ix=indices;
  for(let j=0;j<ix.length;j+=3) {
    if(!candidates.has(ix[j])&&!candidates.has(ix[j+1])&&!candidates.has(ix[j+2]))continue;
    const v=cross(exact(ix[j]),exact(ix[j+1]),exact(ix[j+2]));
    for(let k=j;k<j+3;k++) {
      const fan=candidates.get(ix[k]);
      if(fan)for(let a=0;a<3;a++) {
        fan[0][a]+=v[a];
        if(remove[j/3]!==2)fan[1][a]+=v[a];
      }
    }
  }
  const unsafe=new Set();
  for(const [i,[a,b]] of candidates)if(!sameDirection(a,b))unsafe.add(groups.find(i));
  let protectedFaces=0;
  for(let j=0;j<ix.length;j+=3)if(remove[j/3]===2 && unsafe.has(groups.find(ix[j]))) {
    remove[j/3]=0;protectedFaces++;
  }
  return protectedFaces;
}
function keepExtremes(points,ix,mask,attr) {
  const extremeMask=([x,y,z])=>(x===attr.min[0]?1:0)|(x===attr.max[0]?2:0)|
    (y===attr.min[1]?4:0)|(y===attr.max[1]?8:0)|(z===attr.min[2]?16:0)|(z===attr.max[2]?32:0);
  const row=j=>extremeMask(points[ix[j]])|extremeMask(points[ix[j+1]])|extremeMask(points[ix[j+2]]);
  let missing=63;
  for(let j=0;j<ix.length&&missing;j+=3)if(!mask[j/3])missing &= ~row(j);
  let retained=0;
  for(let j=0;j<ix.length&&missing;j+=3)if(mask[j/3]===1 && (row(j)&missing)) {
    mask[j/3]=0;missing &= ~row(j);retained++;
  }
  assert.equal(missing,0,'Source has unreferenced extremes');
  return retained;
}
export function cleanPart(part) {
  const {indices:ix,quantized,tint,pos}=part, points=positions(part), n=points.length;
  const exact=exactCoordinates(points,quantized);
  const byPosition=new Map(), records=new Set(), ids=[];
  for(let i=0;i<n;i++) {
    const key=points[i].join(',');
    if(!byPosition.has(key))byPosition.set(key,byPosition.size);
    ids.push(byPosition.get(key));
    records.add(key+'|'+tint.data.toString('hex',i*tint.stride,(i+1)*tint.stride));
  }
  // The original baker deduplicates xyz+rgba in each primitive. Never merge
  // independent fans on the assumption that matching colour means smoothing.
  const counts={collapsedFound:0,duplicatesFound:0,reversePairs:0,
    paintOverlaps:0,protectedPaint:0,protectedBlend:0,protectedFans:0,protectedBounds:0,
    unusedBefore:n-new Set(ix).size,matchingRecords:n-records.size,
    splitRecords:records.size-byPosition.size};
  const mask=new Uint8Array(ix.length/3), seen=new Map(), surfaces=new Map(), conflicts=new Set();
  for(let j=0;j<ix.length;j+=3) {
    const i=ix[j], b=ix[j+1], c=ix[j+2];
    if(isZero(cross(points[i],points[b],points[c])) &&
       (quantized||isZero(cross(exact(i),exact(b),exact(c))))) {
      counts.collapsedFound++;mask[j/3]=1;continue;
    }
    const key=oriented(i,b,c), geo=oriented(ids[i],ids[b],ids[c]);
    if(!surfaces.has(geo))surfaces.set(geo,key);
    else if(surfaces.get(geo)!==key)conflicts.add(geo);
    if(seen.has(key)) {
      // Keep the last occurrence, matching opaque depth testing with LEQUAL.
      counts.duplicatesFound++;
      if(part.glass)counts.protectedBlend++;
      else mask[seen.get(key)]=2;
    } else if(seen.has(oriented(i,c,b)))counts.reversePairs++;
    seen.set(key,j/3);
  }
  counts.paintOverlaps=conflicts.size;
  if(conflicts.size)for(let j=0;j<ix.length;j+=3) {
    if(mask[j/3]===2 && conflicts.has(oriented(ids[ix[j]],ids[ix[j+1]],ids[ix[j+2]]))) {
      mask[j/3]=0;counts.protectedPaint++;
    }
  }
  counts.protectedFans=protectFans(ix,n,mask,exact);
  counts.protectedBounds=keepExtremes(points,ix,mask,pos.a);
  const used=new Uint8Array(n);
  const kept=[],remap=new Uint32Array(n),out=[];
  let collapsed=0,duplicates=0;
  for(let j=0;j<ix.length;j+=3) {
    if(mask[j/3]===1)collapsed++;
    else if(mask[j/3]===2)duplicates++;
    else for(let k=j;k<j+3;k++)used[ix[k]]=1;
  }
  for(let i=0;i<n;i++)if(used[i]){ remap[i]=kept.length; kept.push(i); }
  for(let j=0;j<ix.length;j+=3)if(!mask[j/3])out.push(remap[ix[j]],remap[ix[j+1]],remap[ix[j+2]]);
  assert(out.length && kept.length);
  // Index 255 is reserved for primitive restart. At most 255 records (0..254).
  // Only shrink if it saves at least one full aligned word in this buffer.
  const small=kept.length<=255 && ((out.length+3)&~3)<((2*out.length+3)&~3);
  const cleaned={...part,pos:compact(pos,kept),tint:compact(tint,kept),
    ix:indexBuffer(part.ix,out,small),indices:out};
  const stats={...counts,collapsed,duplicates,originalVertices:n,vertices:kept.length,
    originalTriangles:ix.length/3,triangles:out.length/3,byteIndices:+small};
  return {part,cleaned,kept,mask,stats};
}
