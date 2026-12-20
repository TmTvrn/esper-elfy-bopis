import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const tools = path.dirname(fileURLToPath(import.meta.url))

// Build a throwaway repository holding only the checker and the given files, then run the
// link scan there. No path in it is git-ignored, so git check-ignore exits 1 ("no match").
function scan(files) {
  const root = mkdtempSync(path.join(tmpdir(), 'check-repo-'))
  try {
    mkdirSync(path.join(root, 'tools'))
    for (const name of ['check-repo.mjs', 'lfs-pointer.mjs']) copyFileSync(path.join(tools, name), path.join(root, 'tools', name))
    for (const [name, text] of Object.entries(files)) writeFileSync(path.join(root, name), text)
    const git = argv => spawnSync('git', argv, { cwd: root, encoding: 'utf8' })
    assert.equal(git(['init', '-q']).status, 0)
    assert.equal(git(['add', '-A']).status, 0)
    return spawnSync(process.execPath, ['tools/check-repo.mjs', '--all-links-only'], { cwd: root, encoding: 'utf8' })
  } finally {
    rmSync(root, { recursive: true, force: true })
  }
}

test('a real broken link with no ignored targets is reported, not a crash', () => {
  const out = scan({ 'README.md': '[gone](./missing.md)\n' })
  assert.equal(out.status, 1)
  assert.match(out.stderr, /FAIL \[all-links\] README\.md -> missing target "\.\/missing\.md"/)
  assert.doesNotMatch(out.stderr, /check-ignore|exited|\n\s+at /)
})

test('a link that differs only in case fails on every platform', () => {
  const out = scan({ 'README.md': '[notes](./Notes.md)\n', 'notes.md': 'notes\n' })
  assert.equal(out.status, 1)
  assert.match(out.stderr, /README\.md -> "\.\/Notes\.md" differs in case from notes\.md/)
})

test('embedded JavaScript calls in HTML are not Markdown links, but HTML links still resolve', () => {
  const code = '<script>plugins[i](c)</script>'
  const out = scan({ 'guide.html': code + '<a href="missing.html">Open</a>' })
  assert.equal(out.status, 1)
  assert.match(out.stderr, /guide\.html -> missing target "missing\.html"/)
  assert.doesNotMatch(out.stderr, /missing target "c"/)
})
