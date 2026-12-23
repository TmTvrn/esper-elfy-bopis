// Several gondolas side by side with aisles between them, and a hanging sign over one end.

import { unionRect } from '../../core/rect.js';
import { gondola } from './gondola.js';
import { hangingSign } from './hanging-sign.js';

export function gondolaRow(ctx, o) {
  const { cfg } = ctx;
  const { count = 1, pitch = cfg.depth + cfg.aisle, axis = 'z' } = o;
  let bounds = null;
  for (let i = 0; i < count; i++) {
    const at = axis === 'x' ? { z: o.z + i * pitch } : { x: o.x + i * pitch };
    const profileName = o.profiles?.[i];
    let profile = o.profile;
    if (profileName != null) {
      profile = ctx.profiles?.[profileName];
      if (!profile) throw new Error(`Unknown stock profile "${profileName}"`);
    }
    bounds = unionRect(bounds, gondola(ctx, { ...o, ...at, profile }));
  }
  if (o.sign !== false && axis === 'z') {
    const width = (count - 1) * pitch + cfg.depth;
    const length = (o.bays ?? cfg.bays) * cfg.bay;
    const back = o.sign === 'back';
    const z = back ? o.z + length + cfg.endcap_depth - 0.1 : o.z - cfg.endcap_depth + 0.1;
    hangingSign(ctx, { at: [o.x + width / 2, z], width: Math.max(width, 1.2), facing: back ? '+z' : '-z', y: [3.1, 3.8] });
  }
  return bounds;
}
