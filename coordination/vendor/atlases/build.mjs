// Requires Node 18+ and ImageMagick 7 with WebP support. Run from any directory.
import { strict as assert } from 'node:assert'
import { execFile } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { promisify } from 'node:util'

const here = dirname(fileURLToPath(import.meta.url))
const root = resolve(here, '../../..')
const queue = JSON.parse(readFileSync(resolve(here, '../queue/queue.json'), 'utf8'))
const run = promisify(execFile)
const magick = args => run('magick', args, {cwd:root, env:{...process.env, MAGICK_THREAD_LIMIT:'1'}})
const cell = 512, inset = 16, limit = cell - 2*inset
const status = 'preview only'
const boards = Object.fromEntries(queue.boards.map(({id}) => [id, []]))
const seen = new Set()
for (const task of queue.tasks) {
  assert(boards[task.board] && !seen.has(task.id), 'Duplicate or unknown task ' + task.id)
  seen.add(task.id)
  const source = task.masters?.at(-1)?.image
  assert(source, 'Missing master for ' + task.id)
  boards[task.board].push({id:task.id, source})
}
assert.equal(seen.size, queue.totals.tasks)
assert.equal(Object.keys(boards).length, queue.totals.boards)

async function pack({id:board,title}) {
  // Sort by job ID so changes to priority, placement or QA never move a card.
  const jobs = boards[board].sort((a,b) => a.id < b.id ? -1 : 1)
  assert(/^[a-z0-9-]+$/.test(board) && jobs.length && jobs.length <= 16, board)
  const columns = jobs.length > 4 ? 4 : jobs.length > 1 ? 2 : 1
  const width = cell*columns, height = cell * 2**Math.ceil(Math.log2(Math.ceil(jobs.length/columns)))
  const file = board + '.webp'
  const {stdout} = await magick(['identify','-ping','-format','%w %h\n',...jobs.map(j => j.source)])
  const shapes = stdout.trim().split(/\r?\n/).map(s => s.split(' ').map(Number))
  assert.equal(shapes.length, jobs.length)
  const args = ['-size',width+'x'+height,'xc:none','+size','-colorspace','sRGB']
  const cards = jobs.map(({id,source},i) => {
    const [W,H] = shapes[i], scale = Math.min(1, limit/Math.max(W,H))
    const w = Math.max(1,Math.round(W*scale)), h = Math.max(1,Math.round(H*scale))
    const x = i%columns*cell + Math.floor((cell-w)/2)
    const y = Math.floor(i/columns)*cell + Math.floor((cell-h)/2)
    assert(w<=W && h<=H && x+w<=width-inset && y+h<=height-inset, id)
    args.push('(',source,'-colorspace','sRGB','-resize',w+'x'+h+'!','+repage',')',
      '-geometry','+'+x+'+'+y,'-compose','over','-composite')
    const sha256 = createHash('sha256').update(readFileSync(resolve(root,source))).digest('hex')
    return {id,board,status,source,sha256,native:[W,H],rect:[x,y,w,h],
      uv:[x/width,y/height,(x+w)/width,(y+h)/height]}
  })
  await magick([...args,'-strip','-quality','85','-define','webp:alpha-quality=100',resolve(here,file)])
  return {board,title,file,width,height,cards}
}

// Limit concurrent encoder memory and retain the queue's board order.
const sheets = []
for (let i=0; i<queue.boards.length; i+=3) {
  sheets.push(...await Promise.all(queue.boards.slice(i,i+3).map(pack)))
}
const index = {version:1,status,origin:'top left',cell,inset,count:seen.size,sheets}
writeFileSync(resolve(here,'index.json'),JSON.stringify(index,null,2)+'\n')
console.log('Packed',seen.size,'previews in',sheets.length,'sheets')
