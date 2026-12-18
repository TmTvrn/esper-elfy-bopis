#!/usr/bin/env node
// Zero-dependency repository hygiene & static integrity gate.
// Works from any working directory (e.g. `node tools/check-repo.mjs` or `node ../tools/check-repo.mjs`).

import { execFile } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import vm from 'node:vm'

const execFileAsync = promisify(execFile)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rel = filePath => path.relative(ROOT, filePath).split(path.sep).join('/')

const failures = []
const passes = []
const fail = (check, detail) => failures.push(`[${check}] ${detail}`)
const pass = (check, detail) => passes.push(`[${check}] ${detail}`)

function walk(dir, predicate, out = []) {
  if (!existsSync(dir)) return out
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '.git') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, predicate, out)
    else if (predicate(full)) out.push(full)
  }
  return out
}

function mdHeadingSlugs(text) {
  const slugs = new Set()
  for (const match of text.matchAll(/^#{1,6}\s+(.+)$/gm)) {
    const slug = match[1].trim().toLowerCase().replace(/[^\w\s-]/g, '').replace(/\s+/g, '-')
    slugs.add(slug)
  }
  return slugs
}

function htmlIds(text) {
  const ids = new Set()
  for (const match of text.matchAll(/\bid=["']([^"']+)["']/g)) ids.add(match[1])
  for (const match of text.matchAll(/"id"\s*:\s*"([^"]+)"/g)) ids.add(match[1])
  return ids
}

function checkDocsLinks() {
  const htmlFiles = walk(path.join(ROOT, 'docs'), f => f.endsWith('.html'))
  const mdFiles = [
    ...walk(path.join(ROOT, 'docs'), f => f.endsWith('.md')),
    path.join(ROOT, 'CLAUDE.md'),
    path.join(ROOT, 'NVIDIA-inventory.md'),
  ].filter(existsSync)

  const idCache = new Map()
  const slugCache = new Map()
  const getIds = file => {
    if (!idCache.has(file)) idCache.set(file, htmlIds(readFileSync(file, 'utf8')))
    return idCache.get(file)
  }
  const getSlugs = file => {
    if (!slugCache.has(file)) slugCache.set(file, mdHeadingSlugs(readFileSync(file, 'utf8')))
    return slugCache.get(file)
  }

  let checked = 0
  const before = failures.length

  const verifyRef = (sourceFile, rawRef) => {
    if (!rawRef || /^(https?:|mailto:|data:|javascript:)/i.test(rawRef)) return
    checked++
    const [pathPart, frag = ''] = rawRef.split('#', 2)
    const decodedPath = decodeURIComponent(pathPart)
    const target = decodedPath ? path.resolve(path.dirname(sourceFile), decodedPath) : sourceFile
    if (!existsSync(target)) {
      fail('docs-links', `${rel(sourceFile)} -> missing target "${rawRef}"`)
      return
    }
    if (frag) {
      if (target.endsWith('.html') && !getIds(target).has(frag)) {
        fail('docs-links', `${rel(sourceFile)} -> missing HTML anchor "#${frag}" in ${rel(target)}`)
      } else if (target.endsWith('.md') && !getSlugs(target).has(frag)) {
        fail('docs-links', `${rel(sourceFile)} -> missing Markdown anchor "#${frag}" in ${rel(target)}`)
      }
    }
  }

  for (const file of htmlFiles) {
    const clean = readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '')
    for (const m of clean.matchAll(/<(?:a|link)\b[^>]*\bhref=["']([^"']+)["']/gi)) verifyRef(file, m[1])
    for (const m of clean.matchAll(/<(?:img|script)\b[^>]*\bsrc=["']([^"']+)["']/gi)) verifyRef(file, m[1])
  }

  for (const file of mdFiles) {
    const text = readFileSync(file, 'utf8')
    for (const m of text.matchAll(/\[[^\]]+\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) verifyRef(file, m[1])
  }

  if (failures.length === before) {
    pass('docs-links', `${checked} relative links & anchors verified across ${htmlFiles.length + mdFiles.length} docs`)
  }
}

function checkTermsSync() {
  const before = failures.length
  const htmlPath = path.join(ROOT, 'docs/terms.html')
  const jsPath = path.join(ROOT, 'docs/terms.js')
  const html = readFileSync(htmlPath, 'utf8')
  const js = readFileSync(jsPath, 'utf8')

  const selectMatch = html.match(/<select\b[^>]*\bid=["']topic["'][^>]*>([\s\S]*?)<\/select>/i)
  if (!selectMatch) {
    fail('terms-sync', 'Missing <select id="topic"> in docs/terms.html')
    return
  }
  const htmlTopics = [...selectMatch[1].matchAll(/<option(?:\s[^>]*)?>([^<]+)<\/option>/gi)]
    .map(m => m[1].replace(/&amp;/g, '&').trim())
    .filter(t => t && t !== 'All topics')

  const sandbox = vm.createContext({})
  vm.runInContext(`${js}\nthis.__groups = groups;`, sandbox, { filename: 'docs/terms.js' })
  const groups = sandbox.__groups
  if (!Array.isArray(groups) || !groups.length) {
    fail('terms-sync', 'Could not read groups array from docs/terms.js')
    return
  }

  const jsTopics = [...new Set(groups.map(g => g[1]))]
  const htmlSet = new Set(htmlTopics)
  const jsSet = new Set(jsTopics)
  for (const t of htmlSet) if (!jsSet.has(t)) fail('terms-sync', `Topic "${t}" in docs/terms.html missing in docs/terms.js`)
  for (const t of jsSet) if (!htmlSet.has(t)) fail('terms-sync', `Topic "${t}" in docs/terms.js missing in docs/terms.html`)

  const seen = new Map()
  let origCount = 0
  let addCount = 0
  for (const [, category, , , terms] of groups) {
    if (category === 'BOPIS additions') addCount += terms.length
    else origCount += terms.length
    for (const term of terms) {
      const key = term.toLowerCase()
      if (seen.has(key)) fail('terms-sync', `Duplicate term "${term}" in "${category}" and "${seen.get(key)}"`)
      else seen.set(key, category)
    }
  }

  const countMatch = html.match(/(\d+)\s+original terms\s*\+\s*(\d+)\s+additions/i)
  if (!countMatch) {
    fail('terms-sync', 'Missing term count eyebrow in docs/terms.html')
  } else {
    if (Number(countMatch[1]) !== origCount) {
      fail('terms-sync', `docs/terms.html claims ${countMatch[1]} original terms, found ${origCount}`)
    }
    if (Number(countMatch[2]) !== addCount) {
      fail('terms-sync', `docs/terms.html claims ${countMatch[2]} additions, found ${addCount}`)
    }
  }

  if (failures.length === before) {
    pass('terms-sync', `${jsTopics.length} topics, ${origCount} + ${addCount} = ${origCount + addCount} unique terms in sync`)
  }
}

async function checkSyntax() {
  const before = failures.length
  const coordDir = path.join(ROOT, 'coordination')
  const coordCheckIns = existsSync(coordDir)
    ? readdirSync(coordDir)
      .filter(name => /^check-in.*\.mjs$/.test(name))
      .map(name => path.join(coordDir, name))
    : []

  const files = [
    ...walk(path.join(ROOT, 'game/src'), f => f.endsWith('.js')),
    ...walk(path.join(ROOT, 'game/tools'), f => f.endsWith('.mjs')),
    path.join(ROOT, 'docs/terms.js'),
    ...walk(path.join(ROOT, 'tools'), f => f.endsWith('.mjs')),
    ...coordCheckIns,
  ].filter(existsSync)

  const concurrency = 8
  let idx = 0
  await Promise.all(Array.from({ length: Math.min(concurrency, files.length) }, async () => {
    while (idx < files.length) {
      const file = files[idx++]
      try {
        await execFileAsync(process.execPath, ['--check', file], { cwd: ROOT })
      } catch (err) {
        fail('syntax', `${rel(file)}: ${(err.stderr || err.message).trim().split('\n')[0]}`)
      }
    }
  }))

  if (failures.length === before) {
    pass('syntax', `${files.length} JS/MJS files passed node --check`)
  }
}

function checkJson() {
  const before = failures.length
  const files = [
    ...walk(path.join(ROOT, 'game/data/layout'), f => f.endsWith('.json')),
    path.join(ROOT, 'game/package.json'),
    path.join(ROOT, '.claude/launch.json'),
  ].filter(existsSync)

  for (const file of files) {
    try {
      JSON.parse(readFileSync(file, 'utf8'))
    } catch (err) {
      fail('json', `${rel(file)}: ${err.message}`)
    }
  }

  if (failures.length === before) {
    pass('json', `${files.length} JSON files parsed cleanly`)
  }
}

function checkEolAndNewline() {
  const before = failures.length
  const files = [
    ...walk(path.join(ROOT, 'docs'), f => /\.(html|css|js|mjs)$/.test(f)),
    ...walk(path.join(ROOT, 'tools'), f => f.endsWith('.mjs')),
    path.join(ROOT, '.claude/launch.json'),
    path.join(ROOT, '.gitignore'),
    path.join(ROOT, '.gitattributes'),
    path.join(ROOT, '.editorconfig'),
  ].filter(existsSync)

  for (const file of files) {
    const buf = readFileSync(file)
    if (buf.includes('\r\n')) fail('eol', `${rel(file)} contains CRLF line endings`)
    if (buf.length > 0 && buf[buf.length - 1] !== 0x0a) fail('eol', `${rel(file)} is missing a trailing newline`)
  }

  if (failures.length === before) {
    pass('eol', `${files.length} core files use LF and end with a trailing newline`)
  }
}

async function checkTrackedJunk() {
  const before = failures.length
  const { stdout } = await execFileAsync('git', ['ls-files'], { cwd: ROOT, maxBuffer: 20 * 1024 * 1024 })
  const tracked = stdout.split('\n').filter(Boolean)
  const junkRe = /(^|\/)(\.DS_Store|__pycache__(\/|$))|\.(pyc|pyo|tmp|bak|swp|swo)$/i

  for (const file of tracked) {
    if (junkRe.test(file)) fail('tracked-junk', `Tracked junk file: ${file}`)
  }

  if (failures.length === before) {
    pass('tracked-junk', `0 junk files across ${tracked.length} tracked paths`)
  }
}

function checkHardcodedPaths() {
  const before = failures.length
  const selfPath = path.resolve(fileURLToPath(import.meta.url))
  const textExt = /\.(js|mjs|cjs|ts|py|html|css|json|md|txt|svg|yml|yaml)$/i
  const targets = [
    ...walk(path.join(ROOT, 'game'), f => textExt.test(f) && path.basename(f) !== 'package-lock.json'),
    ...walk(path.join(ROOT, 'docs'), f => textExt.test(f)),
    ...walk(path.join(ROOT, 'tools'), f => textExt.test(f) && path.resolve(f) !== selfPath),
  ]
  const preflight = path.join(ROOT, 'art-source/shelf-atlas/display-lab/studies/neon/tools/neon_preflight.py')
  if (existsSync(preflight)) targets.push(preflight)

  const banned = [
    { name: '/Users/', re: /\/Users\/[A-Za-z0-9._-]+/ },
    { name: '/home/antigravity/', re: /\/home\/antigravity\b/ },
    { name: '/home/user/', re: /\/home\/user\b/ },
    { name: '.gemini/jetski/brain', re: /\.gemini\/jetski\/brain/ },
  ]

  for (const file of targets) {
    if (statSync(file).size > 2 * 1024 * 1024) continue
    const lines = readFileSync(file, 'utf8').split('\n')
    for (let i = 0; i < lines.length; i++) {
      for (const { name, re } of banned) {
        if (re.test(lines[i])) {
          fail('hardcoded-paths', `${rel(file)}:${i + 1} contains banned path pattern "${name}"`)
        }
      }
    }
  }

  if (failures.length === before) {
    pass('hardcoded-paths', `${targets.length} scanned files contain zero banned machine/agent paths`)
  }
}

async function main() {
  checkDocsLinks()
  checkTermsSync()
  await checkSyntax()
  checkJson()
  checkEolAndNewline()
  await checkTrackedJunk()
  checkHardcodedPaths()

  for (const line of passes) console.log(`PASS ${line}`)
  for (const line of failures) console.error(`FAIL ${line}`)

  if (failures.length) {
    console.error(`\nRepo hygiene check failed (${failures.length} issue${failures.length === 1 ? '' : 's'}).`)
    process.exitCode = 1
  } else {
    console.log(`\nRepo hygiene check passed (${passes.length}/${passes.length} checks).`)
  }
}

await main()
