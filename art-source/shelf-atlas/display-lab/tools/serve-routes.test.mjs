import assert from 'node:assert/strict'
import http from 'node:http'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createLabServer, floorPage } from './serve.mjs'

const LAB = '/art-source/shelf-atlas/display-lab/'
const gameHtml = readFileSync(new URL('../../../../archive/gray-store/index.html', import.meta.url), 'utf8')

async function withServer(options, fn) {
  const server = createLabServer({ port: 0, ...options })
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const { port } = server.address()
  const request = (urlPath, { method = 'GET', headers = {} } = {}) => new Promise((resolve, reject) => {
    const req = http.request({
      host: '127.0.0.1',
      port,
      path: urlPath,
      method,
      headers: { host: `127.0.0.1:${port}`, ...headers },
    }, res => {
      const chunks = []
      res.on('data', chunk => chunks.push(chunk))
      res.on('end', () => resolve({
        status: res.statusCode,
        headers: res.headers,
        body: Buffer.concat(chunks).toString('utf8'),
      }))
    })
    req.on('error', reject)
    req.end()
  })
  try {
    return await fn({ port, request })
  } finally {
    await new Promise(resolve => server.close(resolve))
  }
}

test('M01 GET floor/ injects play.js, importmap, base href, floor.css and hero swap when hydrated', async () => {
  await withServer({ isPointer: () => false }, async ({ request }) => {
    const res = await request(`${LAB}floor/?visit=chill&perf=1`)
    assert.equal(res.status, 200)
    assert.equal(res.headers['content-type'], 'text/html')
    assert.equal(res.headers['cross-origin-resource-policy'], 'same-origin')
    assert.equal(res.headers['x-content-type-options'], 'nosniff')
    assert.equal(res.headers.etag, undefined, 'dynamic floor/ HTML must not emit a static ETag')
    assert.match(res.body, /<base href="\/archive\/gray-store\/">/)
    assert.match(res.body, /<script type="importmap">\{"imports":\{"three":"\/archive\/gray-store\/node_modules\/three\/build\/three\.module\.js","three\/addons\/":"\/archive\/gray-store\/node_modules\/three\/examples\/jsm\/"\}\}<\/script>/)
    assert.match(res.body, /<link rel="stylesheet" href="\/art-source\/shelf-atlas\/display-lab\/floor\/floor\.css">/)
    assert.match(res.body, /<script type="module" src="\/art-source\/shelf-atlas\/display-lab\/floor\/play\.js"><\/script>/)
    assert.doesNotMatch(res.body, /src="\.?\/src\/main\.js"/)
    assert.match(res.body, /\/art-source\/shelf-atlas\/pack-study\/2k\/039-02\.png/)
    assert.doesNotMatch(res.body, /\.\/src\/assets\/flashfold\.webp/)
    for (const meta of ['lab-cabinet', 'lab-companions', 'lab-toys', 'lab-vendors', 'lab-scenes']) {
      assert.match(res.body, new RegExp(`<meta name="${meta}" content="[^"]*">`))
    }
  })
})

test('M01 floorPage() throws and GET floor/ returns 500 when any required template marker misses', async () => {
  const broken = [
    ['<head>', gameHtml.replace('<head>', '<header>')],
    ['main.js script', gameHtml.replace('./src/main.js', './src/other.js')],
    ['flashfold.webp hero', gameHtml.replaceAll('./src/assets/flashfold.webp', './src/assets/other.webp')],
  ]
  for (const [label, html] of broken) {
    assert.throws(() => floorPage(html), /floorPage: missing/, `expected throw for missing ${label}`)
    await withServer({ floorHtml: html }, async ({ request }) => {
      const res = await request(`${LAB}floor/`)
      assert.equal(res.status, 500, `expected HTTP 500 for missing ${label}`)
      assert.doesNotMatch(res.body, /main\.js/)
    })
  }
})

test('M01 core directory, HTML, JS, JSON, and archive routes respond as expected', async () => {
  await withServer({}, async ({ request }) => {
    const rootRedirect = await request('/')
    assert.equal(rootRedirect.status, 302)
    assert.equal(rootRedirect.headers.location, `${LAB}?lowmem`)

    for (const dir of ['', 'rally/', 'catalog/', 'staging/', 'casting/']) {
      const res = await request(`${LAB}${dir}`)
      assert.equal(res.status, 200, `GET ${LAB}${dir}`)
      assert.equal(res.headers['content-type'], 'text/html')
      assert.match(res.body, /<!doctype html>/i)
    }

    const headFloor = await request(`${LAB}floor/`, { method: 'HEAD' })
    assert.equal(headFloor.status, 200)
    assert.equal(headFloor.body, '')

    for (const [urlPath, contentType] of [
      [`${LAB}floor/play.js`, 'text/javascript'],
      [`${LAB}floor/floor.css`, 'text/css'],
      ['/archive/gray-store/src/run.js', 'text/javascript'],
      ['/archive/gray-store/data/layout/index.js', 'text/javascript'],
      ['/archive/gray-store/node_modules/three/build/three.module.js', 'text/javascript'],
    ]) {
      const res = await request(urlPath)
      assert.equal(res.status, 200, `GET ${urlPath}`)
      assert.equal(res.headers['content-type'], contentType)
      assert.equal(res.headers['cross-origin-resource-policy'], 'same-origin')
      assert.equal(res.headers['x-content-type-options'], 'nosniff')
    }

    const archive = await request('/art-source/shelf-atlas/research/index.html')
    assert.equal(archive.status, 200)
    assert.equal(archive.headers.etag, undefined, 'rewritten archive HTML must not emit a static ETag')
    assert.match(archive.body, /href="\.\.\/display-lab\/floor\/"/)

    const homes = await request(`${LAB}casting/homes.json`)
    assert.equal(homes.status, 200)
    assert.equal(homes.headers['content-type'], 'application/json')
    const parsed = JSON.parse(homes.body)
    assert.ok(parsed.summary && parsed.ledger && parsed.substitutions && parsed.roster)
  })
})

test('M01 rejects disallowed paths, traversal, non-GET/HEAD methods, and foreign hosts with 404', async () => {
  await withServer({}, async ({ request }) => {
    for (const urlPath of [
      '/package.json',
      '/archive/gray-store/package.json',
      `${LAB}tools/serve.mjs`,
      `${LAB}floor/../../package.json`,
      `${LAB}floor/sub/nested.js`,
      '/%E0%A4%A',
    ]) {
      const res = await request(urlPath)
      assert.equal(res.status, 404, `expected 404 for ${urlPath}`)
    }

    const post = await request(`${LAB}floor/`, { method: 'POST' })
    assert.equal(post.status, 404)

    const badHost = await request(`${LAB}floor/`, { headers: { host: 'evil.example:5199' } })
    assert.equal(badHost.status, 404)

    const crossOriginHomes = await request(`${LAB}casting/homes.json`, {
      headers: { origin: 'http://evil.example' },
    })
    assert.equal(crossOriginHomes.status, 404)
  })
})

test('M06: unhydrated LFS pointers return HTTP 404 with x-lfs-pointer: 1 and floorPage keeps flashfold.webp fallback', async () => {
  const onlyPointer = file => file.endsWith('039-02.png') || file.endsWith('mab_milktooth.jpg')
  await withServer({ isPointer: onlyPointer }, async ({ request }) => {
    const img = await request(`${LAB}casting/refs/mab_milktooth.jpg`)
    assert.equal(img.status, 404)
    assert.equal(img.headers['x-lfs-pointer'], '1')
    assert.equal(img.headers['content-type'], 'text/plain; charset=utf-8')

    const floor = await request(`${LAB}floor/`)
    assert.equal(floor.status, 200)
    assert.match(floor.body, /\.\/src\/assets\/flashfold\.webp/)
    assert.doesNotMatch(floor.body, /039-02\.png/)
  })
})

test('M07 & P5-4: trailing-slash 302 redirects preserve query strings; static assets return ETag and 304', async () => {
  await withServer({}, async ({ request }) => {
    for (const [withoutSlash, expected] of [
      ['/art-source/shelf-atlas/display-lab?lowmem', `${LAB}?lowmem`],
      [`${LAB}floor?visit=chill&perf=1`, `${LAB}floor/?visit=chill&perf=1`],
      [`${LAB}rally?stop=chill`, `${LAB}rally/?stop=chill`],
      [`${LAB}catalog`, `${LAB}catalog/`],
      [`${LAB}staging`, `${LAB}staging/`],
      [`${LAB}casting`, `${LAB}casting/`],
    ]) {
      const res = await request(withoutSlash)
      assert.equal(res.status, 302, `expected 302 for ${withoutSlash}`)
      assert.equal(res.headers.location, expected)
    }

    const first = await request(`${LAB}floor/play.js`)
    assert.equal(first.status, 200)
    assert.ok(first.headers.etag, 'expected ETag on static JS module')
    const second = await request(`${LAB}floor/play.js`, { headers: { 'if-none-match': first.headers.etag } })
    assert.equal(second.status, 304)
    assert.equal(second.body, '')
  })
})

test('the private floor serves the six named Sofubi brand sheets and keeps unrelated print paths closed', async () => {
  await withServer({}, async ({ request }) => {
    for (let n = 1; n <= 6; n++) {
      const url = `${LAB}prints/sofubi-0${n}.webp`
      const res = await request(url, { method: 'HEAD' })
      assert.equal(res.status, 200, url)
      assert.equal(res.headers['content-type'], 'image/webp')
      assert.equal(res.headers['cross-origin-resource-policy'], 'same-origin')
    }
    for (const path of ['sofubi-00.webp', 'sofubi-07.webp', 'sofubi-01.webp.bak', 'vendors/']) {
      assert.equal((await request(LAB + 'prints/' + path)).status, 404, path)
    }
  })
})
