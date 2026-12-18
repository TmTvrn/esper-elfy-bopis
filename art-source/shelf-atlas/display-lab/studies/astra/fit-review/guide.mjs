// Full scale in game mm. Front and left elevation (+Z to the right).
export function guide({id,edition,width:w,height:h,base,face,profile}){
  const back=-602,edge=8,datum=w/2+104+Math.abs(back)
  const label=edition==='neon3'?'Neon R3':'Original'
  function plate(left,right,path){
    return '<g transform="translate(0 '+h+') scale(1 -1)">'+
      '<rect x="'+left+'" width="'+(right-left)+'" height="'+h+'" stroke="#3c2943" stroke-width="2" fill="#f7f0e8"/>'+
      '<path fill="#e5d2dc" d="M'+left+' 0H'+right+'V'+base+'H'+left+'Z M'+left+' '+h+'H'+right+'v-102H'+left+'Z"/>'+
      '<path d="M'+left+' '+base+'H'+right+' M'+left+' '+(h-102)+'H'+right+'" stroke="#714653" stroke-width="1.5"/>'+
      '<path d="'+path+'" fill="#281830" shape-rendering="crispEdges"/></g>'
  }
  const left=-w/2-40,W=w+104+610+80,H=h+174
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+[left,-80,W,H].join(' ')+'" width="'+W+'mm" height="'+H+'mm">'+
    '<title>'+id+' · '+label+' · Orthographic pair in game millimetres</title>'+
    '<rect x="'+left+'" y="-80" width="'+W+'" height="'+H+'" fill="white"/>'+
    '<g font-family="monospace" font-size="21" text-anchor="middle" fill="#281830">'+
    '<text y="-32">01 / FRONT · '+w+' × '+h+'</text><text x="'+(datum-297)+'" y="-32">02 / SIDE · AISLE →</text>'+
    plate(-w/2,w/2,face)+'<g transform="translate('+datum+' 0)">'+plate(back,edge,profile)+
    '<path stroke="#b84937" stroke-width="2" stroke-dasharray="9 6" d="M0 0V'+h+'"/></g>'+
    '<text y="'+(h+50)+'">MAB MILKTOOTH · '+label+' · GAME MM</text>'+
    '<text x="'+(datum-297)+'" y="'+(h+50)+'">BASE '+base+' · HEADER 102 · CAP 610</text></g></svg>'
}
