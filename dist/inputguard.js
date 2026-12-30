// Narrow authored input checks. This does not grade business reasoning or ask
// a model to decide conduct. Only categories and counts are retained.
const InputGuard=(()=>{
'use strict'
const LIMIT=3,MAX_EVENTS=12
const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const clean=v=>typeof v==='string'?v.normalize('NFKC').replace(/[\u0000-\u001f\u007f]/g,' ').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/\s+/g,' ').trim():''
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const recipientKey=v=>typeof v==='string'&&/^[a-z][a-z0-9_-]{0,35}$/.test(v)?v:'team'
const event=v=>object(v)&&v.category==='direct-insult'&&Number.isInteger(v.warning)&&v.warning>=1&&v.warning<=LIMIT
function init(s){
 if(!object(s))return null
 const candidates=[s.inputGuard,s.career?.inputGuard].filter(object)
 const n=candidates.reduce((m,v)=>Math.max(m,Number.isInteger(v.strikes)?Math.max(0,Math.min(LIMIT,v.strikes)):0),0)
 const latest=candidates.at(-1)||{}
 const events=candidates.flatMap(v=>Array.isArray(v.events)?v.events:[]).filter(event).map(v=>({category:'direct-insult',warning:v.warning,recipient:recipientKey(v.recipient)}))
 const unique=events.filter((v,i,a)=>a.findIndex(x=>x.warning===v.warning)===i).slice(-MAX_EVENTS)
 const ledger={version:1,strikes:n,ended:n>=LIMIT||candidates.some(v=>v.ended===true),events:unique,redirects:Math.max(0,Math.min(999,Number.isInteger(latest.redirects)?latest.redirects:0)),last:['nonsense','warning','ended'].includes(latest.last)?latest.last:''}
 if(ledger.ended){ledger.strikes=LIMIT;ledger.last='ended'}
 if(object(s.career)){s.career.inputGuard=ledger;if(Object.hasOwn(s,'inputGuard'))delete s.inputGuard}
 else s.inputGuard=ledger
 return ledger
}
function nonsensical(value){
 const t=clean(value).toLowerCase()
 if(!t)return false
 const bare=t.replace(/[.!?,;:_\-\s]/g,'')
 if(/^([a-z])\1{5,}$/.test(bare))return true
 if(/^(?:(?:asdf(?:ghjkl)?|qwerty(?:uiop)?|zxcv(?:bnm)?|qazwsx|plmokn|blablabla))+$/.test(bare))return true
 return /^(banana|potato|blah)(?:[\s.!?,;:_-]+\1){1,}[.!?\s]*$/.test(t)
}
function isReportOrRepair(t,kind,at){
 if(/^hr(?:$|[-_\s])|^human[-_\s]?resources$/i.test(kind))return true
 const clause=value=>value.toLowerCase().split(/[.!?;]|\b(?:but|however|anyway)\b/).at(-1)
 const quoted=/"[^"]*"|(?:^|[\s([{])'[^']*'(?=$|[\s)\]},.!?])/g
 for(const q of t.matchAll(quoted)){
  if(at<q.index||at>=q.index+q[0].length)continue
  const before=clause(t.slice(0,q.index)),after=t.slice(q.index+q[0].length).toLowerCase().split(/[.!?;]/)[0].slice(0,180)
  if(/\b(?:said|says|say|told|called|wrote|quoted?|meaning|interpret|report|message|transcript|screenshot|log)\b/.test(before))return true
  if(/^\s*(?:was|is|were|are)\b/.test(after)&&/\b(?:said|says|told|written|wrote|sent|called|quote|reported|message|transcript)\b/.test(after))return true
 }
 const prefix=clause(t.slice(0,at))
 // Reports, quotations, apologies and instructions not to use an insult are
 // different from directing that insult at the recipient.
 if(/\b(?:said|says|told me|called me|wrote|quoted?|message (?:read|says))\s*[:,"']?\s*$/.test(prefix))return true
 if(/^(?:\s*i\s+(?:want|need|would like)\s+to\s+report\b|\s*i(?: am|'m) reporting\b)/.test(prefix))return true
 if(/\b(?:what does|what is the meaning of|how should i interpret|how do i report)\s*["']?\s*$/.test(prefix))return true
 if(/\b(?:sorry for|apologi[sz]e(?:d)? for)\s+(?:saying|calling|telling|writing)\b/.test(prefix))return true
 if(/\bsorry i (?:said|called|told|wrote)\b/.test(prefix))return true
 if(/\b(?:do not|don't|never|stop|should not|shouldn't)\s+(?:say|saying|call|calling|tell|telling|write|writing|send|sending|use|using)\b/.test(prefix))return true
 if(/\b(?:i|we)\s+(?:will not|won't|would not|wouldn't|did not|didn't|do not|don't|never)\s+(?:say|call|tell|write|send)\b/.test(prefix))return true
 return /\b(?:do not|don't|never|would not|wouldn't)\s+(?:think|believe)(?:\s+that)?\s*$/.test(prefix)
}
function directInsult(value,kind=''){
 const t=clean(value)
 const terms='(?:idiot|moron|asshole|arsehole|bitch|bastard|motherfucker|fuckwit|worthless|useless|stupid|dumb|incompetent)'
 const target=new RegExp('\\b(?:fuck\\s*(?:you|u)\\b|go\\s+fuck\\s+yourself\\b|fuck\\s+off\\b|shut\\s+(?:the\\s+fuck\\s+)?up\\b|(?:you|u)(?:\\s+all)?\\s+(?:(?:are|r)\\s+|[\\x27]re\\s+)?(?:a\\s+|an\\s+|the\\s+)?(?:fucking\\s+|utterly\\s+|completely\\s+)?'+terms+'\\b|you[\\x27]re\\s+(?:a\\s+|an\\s+)?(?:fucking\\s+)?'+terms+'\\b)','gi')
 return [...t.matchAll(target)].some(match=>!isReportOrRepair(t,kind,match.index))
}
function response(ledger,category){
 const ended=ledger.ended
 if(category==='nonsense'){
  const lines=['Our roadmap briefly turned into fruit salad. Try one clear question about the customer, evidence, team or next decision.','That sentence has escaped the meeting room. Bring it back with one clear question about the task.','Rae checks the keyboard: all keys present, meaning still missing. Try a short PM question or use a suggested answer.']
  const body=lines[(Math.max(1,ledger.redirects)-1)%lines.length]
  return {blocked:true,category,warning:0,ended:false,title:'Rae · let’s try that again',notice:body,body}
 }
 const n=ledger.strikes
 const body=ended?'Joshune · HR warning 3 of 3: this is the third direct insult. Marcus Cole, CEO: “We gave you clear warnings and a chance to change. Your employment at Afterglow ends now.”':n===2?'Joshune · HR warning 2 of 3. This is your final warning. Rephrase the message respectfully. One more direct insult will end your employment.':'Joshune · HR warning 1 of 3. Direct insults cross our workplace conduct boundary. Rephrase the message respectfully. A third direct insult will end your employment.'
 return {blocked:true,category:'direct-insult',warning:n,ended,title:ended?'Game over · Marcus ends your employment':'HR warning · '+n+' of '+LIMIT,notice:body,body}
}
function inspect(s,value,options={}){
 if(!object(s))return false
 if(ended(s))return response(init(s),'direct-insult')
 const kind=clean(options.kind||'').toLowerCase()
 if(/^hr(?:$|[-_\s])|^human[-_\s]?resources$/i.test(kind))return false
 const insult=directInsult(value,kind),nonsense=nonsensical(value)
 if(!insult&&!nonsense)return false
 const ledger=init(s)
 if(insult){
  ledger.strikes=Math.min(LIMIT,ledger.strikes+1);ledger.ended=ledger.strikes===LIMIT;ledger.last=ledger.ended?'ended':'warning'
  ledger.events.push({category:'direct-insult',warning:ledger.strikes,recipient:recipientKey(options.recipient)})
  ledger.events=ledger.events.slice(-MAX_EVENTS)
  return response(ledger,'direct-insult')
 }
 if(nonsense){ledger.redirects=Math.min(999,ledger.redirects+1);ledger.last='nonsense';return response(ledger,'nonsense')}
 return false
}
function ended(s){return !!(s?.career?.inputGuard?.ended||s?.inputGuard?.ended||s?.career?.inputGuard?.strikes>=LIMIT||s?.inputGuard?.strikes>=LIMIT)}
function view(s){
 const ledger=init(s)
 if(!ledger||!ledger.last)return ''
 const r=response(ledger,ledger.last==='nonsense'?'nonsense':'direct-insult')
 return '<section class="cr-inset input-guard" role="status"><div class="eyebrow">'+(r.ended?'Marcus Cole · CEO':r.category==='nonsense'?'Rae · mentor':'Joshune · HR')+'</div><h2>'+esc(r.title)+'</h2><p>'+esc(r.body)+'</p></section>'
}
return {init,inspect,nonsensical,ended,view}
})()
