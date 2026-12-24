// What lies behind a page: the hour itself, very quiet, with a horizon, and soap bubbles in which some of our toys float.
import {make} from './kit.mjs'
import {toyPicture} from './toy-pictures.mjs'

// left and top of the middle in parts of the window, size in the kit's pixels, and the toy inside
const BUBBLES = [
  [18, 45.5, 400, 'stock/tide-rings', 'low'],
  [90.4, 35.6, 180, 'stock/calyx-dawn'],
  [91.3, 64, 140, 'stock/geode-gazestone'],
  [2.8, 75.5, 48],
  [6.4, 82.4, 40],
  [67.1, 95.3, 74],
  [0, 3, 64],
  [51, 76.4, 60],
]
export const pageSky = () =>
  make('div', 'page-sky', [
    make('i', 'shore'),
    ...BUBBLES.map(([x, y, size, key, cls = '']) => {
      const b = make('span', `soap ${key ? 'big' : ''} ${cls}`)
      b.style.cssText = `left:${x}%;top:${y}%;--d:${size}`
      if (key)
        toyPicture(key, url => {
          if (url) b.prepend(Object.assign(new Image(), {src: url, alt: ''}))
        }, {large: true})
      return b
    }),
  ])
export const skyCss = `
.page-sky{--sky:color-mix(in srgb,var(--deep) 20%,#2f2058);--glow:color-mix(in srgb,var(--rim-b) 52%,#a05fc0);position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none;background:
radial-gradient(60% 9% at 82% 14%,color-mix(in srgb,var(--glow) 16%,transparent),transparent),
radial-gradient(46% 6% at 6% 27%,color-mix(in srgb,var(--glow) 26%,transparent),transparent),
radial-gradient(50% 7% at 100% 47%,color-mix(in srgb,var(--glow) 26%,transparent),transparent),
linear-gradient(var(--sky) 10%,color-mix(in srgb,var(--sky) 72%,var(--glow)) 44%,color-mix(in srgb,var(--sky) 48%,var(--glow)) 72%,var(--sky) 72%)} /* own: an evening, all of it mixed from the hour */
.dw-night .page-sky{--sky:color-mix(in srgb,var(--deep) 62%,#2b1c55)} /* own: as above */
.page-sky .shore{position:absolute;inset:70% -5% -5%;background:linear-gradient(color-mix(in srgb,var(--sky) 62%,var(--glow)),color-mix(in srgb,var(--sky) 82%,var(--glow)) 22%,var(--sky) 44%,color-mix(in srgb,var(--sky) 86%,#120a2a));clip-path:polygon(0 5%,18% 0,34% 6%,66% 6%,84% 0,100% 5%,100% 100%,0 100%)} /* own: as above */
.soap{position:absolute;width:calc(var(--d)*var(--u));height:calc(var(--d)*var(--u));translate:-50% -50%;border-radius:50%;display:grid;place-items:center;opacity:.78;
background:radial-gradient(circle at 50% 50%,transparent 60%,color-mix(in srgb,var(--rim-b) 24%,#c9b2ff30) 69%,#ffffffa0 70.4%,transparent 71%);
box-shadow:inset 0 0 calc(var(--d)*.1*var(--u)) #cdbcff50,inset calc(var(--d)*-.03*var(--u)) calc(var(--d)*-.05*var(--u)) calc(var(--d)*.12*var(--u)) color-mix(in srgb,var(--rim-b) 40%,transparent)} /* own: a bubble is a drawing */
.soap:before,.soap:after{content:"";position:absolute;border-radius:50%}
.soap:before{left:14%;top:9%;width:34%;height:15%;rotate:-38deg;background:radial-gradient(closest-side,#ffffff80,#fff0)}
.soap:after{right:12%;bottom:13%;width:26%;height:9%;rotate:-42deg;background:radial-gradient(closest-side,#ffffff80,#fff0)}
.soap.big{opacity:.7;background:radial-gradient(circle at 34% 24%,#b9a4ff3a,transparent 52%),radial-gradient(circle at 50% 112%,color-mix(in srgb,var(--rim-b) 60%,transparent),transparent 58%),radial-gradient(circle,#5b3fa040 60%,color-mix(in srgb,var(--rim-b) 24%,#c9b2ff40) 69%,#ffffffa8 70.3%,transparent 71%);animation:soap 11s ease-in-out infinite alternate} /* own: a bubble is a drawing, and it hardly moves */
.soap.big:nth-of-type(2){animation-duration:8s}.soap.big:nth-of-type(3){animation-duration:14s} /* own: as above */
.soap img{width:62%;height:62%;object-fit:contain;opacity:.62}.soap.low img{translate:0 14%;width:74%;height:74%}
@keyframes soap{to{transform:translateY(calc(-9*var(--u)))}}
.dw-strong .soap{display:none}
@media(max-height:520px),(max-width:900px){.soap.big{display:none}}`
