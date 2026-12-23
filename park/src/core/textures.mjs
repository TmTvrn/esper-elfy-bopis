// Pictures for the scene. The park is drawn again when one arrives.
import * as T from 'three'
import {requestRedraw} from './redraw.mjs'
const loader = new T.TextureLoader(),
  pictures = new Map()

/** A new texture that repeats, for materials. */
export function loadMap(url, colorSpace, wrapS = T.RepeatWrapping, wrapT = T.RepeatWrapping) {
  return Object.assign(loader.load(url, requestRedraw), {colorSpace, wrapS, wrapT, anisotropy: 4})
}

/** A printed picture in sRGB. Everybody who asks for the same url gets the same texture, so do not change its repeat or offset. */
export function colorTexture(url) {
  if (!pictures.has(url)) pictures.set(url, Object.assign(loader.load(url, requestRedraw), {colorSpace: T.SRGBColorSpace, anisotropy: 4}))
  return pictures.get(url)
}
