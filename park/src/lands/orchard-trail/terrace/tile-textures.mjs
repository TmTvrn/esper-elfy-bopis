// Loads and caches the Drifting Terrace cladding textures.
import * as T from 'three'
import {requestRedraw} from '../../../core/redraw.mjs'

let m15Loader
const m15TexCache = new Map()

export function loadM15Tex(url, srgb, wrapS = T.RepeatWrapping, wrapT = T.RepeatWrapping) {
  const key = `${url}|${+srgb}|${wrapS}|${wrapT}`
  if (m15TexCache.has(key)) return m15TexCache.get(key)
  if (!m15Loader) m15Loader = new T.TextureLoader()
  const t = m15Loader.load(url, requestRedraw)
  t.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace
  t.wrapS = wrapS
  t.wrapT = wrapT
  t.anisotropy = 4
  m15TexCache.set(key, t)
  return t
}
