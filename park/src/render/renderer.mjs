// The one WebGL renderer of the page. Its buffer is kept, because captures and the shift read the canvas after a frame.
import * as T from 'three'
export const makeRenderer = canvas => new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true})
