// A taller window leaves just 68 mm above the cut. Reuse the outlined
// type here and let the illustrated mark have the full depth of the lid.
import {opening as cut} from '../floor/gunkworks-feature.js'

const svg=(h,body)=>`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"
  width="420mm" height="${h}mm" viewBox="0 0 420 ${h}">${body}</svg>\n`
const use=(name,x,y,scale=1)=>`<use xlink:href="#${name}" transform="translate(${x} ${y}) scale(${scale})"/>`
const many=(n,part)=>Array.from({length:n},(_,i)=>part(i)).join('')
const circle=(r,fill)=>`<circle r="${r}" fill="${fill}"/>`
const steel='<stop stop-color="#fff2c3"/><stop offset=".32" stop-color="#cf7d4c"/><stop offset=".53" stop-color="#ffb156"/><stop offset="1" stop-color="#74342e"/>'
const bands=`<defs>
  <linearGradient id="brass" x2="0" y2="1">${steel}</linearGradient>
  <linearGradient id="fitting">${steel}</linearGradient>
  <linearGradient id="case" x2="0" y2="1"><stop stop-color="#3a2748"/><stop offset=".48" stop-color="#23112e"/><stop offset="1" stop-color="#160c21"/></linearGradient>
  <linearGradient id="liquid"><stop stop-color="#44267b"/><stop offset=".24" stop-color="#ab4cdd"/><stop offset=".37" stop-color="#ffa6fe"/><stop offset=".54" stop-color="#bd4ceb"/><stop offset="1" stop-color="#5d2299"/></linearGradient>
  <g id="nut">${circle(3.4,'#160c21')}${circle(2.6,'url(#brass)')}<path d="M-1.2 1.2L1.2 -1.2" stroke="#56263c" stroke-width="1"/></g>
  <g id="dial">${circle(23.5,'#120d22')}${circle(21.9,'url(#brass)')}${circle(19,'#20122f')}${circle(16,'#473255')}
    ${many(8,i=>`<g transform="rotate(${i*45})"><rect x="-2" y="-21" width="4" height="2.4" rx="1" fill="#54303b"/></g>`)}
  </g>
  <g id="sleeve"><rect x="-9" y="-7" width="18" height="14" rx="2.6" fill="#170d23"/>
    <rect x="-7.8" y="-5.6" width="15.6" height="11.2" rx="2" fill="url(#fitting)"/>
    <path d="M-7.8 -2.7H8M-8 2.7H8" stroke="#853e3a" stroke-width="1.2"/></g>
  <g id="pipe">
    <rect x="5" y="62" width="15" height="238" rx="7" fill="#120c1f"/>
    <rect x="7" y="67" width="11" height="228" rx="5" fill="url(#liquid)"/>
    ${many(3,j=>`<g transform="translate(12.5 ${82+75*j})">
      ${many(4,i=>`<circle cx="${1.7*Math.cos(i*3)}" cy="${i*9}" r="${[1.7,.94,1.35,.74][i]}" fill="#ffd9ff"/>`)}
      ${use('sleeve',0,39)}
    </g>`)}
    ${use('sleeve',12.5,65)}${use('sleeve',12.5,294)}
  </g>
  <g id="caution">
    ${many(12,i=>`<path transform="translate(${i*7.4} 0)" fill="${i%3?'#ff8c37':'#ffbc44'}" d="M0 0h4.5l-5 8H-5Z"/>`)}
  </g>
</defs>`

function plate(){
  // Round corners on the foil frame, the aperture and its clear film
  // are concentric. Neither ink nor metallic trim crosses the knife.
  const {x,y,w,h,r}=cut,a=x+r,c=w-2*r,d=h-2*r
  const arc=`a${r},${r} 0 0 1`
  const frame=`M${a} ${y}h${c}${arc} ${r} ${r}v${d}${arc} ${-r} ${r}h${-c}${arc} ${-r} ${-r}v${-d}${arc} ${r} ${-r}z`
  const line=(delta,width,color)=>`<rect x="${x-delta}" y="${y-delta}" width="${w+2*delta}" height="${h+2*delta}" rx="${r+delta}" fill="none" stroke="${color}" stroke-width="${width}"/>`
  return `<path d="M0 0H420V320H0Z ${frame}" fill="url(#case)" fill-rule="evenodd"/>
    ${line(3,6,'#160c26')}${line(3,3.2,'url(#brass)')}${line(3.8,.68,'#ffe0a8')}
    ${use('pipe',0,0)}<g transform="translate(420 0) scale(-1 1)">${use('pipe',0,0)}</g>
    ${use('caution',36,305)}${use('caution',299,305)}
    ${[11,130,290,409].map(i=>use('nut',i,309)).join('')}
    <g transform="translate(34 34)">${use('dial',0,0)}
      <path d="M-5-12H5M-3-12V-5L-10 7Q-11 10 -8 10H8Q11 10 10 7L3 -5V-12" fill="#160e28" stroke="#bffbef" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M-3-2Q0 1 3-2L8 8H-8Z" fill="#c3fb21"/>
      <circle cx="-1.2" cy="4" r="1.6" fill="#519b16"/><circle cx="3" cy="6" r="1" fill="#519b16"/>
    </g>
    <g transform="translate(386 34)">${use('dial',0,0)}
      ${circle(15,'#fff4ca')}
      ${many(9,i=>`<path transform="rotate(${-112+i*28})" d="M0 -9.5V-13.5" stroke="${i>5?'#e22d43':'#24123f'}" stroke-width="2.5"/>`)}
      <path d="M-5 5L10 -8L-3 7Z" fill="#e32d48"/>${circle(3,'#282036')}
    </g>`
}

export function panels(outlines,mark){
  // Thin only the lime overprint. Its stock 10-unit stroke joins
  // several outlined letters at the new shelf size.
  const letters=outlines.slice(outlines.indexOf('<defs>'),outlines.lastIndexOf('</svg>'))
    .replace('stroke="#9be23a" stroke-width="10"','stroke="#9be23a" stroke-width="1"')
  const word=(i,x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s}) translate(-504.5 ${-[0,112.65,228.565,267.94][i]})">${use('gunkworks-line-'+i+'-layers',0,0)}</g>`
  const front=`${plate()}${word(1,210,33,.342)}${word(2,210,309,.32)}`
  const top=`<rect width="420" height="200" fill="#201b22"/>
    <rect x="5" y="5" width="410" height="190" rx="11" fill="url(#case)" stroke="url(#brass)" stroke-width="2.2"/>
    ${[15,405].map(x=>use('nut',x,15)+use('nut',x,185)).join('')}
    <image xlink:href="${mark}" x="37" y="12" width="346" height="145.5"/>
    ${word(3,210,174,.45)}`
  const definitions=`${bands}<defs>${letters}</defs>`
  return {definitions,front,top,faceFile:svg(320,definitions+front),lidFile:svg(200,definitions+top)}
}
