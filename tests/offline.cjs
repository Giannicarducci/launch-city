// Run offline checks against the source tree, or the integration subset against a built HTML.
const {spawnSync}=require('node:child_process')
const {readdirSync}=require('node:fs')
const {join,resolve}=require('node:path')
const file=process.argv[2]&&resolve(process.argv[2])
const exclude=new Set(['offline','harness','model','live','social-live','work-live'])
const names=file?['full','onboarding','inputguard','new-career','submitted-input','structured-decisions','structured-handoff','ai-boundaries','decision-reliability','device-saves','device-account','voice','endings','city','career','decisions','pressure','natural','agency','intent','meaning','roster','shortcut','office','peers','standup','tour','crew','agents','agentbrain','consensus','economics','timing','advice','lesson','continuity','unattended','booked','mentor','dispatch','adapt','target','mirage','depth','growth','firstshift','briefcheck','employment','initiative','people','assignments','season','coordination','productlab','leaderlab','livingco','campaign','saves','audience1','reach','growth12','people12','portfolio12','expansion12','recovery12','charter12','firstlook12','order12','viralwalk','nostudio']:
  readdirSync(__dirname).filter(f=>/^[a-z][a-z0-9-]*\.cjs$/.test(f)).map(f=>f.slice(0,-4)).filter(k=>!exclude.has(k)).sort()
let n=0
for(const k of names){
 const r=spawnSync(process.execPath,[join(__dirname,k+'.cjs'),...(file?[file]:[])],{stdio:'inherit',env:{...process.env,LAUNCH_CITY_LIVE:''}})
 if(r.status===0)n++
 else console.error('Failed suite',k,r.error||'')
}
console.log(n+'/'+names.length+' offline suites passed · '+(file?'packaged HTML':'source'))
if(n!==names.length)process.exitCode=1
