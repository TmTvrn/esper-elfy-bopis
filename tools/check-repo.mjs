#!/usr/bin/env node
// Zero-dependency repository hygiene & static integrity gate.
// Works from any working directory (e.g. `node tools/check-repo.mjs` or `node ../tools/check-repo.mjs`).
//
// Checks (all on by default, about 2 s):
//   docs-links       relative links and anchors in docs/, CLAUDE.md, NVIDIA-inventory.md
//   all-links        every tracked .md/.html link and every relative JS import or
//                    import.meta.url-relative new URL(), resolved case-sensitively against
//                    git ls-files, plus http://127.0.0.1:5199/<path> lab URLs. Known breaks
//                    live in KNOWN_BROKEN_LINKS with an id; only new breaks fail.
//   third-party      WARN only: third-party reference roots that lost export-ignore, plus
//                    the list of roots for the Phase 2 replacement list (not a privacy gate)
//   lfs-tracked      every path with filter=lfs is an LFS pointer in the index
//   lfs-hydration    WARN only: docs images and lab-served assets that are still pointers
//   public-boundary  code structure: game/ builds on its own, importing nothing outside game/
//   lab-syntax       every Display Lab .js/.mjs parses (module, else classic script)
//   generated        generated ledgers parse and keep their structure (no freshness;
//                    hash freshness belongs to check_provenance.py --head)
//   tool-tests       node --test tools/*.test.mjs
// Flags: --all-links-only runs just the link scan; --verbose lists allowlisted breaks.

import { execFile, spawnSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'
import vm from 'node:vm'
import { isLfsPointer, isLfsPointerFile } from './lfs-pointer.mjs'

const execFileAsync = promisify(execFile)
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const rel = filePath => path.relative(ROOT, filePath).split(path.sep).join('/')

const failures = []
const passes = []
const fail = (check, detail) => failures.push(`[${check}] ${detail}`)
const pass = (check, detail) => passes.push(`[${check}] ${detail}`)
const warnings = []
const warn = (check, detail) => warnings.push(`[${check}] ${detail}`)
const args = new Set(process.argv.slice(2))
const LAB = 'art-source/shelf-atlas/display-lab'

let trackedCache
function trackedFiles() {
  trackedCache ??= git(['ls-files', '-z']).split('\0').filter(Boolean)
  return trackedCache
}

// okStatus lists exit codes that are answers rather than errors (git check-ignore exits 1
// when no path matches). Spawn errors and any other status throw.
function git(argv, input, okStatus = [0]) {
  const out = spawnSync('git', argv, { cwd: ROOT, input, maxBuffer: 256 * 1024 * 1024 })
  if (out.error) throw out.error
  if (!okStatus.includes(out.status)) throw new Error(`git ${argv.join(' ')} exited ${out.status}: ${out.stderr}`)
  return out.stdout.toString('utf8')
}

// git check-attr -z output is path NUL attr NUL value NUL, repeated.
function checkAttr(attr, paths) {
  const out = git(['check-attr', '-z', '--stdin', attr], paths.join('\0') + '\0').split('\0')
  const values = new Map()
  for (let i = 0; i + 2 < out.length; i += 3) values.set(out[i], out[i + 2])
  return values
}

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
    const slug = match[1].toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-')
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
    ...walk(path.join(ROOT, 'park'), f => f.endsWith('.md')),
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
    const decodedPath = decodeURIComponent(pathPart.split('?')[0]) // a page's options are not part of its file name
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
    ...walk(path.join(ROOT, 'park'), f => textExt.test(f)),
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

// Known breaks found by the all-links scan on main@91bad73c. Each needs an id so it can be
// fixed and removed (M14 fixes the first four). Keys are "source -> raw ref".
const KNOWN_BROKEN_LINKS = new Map([
  [`${LAB}/studies/neon/vendor-art/sculpts/cinder_imp/README.md -> ../../../../casting/refs/cinder_imp.jpg`, 'M14-a: one ../ short'],
  [`${LAB}/studies/neon/vendor-art/sculpts/palm_sentinel/README.md -> ../../../../casting/refs/palm_sentinel.jpg`, 'M14-b: one ../ short'],
  [`${LAB}/studies/neon/vendor-art/sculpts/star_gloom/README.md -> ../../../../casting/refs/star_gloom.jpg`, 'M14-c: one ../ short'],
  [`${LAB}/studies/astra/products/README.md -> ../../studio/pending/expedition/11-kiln-line-light-tiles.txt`, 'M14-d: should be ../studio/…'],
])
// Served by tools/serve.mjs without a file on disk.
const VIRTUAL_PATHS = new Set([`${LAB}/casting/homes.json`])

function checkAllLinks() {
  const before = failures.length
  const files = trackedFiles()
  const tracked = new Set(files)
  const dirs = new Set()
  for (const f of files) for (let d = path.posix.dirname(f); d !== '.'; d = path.posix.dirname(d)) dirs.add(d)
  const lowerIndex = new Map()
  for (const p of [...files, ...dirs]) lowerIndex.set(p.toLowerCase(), p)

  const code = /\.(m?js|cjs)$/
  const doc = /\.(md|html)$/
  const patterns = [
    [code, /(?:^|[\s;{}(])(?:import|export)\s[^'"`;]*?from\s*['"](\.\.?\/[^'"]+)['"]/gm],
    [code, /(?:^|[\s;{}(])import\s*['"](\.\.?\/[^'"]+)['"]/gm],
    [code, /import\(\s*['"](\.\.?\/[^'"]+)['"]\s*\)/g],
    [code, /new URL\(\s*['"`](\.\.?\/[^'"`$]+)['"`]\s*,\s*import\.meta\.url\s*\)/g],
    [/\.md$/, /\]\((?!https?:|mailto:|#|data:|javascript:)<?([^)\s>]+)>?/g],
    [doc, /\b(?:href|src)=["'](?!https?:|mailto:|#|data:|javascript:|\/)([^"']+)["']/g],
  ]
  const labUrl = /https?:\/\/(?:127\.0\.0\.1|localhost):5199\/([^\s)"'<>`\]]*)/g
  // Placeholders filled in by generators, e.g. @@LOGO@@ or GUNKWORKS_MARK.
  const placeholder = /^(?:@@[A-Z_]+@@|[A-Z][A-Z0-9_]*)$/

  let checked = 0
  let allowed = 0
  const seenAllowed = new Set()
  const unresolved = []
  // Where a folder moved as a whole, a moved.tsv at its old place lists old path and new path. Records that must not be
  // edited may still name the old one; every living page has to be corrected.
  const moved = new Map()
  for (const list of files.filter(f => f.endsWith('/moved.tsv'))) {
    for (const line of readFileSync(path.join(ROOT, list), 'utf8').trim().split('\n').slice(1)) {
      const [from, to] = line.split('\t')
      moved.set(from, to)
      for (let a = path.posix.dirname(from), b = path.posix.dirname(to); !dirs.has(a) && !moved.has(a) && dirs.has(b); a = path.posix.dirname(a), b = path.posix.dirname(b)) moved.set(a, b)
    }
  }
  let viaMoved = 0
  const resolveRef = (source, target, raw) => {
    checked++
    target = target.replace(/\/$/, '')
    if (!target || target === '.' || tracked.has(target) || dirs.has(target) || VIRTUAL_PATHS.has(target)) return
    const now = moved.get(target)
    if (now && source.startsWith('coordination/art-room/') && (tracked.has(now) || dirs.has(now))) { viaMoved++; return }
    const key = `${source} -> ${raw}`
    if (KNOWN_BROKEN_LINKS.has(key)) { allowed++; seenAllowed.add(key); return }
    unresolved.push({ source, raw, target, key })
  }

  for (const file of files) {
    if (!code.test(file) && !doc.test(file)) continue
    let text
    try { text = readFileSync(path.join(ROOT, file), 'utf8') } catch { continue }
    for (const [type, re] of patterns) {
      if (!type.test(file)) continue
      for (const m of text.matchAll(re)) {
        let raw = m[1]
        const ref = raw.split(/[?#]/)[0]
        if (!ref || ref.includes('${') || ref.includes('*') || ref.includes('{') || placeholder.test(ref)) continue
        let decoded = ref
        try { decoded = decodeURIComponent(ref) } catch {}
        const target = path.posix.normalize(path.posix.join(path.posix.dirname(file), decoded))
        if (target.startsWith('..')) continue // outside the repository, e.g. sibling checkouts
        resolveRef(file, target, raw)
      }
    }
    for (const m of text.matchAll(labUrl)) {
      const raw = m[1]
      let target = raw.split(/[?#]/)[0]
      try { target = decodeURIComponent(target) } catch {}
      if (target === '' || target.includes('${')) continue
      resolveRef(file, path.posix.normalize(target), `http://127.0.0.1:5199/${raw}`)
    }
  }

  // Git-ignored local media (e.g. art-source/shelf-atlas/media/) is expected to be absent.
  const ignored = new Set(unresolved.length
    ? git(['check-ignore', '--no-index', '-z', '--stdin'], unresolved.map(u => u.target).join('\0') + '\0', [0, 1]).split('\0').filter(Boolean)
    : [])
  // A missing local file that exists on disk (untracked but present) still counts as broken
  // for other clones, so only git-ignored targets are skipped.
  for (const u of unresolved) {
    if (ignored.has(u.target) || [...ignored].some(i => u.target.startsWith(i + '/'))) continue
    const hit = lowerIndex.get(u.target.toLowerCase())
    if (hit) fail('all-links', `${u.source} -> "${u.raw}" differs in case from ${hit} (breaks on Linux)`)
    else fail('all-links', `${u.source} -> missing target "${u.raw}"${moved.has(u.target) ? `, moved to ${moved.get(u.target)}` : ''}`)
  }
  for (const key of KNOWN_BROKEN_LINKS.keys()) {
    if (!seenAllowed.has(key)) fail('all-links', `Stale allowlist entry (now fixed or gone, remove it): ${key}`)
  }
  if (args.has('--verbose')) for (const key of seenAllowed) console.log(`ALLOWED [all-links] ${KNOWN_BROKEN_LINKS.get(key)}: ${key}`)

  if (failures.length === before) {
    pass('all-links', `${checked} links, imports and lab URLs resolve case-sensitively (${allowed} known breaks allowlisted, ${viaMoved} old records go through moved.tsv)`)
  }
}

// Third-party reference material that Phase 2 replaces with original or CC0 art. The project
// is public CC0, so this is not a privacy gate: it never fails. It warns when one of these roots
// loses its .gitattributes export-ignore (for example after a move) and lists the roots, with
// file counts, as input for the replacement list.
const THIRD_PARTY_ROOTS = [
  ['art-source/shelf-atlas/research/', 'collector photos and catalogs'],
  [`${LAB}/casting/refs/`, 'Gallery character references'],
  [`${LAB}/studies/astra/packaging/references/`, 'packaging references'],
  ['art-source/shelf-atlas/pack-study/refs/', 'pack-study source crops'],
]

function checkThirdPartyRoots() {
  const files = trackedFiles()
  const counts = []
  const inRoots = []
  for (const [root, note] of THIRD_PARTY_ROOTS) {
    const under = files.filter(f => f.startsWith(root))
    inRoots.push(...under)
    counts.push(`${root} (${under.length}, ${note})`)
  }
  const attrs = checkAttr('export-ignore', inRoots)
  for (const [root] of THIRD_PARTY_ROOTS) {
    const lost = inRoots.filter(f => f.startsWith(root) && attrs.get(f) !== 'set')
    if (lost.length) warn('third-party', `${lost.length} file(s) under ${root} lost export-ignore, e.g. ${lost[0]}. Check .gitattributes after moves`)
  }
  pass('third-party', `reference roots to replace in Phase 2: ${counts.join('; ')}`)
}

function lfsPaths() {
  const files = trackedFiles()
  const attrs = checkAttr('filter', files)
  return files.filter(f => attrs.get(f) === 'lfs')
}

function checkLfsTracked(lfs) {
  const before = failures.length
  const want = new Set(lfs)
  const blobs = new Map()
  for (const entry of git(['ls-files', '-s', '-z']).split('\0')) {
    const m = /^\d+ ([0-9a-f]+) \d\t(.+)$/s.exec(entry)
    if (m && want.has(m[2])) blobs.set(m[2], m[1])
  }
  const sizes = git(['cat-file', '--batch-check=%(objectname) %(objectsize)'], [...new Set(blobs.values())].join('\n') + '\n')
  const sizeOf = new Map(sizes.trim().split('\n').map(line => line.split(' ')).map(([oid, size]) => [oid, Number(size)]))
  const small = [...new Set([...blobs.values()].filter(oid => sizeOf.get(oid) < 1024))]
  const pointerOids = new Set()
  if (small.length) {
    const out = spawnSync('git', ['cat-file', '--batch'], { cwd: ROOT, input: small.join('\n') + '\n', maxBuffer: 64 * 1024 * 1024 }).stdout
    let at = 0
    while (at < out.length) {
      const nl = out.indexOf(0x0a, at)
      const [oid, , size] = out.subarray(at, nl).toString('latin1').split(' ')
      const body = out.subarray(nl + 1, nl + 1 + Number(size))
      if (isLfsPointer(body)) pointerOids.add(oid)
      at = nl + 1 + Number(size) + 1
    }
  }
  const raw = [...blobs].filter(([, oid]) => !pointerOids.has(oid)).map(([f]) => f)
  for (const f of raw.slice(0, 20)) fail('lfs-tracked', `${f} matches an LFS pattern but is committed as a raw blob (${sizeOf.get(blobs.get(f))} B). Re-add it with git lfs installed`)
  if (raw.length > 20) fail('lfs-tracked', `…and ${raw.length - 20} more raw blobs`)
  if (failures.length === before) pass('lfs-tracked', `${blobs.size} LFS-pattern files are pointers in the index`)
}

// Warn only: cloud checkouts often skip LFS smudge, so pointers are not a code failure.
function checkLfsHydration(lfs) {
  const groups = new Map([
    ['docs images', new Set()],
    ['lab-served assets', new Set()],
  ])
  for (const file of [...walk(path.join(ROOT, 'docs'), f => f.endsWith('.html') || f.endsWith('.md')), ...walk(path.join(ROOT, 'park'), f => f.endsWith('.md'))]) {
    const text = readFileSync(file, 'utf8')
    for (const m of text.matchAll(/\b(?:src|href)=["'](?!https?:|data:|#)([^"'#?]+)["']|\]\((?!https?:)([^)\s#?]+)\)/g)) {
      let ref = m[1] ?? m[2]
      try { ref = decodeURIComponent(ref) } catch {}
      const target = rel(path.resolve(path.dirname(file), ref))
      groups.get('docs images').add(target)
    }
  }
  const served = [`${LAB}/scenery/`, `${LAB}/casting/refs/`, `${LAB}/prints/`, `${LAB}/rally/cards/`,
    'art-source/shelf-atlas/pack-study/2k/', 'art-source/shelf-atlas/pack-study/cutouts/', 'art-source/shelf-atlas/pack-study/study-02/']
  const lfsSet = new Set(lfs)
  for (const f of lfs) if (served.some(prefix => f.startsWith(prefix))) groups.get('lab-served assets').add(f)
  let total = 0
  for (const [name, targets] of groups) {
    const pointers = [...targets].filter(f => lfsSet.has(f) && isLfsPointerFile(path.join(ROOT, f)))
    total += pointers.length
    if (pointers.length) {
      warn('lfs-hydration', `${pointers.length} ${name} are unhydrated LFS pointers, e.g. ${pointers.slice(0, 3).join(', ')}. Run git lfs pull --include for them before visual checks`)
    }
  }
  if (!total) pass('lfs-hydration', 'docs images and lab-served assets are hydrated')
}

function checkPublicBoundary() {
  const before = failures.length
  const game = path.join(ROOT, 'game')
  const pkg = JSON.parse(readFileSync(path.join(game, 'package.json'), 'utf8'))
  const packages = new Set([...Object.keys(pkg.dependencies ?? {}), ...Object.keys(pkg.devDependencies ?? {})])
  const files = [
    ...['src', 'test', 'tools', 'data'].flatMap(dir => walk(path.join(game, dir), f => /\.(m?js|cjs)$/.test(f))),
    path.join(game, 'vite.config.js'),
  ].filter(existsSync)
  const specifier = /(?:^|[\s;{}(])(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|(?:^|[\s;{}(])import\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|new URL\(\s*['"]([^'"]+)['"]\s*,\s*import\.meta\.url/gm
  let imports = 0
  for (const file of files) {
    const text = readFileSync(file, 'utf8')
    for (const m of text.matchAll(specifier)) {
      const spec = m[1] ?? m[2] ?? m[3] ?? m[4]
      imports++
      if (spec.startsWith('.') || spec.startsWith('/')) {
        const target = path.resolve(path.dirname(file), spec)
        if (spec.startsWith('/') || path.relative(game, target).startsWith('..')) fail('public-boundary', `${rel(file)} imports "${spec}" from outside game/ (code structure: the game must build on its own)`)
      } else if (!spec.startsWith('node:')) {
        const name = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]
        if (!packages.has(name)) fail('public-boundary', `${rel(file)} imports undeclared package "${spec}"`)
      }
    }
  }
  const html = readFileSync(path.join(game, 'index.html'), 'utf8')
  for (const m of html.matchAll(/\b(?:src|href)=["']([^"'#?]+)["']/g)) {
    if (/^(?:https?:|data:)/.test(m[1])) continue
    if (m[1].startsWith('/') || path.relative(game, path.resolve(game, m[1])).startsWith('..')) fail('public-boundary', `game/index.html references "${m[1]}" outside game/ (code structure: the game must build on its own)`)
  }
  const shipped = [...walk(path.join(game, 'src'), f => /\.(m?js|css|html)$/.test(f)), ...walk(path.join(game, 'data'), () => true), path.join(game, 'index.html')]
  for (const file of shipped) {
    const lines = readFileSync(file, 'utf8').split('\n')
    lines.forEach((line, i) => {
      const hit = /art-source|shelf-atlas|display-lab|coordination\//.exec(line)
      if (hit) fail('public-boundary', `${rel(file)}:${i + 1} references "${hit[0]}", which is outside the game build (code structure, not privacy)`)
    })
  }
  if (failures.length === before) {
    pass('public-boundary', `${imports} imports in ${files.length + 1} game files stay inside game/; ${shipped.length} shipped files reference no path outside the game build`)
  }
}

// Parse in one child process: node --check per file would take seconds for 1,200 files.
function checkLabSyntax() {
  const before = failures.length
  const files = trackedFiles().filter(f => f.startsWith(LAB + '/') && /\.(m?js|cjs)$/.test(f) && existsSync(path.join(ROOT, f)))
  const parser = `
    const vm = require('node:vm'), fs = require('node:fs')
    const bad = []
    for (const file of JSON.parse(fs.readFileSync(0, 'utf8'))) {
      const src = fs.readFileSync(file, 'utf8').replace(/^#!.*/, '')
      try { new vm.SourceTextModule(src, { identifier: file }); continue } catch (moduleError) {
        // Only .js may be a classic script (rally and catalog pages load some that way).
        if (!file.endsWith('.mjs')) try { new vm.Script(src, { filename: file }); continue } catch {}
        bad.push(file + ': ' + String(moduleError.message).split('\\n')[0])
      }
    }
    process.stdout.write(JSON.stringify(bad))`
  const out = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', '-e', parser], {
    cwd: ROOT, input: JSON.stringify(files), maxBuffer: 16 * 1024 * 1024,
  })
  if (out.status !== 0) fail('lab-syntax', `parser failed: ${out.stderr.toString().trim().split('\n')[0]}`)
  else for (const line of JSON.parse(out.stdout.toString())) fail('lab-syntax', line)
  if (failures.length === before) pass('lab-syntax', `${files.length} Display Lab JS/MJS files parse`)
}

// Generated ledgers: parse and structure only. Freshness (regeneration, hashes) is checked by
// their builders' --check modes and check_provenance.py --head, not here.
const GENERATED_TSV = [
  ['coordination/vendor/stock/inventory.tsv', 'id', 14],
  ['coordination/vendor/queue/progress.tsv', 'job', 4],
  ['coordination/vendor/roster/inventory.tsv', 'model', 21],
  [`${LAB}/casting/roster.tsv`, 'model', 6],
  [`${LAB}/studies/claude/vendor-production/DELIVERABLES.tsv`, 'job_id', 31],
  [`${LAB}/studies/claude/vendor-production/derivatives/SOURCE-MANIFEST.tsv`, 'master', 8],
  // TODO: add art-source/JPEGMINI-MAP.tsv (key column and count) once refactor/wave-0 includes
  // it. It is on main (#38) but not on the 91bad73c base.
]
const GENERATED_JSON = [
  ['coordination/vendor/queue/queue.json', 'object', ['totals', 'references', 'boards']],
  ['coordination/vendor/atlases/index.json', 'object', ['version', 'count', 'sheets']],
  ['coordination/vendor/rally/stops.json', 'array', ['key', 'stop', 'cards']],
  [`${LAB}/studies/neon/vendor-art/MANIFEST.json`, 'object', ['studio', 'branch', 'totals']],
  [`${LAB}/studies/neon/vendor-art/surfaces/MANIFEST.json`, 'object', ['masters']],
  [`${LAB}/studies/neon/FINAL_MANIFEST.json`, 'object', ['manifest_version']],
  [`${LAB}/studies/claude/vendor-production/derivatives/game/faces/_state.json`, 'object', []],
]

function checkGenerated() {
  const before = failures.length
  let present = 0
  for (const [file, key, columns] of GENERATED_TSV) {
    const full = path.join(ROOT, file)
    if (!existsSync(full)) { fail('generated', `${file} is missing`); continue }
    present++
    const rows = readFileSync(full, 'utf8').replace(/\n$/, '').split('\n').map(line => line.split('\t'))
    const header = rows[0]
    const col = header.indexOf(key)
    if (header.length !== columns) fail('generated', `${file} header has ${header.length} columns, expected ${columns}`)
    if (col < 0) { fail('generated', `${file} lacks key column "${key}"`); continue }
    const seen = new Set()
    rows.slice(1).forEach((row, i) => {
      if (row.length !== header.length) fail('generated', `${file}:${i + 2} has ${row.length} columns, header has ${header.length}`)
      if (!row[col]) fail('generated', `${file}:${i + 2} has an empty ${key}`)
      else if (seen.has(row[col])) fail('generated', `${file}:${i + 2} duplicates ${key} "${row[col]}"`)
      seen.add(row[col])
    })
  }
  for (const [file, shape, keys] of GENERATED_JSON) {
    const full = path.join(ROOT, file)
    if (!existsSync(full)) { fail('generated', `${file} is missing`); continue }
    present++
    let json
    try { json = JSON.parse(readFileSync(full, 'utf8')) } catch (err) { fail('generated', `${file}: ${err.message}`); continue }
    const isArray = Array.isArray(json)
    if ((shape === 'array') !== isArray || json === null || typeof json !== 'object') { fail('generated', `${file} should be a JSON ${shape}`); continue }
    const records = isArray ? json : [json]
    records.forEach((record, i) => {
      for (const k of keys) if (!(k in Object(record))) fail('generated', `${file}${isArray ? `[${i}]` : ''} lacks "${k}"`)
    })
  }
  if (failures.length === before) pass('generated', `${present} generated ledgers parse with the expected structure`)
}

async function checkToolTests() {
  const before = failures.length
  const tests = readdirSync(path.join(ROOT, 'tools')).filter(f => f.endsWith('.test.mjs')).map(f => path.join('tools', f))
  try {
    await execFileAsync(process.execPath, ['--test', ...tests], { cwd: ROOT, maxBuffer: 16 * 1024 * 1024 })
  } catch (err) {
    const notOk = String(err.stdout).split('\n').filter(line => /^\s*not ok/.test(line)).slice(0, 5)
    fail('tool-tests', `node --test ${tests.join(' ')} failed: ${notOk.join(' | ') || err.message}`)
  }
  if (failures.length === before) pass('tool-tests', `${tests.length} tools/*.test.mjs files pass`)
}

async function main() {
  if (args.has('--all-links-only')) {
    checkAllLinks()
  } else {
    // Each check compares failures.length before and after, so they must not overlap.
    await checkToolTests()
    checkDocsLinks()
    checkTermsSync()
    await checkSyntax()
    checkJson()
    checkEolAndNewline()
    await checkTrackedJunk()
    checkHardcodedPaths()
    checkAllLinks()
    checkThirdPartyRoots()
    const lfs = lfsPaths()
    checkLfsTracked(lfs)
    checkLfsHydration(lfs)
    checkPublicBoundary()
    checkLabSyntax()
    checkGenerated()
  }

  for (const line of passes) console.log(`PASS ${line}`)
  for (const line of warnings) console.warn(`WARN ${line}`)
  for (const line of failures) console.error(`FAIL ${line}`)

  if (failures.length) {
    console.error(`\nRepo hygiene check failed (${failures.length} issue${failures.length === 1 ? '' : 's'}).`)
    process.exitCode = 1
  } else {
    console.log(`\nRepo hygiene check passed (${passes.length}/${passes.length} checks).`)
  }
}

await main()
