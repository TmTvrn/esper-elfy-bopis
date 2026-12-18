// The same nine cuts appear on the postage, signatures and ticket punches.
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const track=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>'
const path=d=>'<path d="'+d+'"/>'
export function flash(x,y,r){
  return '<path transform="translate('+x+' '+y+') scale('+r/16+')" fill="currentColor" stroke="none" d="M0-16Q2-2 16 0Q2 2 0 16Q-2 2-16 0Q-2-2 0-16Z"/>'
}
const etching=[
 // Gliding shuttle with a fluted hull, three lamp windows and a hanging cabin.
 path('M-36 -5 Q-2 -42 35 -5 Q1 25 -36 -5Z M-35 -5H34 M-31 -5 Q0 -25 29 -5 M-31 -5 Q0 10 29 -5 M-16 8L-10 18H10L16 8 M-12 14H12 M-5 18V24 M5 18V24 M-24 26H-11 M-32 20H-18')+flash(22,-23,8),
 // Reservoir arch and an impossible waterfall.
 path('M-32 26V-9L31 -23V26 M-24 26V12A17 17 0 0 1 10 12V26 M-31 -1L31 -15M-31 1L31 -13M16 -15V17L24 24M22 -15V15L30 22M-31 26H-18M3 26H14')+flash(-12,-24,10),
 // Three-wheel express coupe.
 path('M-28 12Q-36 4-27-4L-14-7Q-3-29 15-8L29-2Q36 3 28 12H24 M-10 12H9 M-15-7H16 M1-16V-7 M-27 2H-11 M9 1H26 M-29 25H29')+track(-17,12,7)+track(17,12,7)+flash(21,-20,7),
 // Postal wheel.
 track(0,0,28)+track(0,0,22)+repeat(8,i=>'<g transform="rotate('+i*45+')">'+path('M0-23V-14')+track(0,-28,3.6)+'</g>')+path('M-13-9H13V9H-13Z M-13-9L0 2L13-9'),
 // Lantern station and car.
 path('M-30-19L0-28L30-19V-13H-30ZM-23-12L-12 21H12L23-12M-7-12L-3 21M7-12L3 21M-30 -8H30M-17 16H17M0 21V27M-5 27H5')+flash(-25,13,7),
 // Chimepuff with three whistles.
 track(0,1,17)+track(0,1,10)+track(2,-1,3.7)+path('M-5-15V-25H-10M4-16V-29H10M11-12L17-22H22M-17 0Q-26-2-31 11Q-20 15-14 10M17 0Q26-2 31 11Q20 15 14 10M-14 14Q-12 24-20 27M0 18V29M14 14Q12 24 20 27'),
 // Three pleated floating lantern lobes.
 path('M0-30Q-23-7 0 9Q23-7 0-30M-11-9L-27-16Q-30 8 0 9Q30 8 27-16L11-9M0-19V9M-22-3L-9 6M22-3L9 6M0 10V16M-18 18Q-32 21-9 23H9Q32 21 18 18M-14 29H14'),
 // Orbit car cup.
 path('M-20-7H16Q18 13 7 17H-10Q-19 13-20-7ZM16-3Q31-7 28 2Q27 9 14 8M-26 21Q-8 30 23 21ZM-12-12C-21-17-6-20-12-26M-2-12C-11-17 4-20-2-26M-19-1H15')+flash(16,-20,9),
 // Rope car with twin suspension wheels.
 path('M-34-15L34-30M-13-16L1-8L13-21M0-9V-6M-21-5H21L25 3V20L20 25H-20L-25 20V3ZM-23 3H23M-25 14H25M-9 3V14M9 3V14')+track(-13,-16,4)+track(13,-21,4)
]
export function mark(i,x,y,r=35){
  return '<g transform="translate('+x+' '+y+') scale('+r/35+')" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">'+etching[i]+'</g>'
}
export function medallion(i,x,y,r=45){
  return '<g transform="translate('+x+' '+y+') scale('+r/45+')" stroke="currentColor" fill="none">'+track(0,0,45)+track(0,0,39)+repeat(40,n=>'<g transform="rotate('+n*9+')">'+path('M0-42V-45')+'</g>')+mark(i,0,0,31)+'</g>'
}
