// Deterministic offline suite. Live Ollama checks remain explicitly opt-in.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process')
if(Number(process.versions.node.split('.')[0])<22){console.error('Use Node.js 22 or newer.');process.exit(1)}
const excluded=new Set(['harness.cjs','run.cjs','live.cjs','social-live.cjs','model.cjs','work-live.cjs'])
const files=fs.readdirSync(__dirname).filter(n=>n.endsWith('.cjs')&&!excluded.has(n)).sort()
const packaged=process.argv[2],checks=files.map(n=>[n,[]])
if(packaged)for(const name of ['full.cjs','endings.cjs','voice.cjs'])checks.push([name,[path.resolve(packaged)]])
let failed=0
for(const [name,args] of checks){
 const result=spawnSync(process.execPath,[path.join(__dirname,name),...args],{encoding:'utf8',timeout:120000,env:{...process.env,LAUNCH_CITY_LIVE:'0'}})
 const label=name+(args.length?' · standalone':'')
 if(result.status===0)console.log('PASS '+label)
 else{failed++;console.error('FAIL '+label+'\n'+(result.stdout||'')+(result.stderr||'')+(result.error?.message||''))}
}
console.log(`${checks.length-failed}/${checks.length} offline checks passed.`)
process.exitCode=failed?1:0
