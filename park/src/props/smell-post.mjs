// A smell you can only be told about: a nose-high post by the spring with a little flap, in the Tide Court's letters.
import {define} from '../core/prop-kit.mjs'
import {board} from '../style/signage.mjs'
import {voice} from '../style/land-letters.mjs'

export const POST=[3.2,13.2]
define('smell_post',b=>{
 b.cyl(.13,.05,0,.025,0,{c:'#2c2348',n:10});b.cyl(.035,1.0,0,.52,0,{c:'#f0bd55',n:6})
 b.box(.66,.36,.05,0,1.17,0,{c:'#1f6a6f',bevel:.015})
 // the flap, lifted, and the cup the smell is supposed to come from
 b.box(.3,.025,.16,0,1.45,-.09,{c:'#f7e3b8',rx:-.6});b.box(.3,.02,.02,0,1.37,-.03,{c:'#2c2348'})
 b.cyl(.075,.07,0,1.375,0,{c:'#8fd0e4',n:8});b.ball(.028,0,1.5,-.165,{c:'#f0bd55',detail:0})
})

export function buildSmellPosts(){
 board({key:'smell|spring',level:'0',x:POST[0],y:0,z:POST[1],ang:0,p:{x:0,y:1.17,w:.62,h:.32,z:-.03},bg:'#fff0cf',px:480,draw:(g,W,H,letters)=>{
   const v=voice('tide','Smells like rain on warm stone'),say=t=>v?v.say(t):t
   for(const [t,y,k] of [['Smells like:',.2,.2],['rain on',.52,.27],['warm stone',.81,.27]])letters(g,say(t),W/2,H*y,H*k,W*.92,'#123a55','#fff0cf','#fff0cf','center',v)}})
}
