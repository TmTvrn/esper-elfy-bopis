// What the person at the window makes of it. Rules only, so it runs without a page.

/** What the bag turns out to be, by what was wrong with it and how long they waited. */
export function verdict({wrong = [], dented = [], mood = 0, onTime = true}) {
  const why = wrong.map(w => w.why)
  if (why.includes('melted')) return 'melted'
  if (why.includes('wrong') || why.includes('extra')) return 'wrong'
  if (why.includes('short')) return 'short'
  if (dented.length) return 'dented'
  if (mood >= 2) return 'late'
  return mood === 0 && onTime ? 'right' : 'fine'
}
