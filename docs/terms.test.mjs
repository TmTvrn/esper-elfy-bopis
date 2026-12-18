import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import vm from 'node:vm'

const here = path.dirname(fileURLToPath(import.meta.url))
const termsScript = readFileSync(path.join(here, 'terms.js'), 'utf8')

class MockNode {
  constructor(tag) {
    this.tag = tag
    this.className = ''
    this.textContent = ''
    this.children = []
    this.listeners = new Map()
  }

  append(...nodes) {
    for (const node of nodes) {
      if (node.tag === '#fragment') this.children.push(...node.children)
      else this.children.push(node)
    }
  }

  replaceChildren(...nodes) {
    this.children = []
    this.append(...nodes)
  }

  addEventListener(type, fn) {
    if (!this.listeners.has(type)) this.listeners.set(type, [])
    this.listeners.get(type).push(fn)
  }

  dispatchEvent(type, event = { preventDefault() {} }) {
    for (const fn of this.listeners.get(type) ?? []) fn(event)
  }
}

function mountTerms({ withDom = true } = {}) {
  const verdict = { value: 'All' }
  const topic = Object.assign(new MockNode('select'), { value: '' })
  const query = Object.assign(new MockNode('input'), { value: '' })
  const count = new MockNode('output')
  const matches = new MockNode('div')
  const filters = Object.assign(new MockNode('form'), { elements: { verdict } })

  const bySelector = withDom
    ? { '#filters': filters, '#matches': matches, '#topic': topic, '#query': query, '#count': count }
    : {}

  const document = {
    querySelector: sel => bySelector[sel] ?? null,
    createElement: tag => new MockNode(tag),
    createDocumentFragment: () => new MockNode('#fragment'),
  }

  const rafQueue = []
  const context = vm.createContext({
    document,
    requestAnimationFrame: fn => rafQueue.push(fn),
    setTimeout,
  })
  vm.runInContext(termsScript, context, { filename: 'docs/terms.js' })

  const getCards = () =>
    matches.children
      .filter(el => el.tag === 'article')
      .map(article => {
        const [label, body] = article.children
        const status = label.textContent
        const category = label.children[0]?.textContent ?? ''
        const [titleEl, noteEl, tagsEl] = body.children
        const terms = tagsEl.textContent.split('  ·  ')
        return { status, category, title: titleEl.textContent, note: noteEl.textContent, terms }
      })

  const flushRaf = () => {
    while (rafQueue.length) rafQueue.shift()()
  }

  return { filters, verdict, topic, query, count, matches, getCards, flushRaf }
}

test('empty query renders all 372 terms across 72 groups', () => {
  const env = mountTerms()
  const cards = env.getCards()
  assert.equal(cards.length, 72)
  assert.equal(env.count.textContent, '372 terms')
})

test('exact match sorts first without hiding partial matches ("Decals")', () => {
  const env = mountTerms()
  env.query.value = 'Decals'
  env.filters.dispatchEvent('input')

  const cards = env.getCards()
  const allTerms = cards.flatMap(c => c.terms)
  assert.equal(cards[0].terms[0], 'Decals')
  assert.ok(allTerms.includes('Mesh Decals'), 'Mesh Decals should remain visible')
  assert.ok(allTerms.includes('Deferred Decals'), 'Deferred Decals should remain visible')
})

test('exact match sorts first without hiding partial matches ("Streaming")', () => {
  const env = mountTerms()
  env.query.value = 'Streaming'
  env.filters.dispatchEvent('input')

  const cards = env.getCards()
  const allTerms = cards.flatMap(c => c.terms)
  assert.equal(cards[0].terms[0], 'Streaming')
  for (const expected of ['Texture Streaming', 'World Partition / Streaming', 'Open World Streaming', 'Memory Streaming']) {
    assert.ok(allTerms.includes(expected), `${expected} should remain visible`)
  }
})

test('cross-filter Topic="Foliage & Nature" + query="Instancing" finds "Grass Instancing"', () => {
  const env = mountTerms()
  env.topic.value = 'Foliage & Nature'
  env.query.value = 'Instancing'
  env.filters.dispatchEvent('change')

  const cards = env.getCards()
  assert.equal(cards.length, 1)
  assert.deepEqual(cards[0].terms, ['Grass Instancing'])
  assert.equal(env.count.textContent, '1 term')
})

test('verdict and topic filters compose cleanly and reset restores full list', () => {
  const env = mountTerms()
  env.verdict.value = 'Use'
  env.topic.value = 'BOPIS additions'
  env.filters.dispatchEvent('change')

  const cards = env.getCards()
  assert.ok(cards.length > 0)
  assert.ok(cards.every(c => c.status === 'Use' && c.category === 'BOPIS additions'))

  env.verdict.value = 'All'
  env.topic.value = ''
  env.query.value = ''
  env.filters.dispatchEvent('reset')
  env.flushRaf()
  assert.equal(env.count.textContent, '372 terms')
})

test('unmatched query renders empty-state message without throwing', () => {
  const env = mountTerms()
  env.query.value = 'nonexistent_xyz_term'
  env.filters.dispatchEvent('input')

  assert.equal(env.getCards().length, 0)
  assert.equal(env.count.textContent, '0 terms')
  assert.match(env.matches.children[0]?.textContent ?? '', /Nothing matched/)
})

test('missing DOM elements do not throw when script is loaded', () => {
  assert.doesNotThrow(() => mountTerms({ withDom: false }))
})
