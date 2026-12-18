// Six tastings share one spice counter and one set of cubbies next to
// Moonmilk. The same maker supplies both the jam and the dry crystals.
import {STEP} from './levels.js'
export const counter={x:-12.883,y:STEP,z:0,yaw:0,front:1.385,reach:3.82}
export const jars=[
  ['bluebellion','Night Jam','BLUEBELLION',8,'Spread the jam','Wipe the silver knife','blue berry jam fruit toast'],
  ['bluebellion','Storm Sugar','BLUEBELLION',4,'Shake the crystals','Close the shaker','blue berry crystals sugar topping'],
  ['rootkind','Curl Dip','ROOTKIND',6,'Dip a pink chip','Lift a clean chip','root spread chip savory'],
  ['fireroot','Fire Ribbons','FIREROOT',7,'Try the hot pickle','Cool the flames','hot red pickle ribbons peppers'],
  ['citralore','Loop Peel','CITRALORE',9,'Undo the clasp','Wind the peel','citrus spiral marmalade peel'],
  ['sap-soil','Amber Steep','SAPSTONE',6,'Lift the mug','Set the mug down','hot maple tea amber syrup mug']
].map(([maker,name,short,price,label,again,info],i)=>{
  const u=(i-2.5)*.889,positions=[]
  for(const z of [.603,.902,1.201])for(const x of [-.192,.192])positions.push([u+x,.204,z])
  return {name:short[0]+short.slice(1).toLowerCase()+' '+name,id:'spoon-'+maker+(i===1?'-sugar':''),
    job:'retail/'+maker+'-kiosk',u,price,keywords:'preserves six spoons '+info,
    short,label,again,positions,capacity:positions.length}
})
export const samples=jars.map(({label,u,again})=>({label,again,u,w:.823,h:1.346,height:.844}))
export const bank={...counter,slots:jars.map(({id,u})=>({id,u,w:.844,h:.513,height:.683}))}
const stop={name:'Six Spoons • Preserves',x:counter.x,y:STEP,z:3.796,yaw:Math.atan2(.4445,3.796-counter.front),
  pitch:Math.atan2(1.384-1.65,3.796-counter.front)}
const view={from:[counter.x-.38,STEP+1.716,4.872],to:[counter.x,STEP+1.812,.784]}
const brief='Press E to spread the jam, shake the sugar or turn the wire clasp. Sipfruit lifts a matching spoon for each flavor. Take a sealed jar below. Pay at Moonmilk next door.'

function build({box,solid,put,label}){
  const {x,y}=counter
  solid(stop.name,x-2.747,x+2.747,.125,1.462,y,y+3.645)
  const ledge=(u,h,...rest)=>box(x+u,y+h,...rest)
  const trim='#d48236',sea='#00343e',gold='#ffbe44',ink='#20152b',cream='#fff1c9'
  const lacquer='#106469'
  ledge(0,.49,.186,5.423,.885,.108,sea)
  for(const [h,z,w,H,d,c] of [
    [.07,.777,5.351,.14,1.097,ink],[.154,.773,5.422,.028,1.236,trim],
    [.185,.774,5.432,.038,1.251,sea],[.76,.785,5.395,.24,1.254,ink],
    [.652,.787,5.402,.025,1.26,gold],[.857,.783,5.451,.038,1.28,trim],
    [.902,.792,5.46,.068,1.313,sea],[.944,.793,5.47,.018,1.316,gold],
    [.967,.792,5.448,.028,1.296,lacquer]
  ])ledge(0,h,z,w,H,d,c)
  for(let i=-3;i<=3;i++){
    ledge(i*.889,.425,.853,.04,.442,1.102,sea)
    ledge(i*.889,.425,1.411,.027,.451,.022,trim)
    for(const h of [.259,.594])put('bulb',x+i*.889,y+h,1.421,.041,.041,.041,gold)
  }
  for(const [i,{u,short,price}] of jars.entries()){
    const tag=(str,X,Z,w,h,bg,fg,H=.755)=>label(str,x+u+X,y+H,Z,0,w,h,bg,fg)
    // The two maker tickets printed by the studio omit the price. Carry
    // the same price cell across the other four brands.
    if(i!==2&&i!==4)tag(i===0?'BLUEBELLION JAM':i===1?'BLUEBELLION SUGAR':short,-.082,1.421,.647,.112,cream,ink)
    tag('$'+price,.318,1.425,.157,.112,'#411c30',cream)
    ledge(u,.102,1.329,.676,.023,.012,trim)
  }
}
export default {stop,view,brief,build}
