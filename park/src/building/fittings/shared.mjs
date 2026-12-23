// What the fit-out files share: inks, the paint mixer and the list of chairs.
import {tau} from '../../core/scene-context.mjs'

export {loadMap} from '../../core/textures.mjs'
export {mixHex as mix} from '../../core/colors.mjs'
export const ink='#231d40',ivory='#fff2cd'
export const jewel=['#ff8063','#39c6cb','#ad73db','#f9bd44','#d84178','#4da1d9','#95dba3']
export const R=(n,f)=>Array.from({length:n},(_,i)=>f(i,tau*i/n))
export const brass='#f8cc73',pane='#cdeff2'
export const tint=key=>jewel[[...key].reduce((a,b)=>a+b.charCodeAt(0),0)%7]
// Every chair a visitor may take, filled while the rooms are furnished.
export const seats=[]
