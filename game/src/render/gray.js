// Gray values are written the way they look on screen (0 black, 1 white). The renderer works in
// linear light, so they are converted on the way in.

import { Color, SRGBColorSpace } from 'three';

export function grayColor(value, target = new Color()) {
  return target.setRGB(value, value, value, SRGBColorSpace);
}

/** One gray value from screen space to linear light. */
export function grayToLinear(value) {
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}
