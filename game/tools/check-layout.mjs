// Builds the gray box without drawing it and reports problems: fixtures that overlap each other,
// and how many boxes the layout makes. Run with: npm run check
import { readFileSync } from 'node:fs';
import { buildStore } from '../src/world/store.js';

const layout = JSON.parse(readFileSync(new URL('../data/graybox_layout.json', import.meta.url), 'utf8'));
const store = buildStore(layout);
const { departments, fixtures, products, solids } = store.stats;
console.log(`${departments} departments, ${fixtures} fixture boxes, ${products} product boxes, ${solids} solids`);

// Walls are allowed to touch each other; everything else should stand clear.
const ignore = new Set(['Building', 'Outside']);
const solidsToCheck = store.colliders.filter((c) => c.max.y > 0.05);
let problems = 0;
for (let i = 0; i < solidsToCheck.length; i++) {
  for (let j = i + 1; j < solidsToCheck.length; j++) {
    const a = solidsToCheck[i];
    const b = solidsToCheck[j];
    if (ignore.has(a.label) && ignore.has(b.label)) continue;
    const dx = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x);
    const dy = Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y);
    const dz = Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z);
    if (dx > 0.02 && dy > 0.02 && dz > 0.02) {
      problems++;
      const at = `x ${Math.max(a.min.x, b.min.x).toFixed(1)}, z ${Math.max(a.min.z, b.min.z).toFixed(1)}`;
      console.log(`Overlap: ${a.label} and ${b.label} at ${at} (${dx.toFixed(2)} x ${dz.toFixed(2)} m)`);
    }
  }
}
console.log(problems ? `${problems} overlaps found.` : 'No overlapping fixtures.');
process.exit(problems ? 1 : 0);
