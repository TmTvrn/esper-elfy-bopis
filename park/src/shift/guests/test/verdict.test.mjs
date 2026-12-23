import test from 'node:test'
import assert from 'node:assert/strict'
import {verdict} from '../verdict.mjs'

test('a dent is read from its own list, and what is wrong still comes first', () => {
  const dented = [{key: 'a', name: 'A', refused: false}]
  assert.equal(verdict({dented, wrong: []}), 'dented')
  assert.equal(verdict({dented, wrong: [{why: 'melted'}]}), 'melted')
  assert.equal(verdict({dented: [], wrong: []}), 'right')
})
