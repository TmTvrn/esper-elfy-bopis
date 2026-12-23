// The first mode opened from a fresh menu once showed an empty view. Looks at it over time.
export default async function blank(player) {
  await player.menu()
  await player.press('^Practice')
  for (const after of [1, 4, 8, 15]) {
    await player.shot('practice-' + after, after)
    console.log(
      'at',
      after,
      JSON.stringify(
        await player.ev(() => {
          const s = study.work.shift,
            c = study.cam,
            n = v => +v.toFixed(2)
          return {
            mode: s.mode,
            me: [s.me.l, n(s.me.x), n(s.me.y ?? 0), n(s.me.z)],
            cam: [n(c.position.x), n(c.position.y), n(c.position.z)],
            fov: c.fov,
            near: c.near,
            far: c.far,
            on: study.work.on,
            calls: study.renderer.info.render.calls,
            programs: study.renderer.info.programs.length,
          }
        }),
      ),
    )
  }
}
