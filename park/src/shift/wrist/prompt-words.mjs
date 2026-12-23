// What stands at the crosshair, in the order in which it is needed: the place, then what E does there, then for whom.
/** Where before what: takes the place out of a prompt's words, so that it can stand in front. */
export function promptWords({verb, text = ''}) {
  if (!text || text.startsWith(verb)) return {spot: '', verb: text || verb, rest: ''}
  for (const [find, spot, rest] of [
    [/^from (shelf|bin) (.+)$/, m => (m[1] === 'bin' ? 'Bin ' : 'Shelf ') + m[2], () => ''],
    [/^tote (\d)(?:, (.+))?$/, m => `Tote ${m[1]}${m[2] ? ', ' + m[2] : ''}`, () => ''],
    [/^(.+), bay (\S+)( .+)?$/, m => `Bay ${m[2]}`, m => m[1] + (m[3] || '')],
  ]) {
    const m = find.exec(text)
    if (m) return {spot: spot(m), verb, rest: rest(m)}
  }
  return {spot: '', verb, rest: text}
}
