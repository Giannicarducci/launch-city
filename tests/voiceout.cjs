// Exercise browser speech lifecycle and radio gain without a microphone or speaker.
'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const local={lang:'en-US',name:'Samantha',localService:true}
const remote={...local,localService:false}
const utterances=[],timers=new Map(),classes=new Set(),gains=[]
let voices=[remote,local],seq=0,canceled=0
const synth={
 getVoices:()=>voices,
 speak(u){utterances.push(u)},
 cancel(){canceled++;utterances.at(-1)?.onerror()}
}
const context={
 document:{body:{classList:{add:s=>classes.add(s),remove:s=>classes.delete(s)}}},
 G:{toast(){}},SpeechSynthesisUtterance:class{constructor(text){this.text=text}},speechSynthesis:synth,
 setTimeout(fn){timers.set(++seq,fn);return seq},clearTimeout(id){timers.delete(id)},
 setInterval(){},clearInterval(){},
 AudioContext:class{
  currentTime=1
  resume(){}
  createOscillator(){return {frequency:{exponentialRampToValueAtTime(){}},start(){},stop(){},connect(){}}}
  createGain(){
   const gain={setValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){},
    exponentialRampToValueAtTime(){},linearRampToValueAtTime(target){this.value=target}}
   gains.push(gain)
   return {gain,connect(){},disconnect(){}}
  }
 }
}
context.window=context
vm.createContext(context)
for(const script of ['ui','flow'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist/'+script+'.js'),'utf8'),context)
const {Flow,radio}=vm.runInContext('({Flow,radio})',context)
function tick(){
 assert.equal(timers.size,1)
 const [[id,fn]]=timers
 timers.delete(id);fn()
}
function play(text='Go ahead.',force=false){
 const results=[]
 Flow.say('camila',text,force,ok=>results.push(ok))
 return results
}
const finished=play('VIP check · PM')
const one=utterances.at(-1)
assert.equal(one.voice,local)
assert.equal(one.text,'V I P check ,  P M')
one.onstart()
assert(classes.has('fc-talking'))
one.onend();one.onerror();one.onstart()
assert.deepEqual(finished,[true])
assert.equal(classes.size+timers.size,0)

const replaced=play(),prior=utterances.at(-1)
const stopped=play(),next=utterances.at(-1)
next.onstart();prior.onend()
assert.deepEqual(replaced,[false])
assert(classes.has('fc-talking'))
Flow.hush();Flow.hush();next.onend()
assert.deepEqual(stopped,[false])
assert.equal(classes.size+timers.size,0)
const errored=play()
utterances.at(-1).onerror()
assert.deepEqual(errored,[false])
for(const started of [false,true]){
 const lost=play(),u=utterances.at(-1)
 const before=canceled
 if(started)u.onstart()
 tick();u.onend()
 assert.deepEqual(lost,[false])
 assert.equal(canceled,before+1)
 assert.equal(classes.size+timers.size,0)
}

const count=utterances.length
Flow.audioSettings({voice:false})
assert.deepEqual(play(),[false])
assert.deepEqual(play(''),[false])
assert.equal(utterances.length,count)
const forced=play('Replay',true)
utterances.at(-1).onend()
assert.deepEqual(forced,[true])
Flow.audioSettings({})
context.speechSynthesis=null
assert.deepEqual(play(),[false])
context.speechSynthesis={...synth,speak(){throw Error('blocked')}}
assert.deepEqual(play(),[false])
context.speechSynthesis=synth
voices=[remote,{...local,lang:'es-MX'}]
const absent=play()
tick()
assert.deepEqual(absent,[false])
assert.equal(utterances.length,count+1)
const waiting=play()
Flow.hush()
assert.deepEqual(waiting,[false])
assert.equal(timers.size,0)
const deferred=play()
voices=[local]
tick();utterances.at(-1).onend()
assert.deepEqual(deferred,[true])
assert.equal(timers.size,0)

const calls=[],thread=[{text:'How can I help?',time:600}]
const state={page:'call',phase:'play',contact:'sofia',chat:{threads:{sofia:thread}}}
context.Mic={answer(k,text){calls.push([k,text]);return true}}
const lastCount=utterances.length
Flow.sync(state,'game',{});Flow.sync(state,'game',{})
assert.deepEqual(calls,[['sofia','How can I help?']])
assert.equal(utterances.length,lastCount)
context.Mic.answer=()=>false
thread.push({text:'Noon.',time:605})
Flow.sync(state,'game',{})
assert.equal(utterances.at(-1).text,'Noon.')
Flow.sync({page:'trace',phase:'play',ev:{}},'game',{})
assert.match(utterances.at(-1).text,/dashboard/)
Flow.sync(state,'menu',{})
assert.equal(timers.size,0)

radio.duck(true)
radio.toggle()
assert.equal(gains[0].value,0)
radio.duck(false)
assert.equal(gains[0].value,.24)
radio.duck(true)
assert.equal(gains[0].value,0)
assert.equal(radio.on,true)
const newBus=gains.length
radio.skip()
assert.equal(gains[newBus].value,0)
radio.duck(false)
assert.equal(gains[newBus].value,.24)
radio.toggle();radio.duck(true);radio.duck(false)
assert.equal(radio.on,false)
console.log('Voice output passed · local voices, turn handoff, recovery, cancellation, radio ducking')
