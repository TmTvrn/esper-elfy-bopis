// Builds the gray box without drawing it and reports problems: fixtures that overlap each other,
// and how many boxes the layout makes. Run with: npm run check
import { layout } from '../data/layout/index.js';
import { buildWorld } from '../src/world/build-world.js';

const model = buildWorld(layout);
const s = model.stats;
console.log(`${s.departments} departments, ${s.fixtures} fixture boxes, ${s.products} product boxes, ${s.solids} solids, ${s.locations} stock locations`);

// Walls are allowed to touch each other; everything else should stand clear.
const shell = new Set(['Building', 'Outside']);
const solids = model.solids.filter((solid) => solid.maxY > 0.05);
let problems = 0;
for (let i = 0; i < solids.length; i++) {
  for (let j = i + 1; j < solids.length; j++) {
    const a = solids[i];
    const b = solids[j];
    if (shell.has(a.area) && shell.has(b.area)) continue;
    const dx = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
    const dy = Math.min(a.maxY, b.maxY) - Math.max(a.minY, b.minY);
    const dz = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);
    if (dx > 0.02 && dy > 0.02 && dz > 0.02) {
      problems++;
      const at = `x ${Math.max(a.minX, b.minX).toFixed(1)}, z ${Math.max(a.minZ, b.minZ).toFixed(1)}`;
      console.log(`Overlap: ${a.area} and ${b.area} at ${at} (${dx.toFixed(2)} x ${dz.toFixed(2)} m)`);
    }
  }
}
console.log(problems ? `${problems} overlaps found.` : 'No overlapping fixtures.');
process.exit(problems ? 1 : 0);
