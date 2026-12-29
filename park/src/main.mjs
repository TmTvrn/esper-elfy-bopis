// The page: builds the park, puts a camera and a light in it, and starts the frames.
import * as T from 'three'
import {buildPark} from './assembly/build-park.mjs'
import {makePicture} from './frame/picture.mjs'
import {makeParkClock} from './frame/park-clock.mjs'
import {makeFrameLoop} from './frame/frame-loop.mjs'
import {openStudy} from './frame/study.mjs'
import {FAT, STILL} from './core/page-options.mjs'
import {onRedraw} from './core/redraw.mjs'
import {makeRenderer} from './render/renderer.mjs'
import {lean, lostPicture} from './render/memory.mjs'
import {wireLight, fillField, sunShadow} from './render/light.mjs'
import {makeLens} from './render/lens.mjs'
import {fastPicture} from './render/fast-picture.mjs'
import {buildPower} from './render/power.mjs'
import {HOURS} from './render/sky.mjs'
import {startMoves} from './assembly/start-motion.mjs'
import {setFinishedRooms} from './assembly/finished-rooms.mjs'
import {finale} from './motion/closing-fireworks.mjs'
import {turn} from './motion/turn-of-the-tide.mjs'
import {march} from './motion/lantern-march.mjs'
import {LAKE, WALK} from './outdoors/shore.mjs'
import {PIER, LOOKOUT} from './outdoors/lake.mjs'
import {FIGURES} from '../assets/figures.bin.mjs'
import {collectViews} from './guest/views/index.mjs'
import {levels} from './guest/views/tours.mjs'
import {makeViewCamera} from './guest/view-camera.mjs'
import {makeViewLighting} from './guest/view-lighting.mjs'
import {makeViewControls, caption, placeName} from './guest/view-controls.mjs'
import {makeHearing} from './guest/hearing.mjs'
import {touch} from './guest/touch.mjs'
import {page} from './guest/page.mjs'
import {film} from './guest/film-tour.mjs'
import {workShift} from './shift/index.mjs'
import {icon, emblem} from './style/signs/pictograms.mjs'
import {PRIZE_NAMES} from './guest/touch/capsule-prizes.mjs'

async function open() {
  const say = async text => window.parkStep?.(text) // the loading bar paints between the steps
  const canvas = document.getElementById('view'),
    renderer = makeRenderer(canvas)
  const world = new T.Scene(),
    cam = new T.PerspectiveCamera(57, 1, 0.045, 750)
  const park = await buildPark(world, {onStep: say}),
    {ctx, sun, sky} = park

  await say('Wiring the lights')
  lostPicture(canvas)
  let saved
  const ready = park.ready.then(async () => {
    startMoves()
    const rooms = await setFinishedRooms(world, renderer)
    wireLight(world)
    await rooms.light(renderer)
    picture.rooms = rooms
    castSun()
    lighting.show()
    if (!FAT) saved = lean(renderer, world)
    picture.reset()
  })
  wireLight(world)
  buildPower(ctx.P) // before the evening light, which asks what land a lamp hangs in
  const filled = fillField(world),
    castSun = sunShadow(renderer, sun, world),
    lens = makeLens(renderer)
  const picture = makePicture({renderer, world, cam, lens}),
    {changed, draw} = picture
  onRedraw(changed)
  const views = collectViews()
  const view = makeViewCamera({cam, views, changed, show: () => lighting.show()})
  const lighting = makeViewLighting({world, sun, sky, lens, castSun, canvas, view, changed, relit: () => controls.refresh()})
  const controls = makeViewControls({canvas, cam, views, view, lighting, changed}),
    {choose} = controls
  const clock = makeParkClock({cam, view, lighting}),
    hear = makeHearing({cam, view, lighting, now: () => clock.time})
  picture.resize()
  lighting.light()
  choose(location.hash.slice(1))

  await say('Lighting the first view')
  // Materials are prepared in the background first, so the page never freezes: day before the first frame, night soon after.
  const warm = () => lens.warm(world, cam).catch(() => {})
  const warmNight = () => {
    const was = lighting.hour
    lighting.setHour(was === HOURS.night ? HOURS.day : HOURS.night)
    warm()
    lighting.setHour(was)
  }
  const opened = (STILL ? Promise.resolve() : warm()).then(() => {
    loop.start()
    if (!STILL) setTimeout(warmNight, 2500)
  })

  const moving = () => clock.moving
  const work = workShift({
    canvas,
    renderer,
    world,
    cam,
    ctx,
    draw,
    moving,
    deck: level => {
      view.deck = level
    },
    back: () => choose(view.selected),
    whole: view.whole,
    stay: view.stay,
  })
  touch({
    ctx,
    cam,
    world,
    work,
    ready,
    moving,
    walking: () => !view.cut,
    dirty: changed,
    look: () => ({yaw: view.yaw, tilt: view.tilt}),
    aim: view.aim,
  })
  const fast = fastPicture({tune: picture.tune, lens, sun, castSun, visible: picture.visible, world, changed})
  if (!STILL) ready.then(() => fast.start())
  // The film moves this camera and sets this hour; the page has its button.
  const tour = film({
    canvas,
    draw,
    pose: view.pose,
    hour: lighting.setHour,
    ready: () => !work.on,
    home: () => document.getElementById('home').click(),
    props: {turn, march, finale, motion: on => clock.move(on)},
    left: (name, words) => caption(name, placeName(view.deck), words),
  })
  const loop = makeFrameLoop({picture, clock, hear, tour, controls, drawn: () => work.on})
  openStudy({
    world,
    cam,
    renderer,
    ctx,
    views,
    lens,
    filled,
    ready,
    opened,
    work,
    film: tour,
    fast,
    picture,
    clock,
    view,
    lighting,
    choose,
    saved: () => saved,
  })
  page({
    ctx,
    cam,
    views,
    levels,
    choose,
    state: () => ({deck: view.deck, cut: view.cut}),
    shore: {lake: LAKE, walk: WALK, pier: PIER, lookout: LOOKOUT, beach: [48.8, -28.4, 14.5, 8.2]},
    painter: {icon, emblem},
    friends: FIGURES,
    prizes: PRIZE_NAMES,
  })
}
open().catch(e =>
  setTimeout(() => {
    throw e
  }),
)
