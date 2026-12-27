const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const keys=['sofia','daniel','vanessa','camila','marcus','val']
const bonds={}
const ctx={
 Chat:{people:Object.fromEntries(keys.map(k=>[k,{name:k,role:'Role'}]))},
 G:{time:m=>'time '+m,esc:x=>String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'),face:()=>'',icon:()=>'',bond:k=>bonds[k]??={label:'Open',score:0,history:[]}}
}
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../dist/culture.js'),'utf8')+';this.test=Culture;',ctx)
const c=ctx.test
const fresh=()=>({phase:'play',ev:{},min:550,vip:'open',room:[],alerts:[],chat:{threads:Object.fromEntries(keys.map(k=>[k,[]])),promises:{}}})
const speak=(s,k,text,additional={})=>{s.chat.threads[k].push({mine:true,text,time:s.min,...additional});s.min+=5}
const rate=(s,k)=>c.sync(s).people[k].score
const stable=s=>{c.sync(s);const initial=JSON.stringify(s);for(let i=0;i<4;i++){c.sync(s);c.view(s);c.summary(s);for(const k of keys){c.chip(s,k);c.context(s,k)}}assert.equal(initial,JSON.stringify(s))}
const clear=()=>keys.forEach(k=>delete bonds[k])
{
 const s=fresh()
 assert.equal(rate(s,'camila'),50)
 assert(!c.view(s).includes('undefined'))
 assert.match(c.context(s,'camila'),/Trust open/)
 assert.equal(c.chip(s,'__proto__'),'')
 assert.match(c.view(s),/cu-advice/)
 s.independent=true
 assert(!c.view(s).includes('cu-advice'))
 s.independent=false
 assert.match(c.chip(s,'camila'),/data-a="team"/)
 stable(s)
 speak(s,'camila','What about the customer complaint on mobile?')
 const n=rate(s,'camila')
 assert(n>50)
 speak(s,'camila','What about the customer complaint on mobile?')
 assert.equal(rate(s,'camila'),n)
 assert.equal(rate(s,'val'),50)
 speak(s,'camila','You idiot! <img src=x>')
 const low=rate(s,'camila')
 assert(low<50)
 assert(!c.view(s).includes('<img'))
 speak(s,'camila','I am sorry. I was wrong and I will fix my response.')
 assert(rate(s,'camila')>low)
 stable(s)
}
{
 const s=fresh()
 s.vip='promised'
 s.room.push({code:'promised',a:'vanessa',b:'sofia',time:s.min})
 assert(rate(s,'sofia')<50)
 assert(rate(s,'daniel')<50)
 s.vip='repaired'
 s.room.unshift({code:'repaired',a:'vanessa',b:'sofia',time:555})
 assert(rate(s,'sofia')>40)
 assert(rate(s,'sofia')<50)
 stable(s)
}
{
 const s=fresh()
 speak(s,'daniel','Can the support team verify one ticket and one charge after the mobile checkout test?',{peer:'camila',group:true})
 s.room.push({code:'custom',time:550,pm:s.chat.threads.daniel[0].text,a:'camila',b:'daniel'})
 assert.equal(rate(s,'daniel'),60)
 assert.equal(rate(s,'camila'),60)
 assert.equal(c.carry(s).seed.daniel,3)
 const next=fresh();next.culture=c.carry(s)
 assert.equal(rate(next,'daniel'),53)
 assert(!JSON.stringify(next.culture).includes('one ticket and one charge'))
 stable(next)
}
{
 const s=fresh()
 s.alerts.push({k:'camila',time:550,due:630,state:'waiting'})
 assert.equal(rate(s,'camila'),50)
 assert(s.culture.people.camila.waiting)
 s.alerts[0].state='acknowledged'
 assert.equal(rate(s,'camila'),50)
 speak(s,'camila','Tell the buyer to try again')
 s.alerts[0].state='unsafe'
 s.alerts[0].message=s.chat.threads.camila[0].text
 bonds.camila.history.push({delta:-1,detail:'Risky direction on the 9:10 request.',time:s.min})
 const low=rate(s,'camila')
 assert(low<50)
 assert.equal(s.culture.people.camila.mood,'Pushing back')
 speak(s,'camila','Check the order and payment first')
 s.alerts[0].state='repaired';s.alerts[0].message=s.chat.threads.camila[1].text
 assert(rate(s,'camila')>low)
 assert.equal(rate(s,'camila'),45)
 clear();stable(s)
}
{
 const s=fresh()
 s.alerts.push({k:'marcus',time:650,due:695,state:'missed'})
 s.min=700
 assert.equal(rate(s,'marcus'),40)
 s.alerts[0].state='repaired'
 assert.equal(rate(s,'marcus'),45)
 s.alerts[0].state='answered';s.alerts[0].message='Check the ledger first.'
 assert.equal(rate(s,'marcus'),57)
 stable(s)
}
{
 const s=fresh()
 s.plan={order:['pay','care','custom1'],custom:{custom1:{effect:'pilot',days:2,tradeoff:'Delay pricing'}},sources:['tech'],owner:'daniel',handoff:'clarify',reply:'loss',friday:'stop'}
 s.ev={ledger:{},tech:{}}
 assert.equal(rate(s,'daniel'),50)
 s.phase='done'
 assert(rate(s,'daniel')>60)
 assert(rate(s,'camila')>=60)
 assert(rate(s,'marcus')>50)
 assert.equal(s.culture.people.val.mood,'Encouraged')
 s.plan.custom.custom1.days=1
 c.sync(s)
 assert(s.culture.people.val.score>50)
 assert.equal(s.culture.people.val.mood,'Concerned')
 assert(!c.view(s).includes('data-a="contact"'))
 assert.match(c.summary(s),/data-a="team"/)
 stable(s)
}
{
 const s=fresh()
 s.variant=1;s.phase='done';s.independent=true
 s.plan={order:['pilot','care'],handoff:'clarify',reply:'ask',friday:'stop'}
 const premature=rate(s,'val')
 s.plan.friday='reconcile'
 assert(rate(s,'val')>premature)
 const right=rate(s,'val')
 s.plan.order.push('count')
 assert(rate(s,'val')<right)
 s.plan.friday='monitor'
 assert.equal(rate(s,'val'),right)
 assert.match(c.view(s),/cu-advice/)
 stable(s)
}
{
 const s=fresh()
 s.relations={daniel:{score:1,label:'Receptive',history:[{time:555,detail:'Daniel appreciated a question about rollout.',delta:1}]}}
 assert.equal(rate(s,'daniel'),52)
 assert.match(c.context(s,'daniel'),/Trust receptive/)
 assert.equal(c.carry(s).seed.daniel,1)
}
{
 clear()
 const s=fresh()
 const social=(kind,message)=>speak(s,'daniel',message,{social:kind})
 social('smalltalk','How did your weekend road test go?')
 social('absurd','Why would a pineapple roll back a mobile checkout?')
 social('personal','I failed my driving test and feel awful.')
 social('unclear','test test what? 0000 checkout????')
 social('reaction','What about the weird bug in my salad?')
 social('repair','Sorry I did not reply right away.')
 s.relations={daniel:{score:1,label:'Receptive',history:[{time:555,detail:'Daniel appreciated the greeting.',delta:1}]}}
 assert.equal(rate(s,'daniel'),50)
 assert.equal(s.culture.people.daniel.rows.length,0)
 speak(s,'daniel','What about the mobile checkout failure on an older phone?')
 assert.equal(rate(s,'daniel'),55)
 assert.deepEqual(Array.from(s.culture.people.daniel.rows,r=>r.id),['ask'])
 stable(s)
}
for(const social of ['hostile','boundary']){
 clear()
 const s=fresh()
 const message=social==='hostile'?'You are a clown.':'Send me personal photos.'
 speak(s,'val',message,{social})
 s.relations={val:{score:-1,label:'Skeptical',history:[{time:555,detail:'Val pushed back on this request.',delta:-1}]}}
 const n=rate(s,'val')
 assert.equal(n,social==='hostile'?34:38)
 assert.equal(s.culture.people.val.mood,'Uneasy')
 if(social==='boundary')assert.match(s.culture.people.val.comment,/privacy/)
 speak(s,'val',message,{social});assert.equal(rate(s,'val'),n)
 speak(s,'val','Sorry about that.',{social:'repair'})
 assert.equal(rate(s,'val'),n+8)
 assert.match(s.culture.people.val.comment,/apology/)
 speak(s,'val','Sorry about that.',{social:'repair'})
 assert.equal(rate(s,'val'),n+8)
 speak(s,'val',message,{social});assert.equal(rate(s,'val'),n+8)
 assert(!s.culture.people.val.comment.includes('apology'))
 assert.equal(rate(s,'camila'),50)
 stable(s)
}
console.log('Culture checks passed · neutral social conversations, hostility, personal boundaries, repeated messages, repair, VIP correction, group discussions, carry, alerts, distinct mood, rapport and submitted decisions')
