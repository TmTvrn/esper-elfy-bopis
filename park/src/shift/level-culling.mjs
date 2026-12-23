// Hides the floors that cannot be seen from where somebody walks.
/** Returns cull(who,groups): who walks (a shift or a walk), and the park's groups as [group, visible before]. */
export function createLevelCulling({ctx, world}) {
  // Draw only the decks that can be seen from here. The round court joins Station, Loop and Attic; the grin hall joins Station.
  const deck = k => (/[012BG]$/.test(k) && k !== 'spring' ? k.at(-1) : null)
  return function cull(who, groups) {
    const m = who.me,
      open = who.outside,
      e = world.eye,
      court = Math.hypot(m.x - e.x, m.z - e.z) < e.r + 15,
      G = world.nav.G?.grid,
      hall = G && m.x > G.x0 - 14 && m.x < G.x0 + G.w * 0.125 + 14 && m.z > G.z0 - 14
    const R = who.ride,
      up = (R && !R.train && R.to) || m.l
    for (const [g, v] of groups) {
      const k = g.name || '',
        l = (g.deck ??= deck(Object.keys(ctx.groups).find(n => ctx.groups[n] === g) || k) || '-')
      let on = true
      if (l !== '-')
        on = open
          ? l !== 'B'
          : l === m.l ||
            l === up ||
            (m.l === 'B' || l === 'B'
              ? false
              : l === 'G' || m.l === 'G'
                ? hall && (l === '0' || l === 'G') && (m.l === '0' || m.l === 'G')
                : court)
      g.visible = v && on
    }
  }
}
