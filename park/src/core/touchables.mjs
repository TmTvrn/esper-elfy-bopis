// Things that are not kit props but can be touched: a portrait, a bell, a toy to try. Whoever builds one adds it here.
import {ctx} from './scene-context.mjs'

export const touchables = (ctx.touchables ??= [])
/** item: {name, verb, level, x, y, z (floor plan), r, h (reach of its box), mesh, act, aim?}. act() gives {title,text} for the card, or
 * nothing. aim: one of several close together, so the one looked at wins. */
export const addTouchable = item => {
  touchables.push(item)
}
