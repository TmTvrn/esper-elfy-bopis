// Only read back the little RGB-on-black stamp. Reading from the entire
// accelerated print sheet can make the main thread wait on the store's
// outstanding 3D draws, including shader compilation on a first visit.
export function cutStamp(sheet,image,crop,[x,y,w,h],limit){
  const patch=document.createElement('canvas')
  patch.width=w
  patch.height=h
  const c=patch.getContext('2d',{willReadFrequently:true})
  c.drawImage(image,...crop,0,0,w,h)
  const pixels=c.getImageData(0,0,w,h),p=pixels.data
  for(let k=0;k<p.length;k+=4)
    if(Math.max(p[k],p[k+1],p[k+2])<limit)p[k+3]=0
  sheet.putImageData(pixels,x,y)
}
