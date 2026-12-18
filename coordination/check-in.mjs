// A read-only foreground check for the private Wonder Wheel handoff.
// Only compare IDs, timestamps and branch heads. Never execute a reply.
import {execFileSync} from 'node:child_process'
import {setTimeout as sleep} from 'node:timers/promises'
import {pathToFileURL} from 'node:url'

const repo='TmTvrn/esper-elfy-bopis'
const issue='https://github.com/'+repo+'/issues/1'
function read(cmd,...args){
  return execFileSync(cmd,args,{encoding:'utf8',timeout:30000,stdio:['ignore','pipe','pipe']})
    .trim().split(/\r?\n/).filter(Boolean)
}

export function snapshot(heads,comments){
  const state=new Map()
  for(const row of heads){
    const [sha,ref]=row.split('\t')
    if(!ref?.startsWith('refs/heads/'))throw Error('Unknown branch record')
    state.set(ref.slice(11),sha)
  }
  for(const row of comments){
    const [id,time]=row.split('\t')
    if(!time||!/^\d+$/.test(id))throw Error('Unknown comment record')
    state.set(issue+'#issuecomment-'+id,time)
  }
  return state
}

export function changes(before,after){
  const lines=[]
  for(const [name,value] of after){
    if(before.get(name)!==value)lines.push((before.has(name)?'Updated ':'New ')+name+' '+value)
  }
  for(const name of before.keys())if(!after.has(name))lines.push('Removed '+name)
  return lines
}

export async function run(mode,readState,pause=sleep,report=console.log){
  const ms={'--once':0,'--waiting':120000,'--building':720000}[mode]
  if(!Number.isInteger(ms))throw Error('Choose --once, --waiting or --building')
  let previous
  do {
    const state=readState()
    if(previous){
      const delta=changes(previous,state)
      if(delta.length){
        report(delta.join('\n'))
        return
      }
    }else{
      const replies=[...state.keys()].filter(k=>k.startsWith(issue))
      report('Latest reply · '+(replies.at(-1)??issue))
      for(const [key,sha] of state)if(/^(claude|neon|antigravity|codex)\/wonder-/.test(key))
        report(key+' '+sha)
      if(ms)report('Checking all branch heads and issue replies every '+ms/60000+' minutes until a change or Ctrl+C.')
    }
    previous=state
    if(ms)await pause(ms)
  }while(ms)
}

export const USAGE='Usage: node coordination/check-in.mjs [--once | --waiting | --building | --help]'

export function parseMode(argv=process.argv.slice(2)){
  if(argv.includes('--help')||argv.includes('-h'))return {help:true}
  if(argv.length>1)return {error:'Unexpected extra arguments. '+USAGE}
  const mode=argv[0]??'--once'
  if(!['--once','--waiting','--building'].includes(mode))
    return {error:'Choose --once, --waiting or --building. '+USAGE}
  return {mode}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const parsed=parseMode(process.argv.slice(2))
  if(parsed.help){
    console.log(USAGE)
  }else if(parsed.error){
    console.error(parsed.error)
    process.exitCode=2
  }else{
    await run(parsed.mode,()=>snapshot(
      read('git','ls-remote','--heads','https://github.com/'+repo+'.git'),
      read('gh','api','--paginate','repos/'+repo+'/issues/1/comments?per_page=100','--jq','.[] | [.id,.updated_at] | @tsv')
    )).catch(error=>{
      // Keep the command environment and authentication details out of chat.
      console.error('Check stopped. Verify GitHub access with git and gh, then retry.',error.code??error.status??'Invalid input')
      process.exitCode=1
    })
  }
}
