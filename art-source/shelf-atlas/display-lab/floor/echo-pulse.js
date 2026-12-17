// The three painted marks on the wave, from left to right. Each voice
// uses the ordinary scanner's semitones, delay, decay, gain and filter.
export const waveColors=['#ffbb3b','#2459cb','#43e8d6']
export const waveBeat=.34
export function waveHit(zone,at=0){
  if(zone===0)return [[12,at,.114,.28,3680],[19,at+.015,.08,.067,4700]]
  if(zone===1)return [[-24,at,.521,.46,550],[-12,at+.009,.234,.19,910]]
  return [[7,at,.234,.235,2280],[14,at+.095,.183,.118,3200]]
}
export function wavePhrase(pattern=[0,1,2]){
  return pattern.flatMap((zone,i)=>waveHit(zone,i*waveBeat))
}
