// Standalone private contact sheet. Plain scripts keep direct file links usable.
const get = id => document.getElementById(id)
const labels = { display: 'Display or prop', sign: 'Sign', uncertain: 'Uncertain', obscured: 'Obscured' }
const all = galleryRows.map(([file, title, category, reason]) => ({
  file, title, category, reason, id: file.slice(0, 6),
  search: [file.slice(0, 6), title, category, labels[reason]].join(' ').toLowerCase(),
}))
for (const [key, title] of Object.entries(labels)) get('reason').add(new Option(title, key))
for (const name of [...new Set(all.map(row => row.category))].sort()) get('category').add(new Option(name, name))
if (location.protocol !== 'file:') get('return').hidden = false

const pageSize = 30
const template = document.querySelector('template')
let start = 0
function render(offset = 0) {
  const words = get('search').value.trim().toLowerCase().replace(/^#/, '').split(/\s+/)
  const reason = get('reason').value, category = get('category').value
  const matches = all.filter(it => (!reason || reason === it.reason) && (!category || category === it.category) &&
    words.every(word => it.search.includes(word)))
  start = offset
  const end = Math.min(matches.length, start + pageSize)
  get('count').textContent = end ? (start + 1) + '–' + end + ' of ' + matches.length : 'No matches. Clear a filter to see more.'
  get('prev').disabled = start <= 0
  get('next').disabled = end === matches.length
  get('cards').replaceChildren(...matches.slice(start, end).map(it => {
    const card = template.content.firstElementChild.cloneNode(true)
    card.href = '../../media/isolated/' + it.file
    const img = card.querySelector('img')
    img.onerror = () => {
      img.alt = 'Local copy unavailable'
      card.removeAttribute('href')
      get('missing').hidden = false
    }
    img.src = card.href
    card.querySelector('code').textContent = it.id
    card.querySelector('.reason').textContent = labels[it.reason]
    card.querySelector('strong').textContent = it.title
    card.querySelector('small').textContent = it.category
    return card
  }))
}
get('filters').oninput = () => render()
get('filters').onsubmit = e => e.preventDefault()
get('filters').onreset = () => requestAnimationFrame(() => render())
get('prev').onclick = () => render(start - pageSize)
get('next').onclick = () => render(start + pageSize)
render()
