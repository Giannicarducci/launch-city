// Only imported on the two official Launch City origins, never in a downloaded game.
import {initializeApp} from 'firebase/app'
import {initializeAuth, browserSessionPersistence, browserPopupRedirectResolver, GoogleAuthProvider, signInWithPopup, signOut} from 'firebase/auth'
import {getDatabase, ref, onValue, runTransaction, serverTimestamp} from 'firebase/database'

export async function connect(){
 const r=await fetch('/__/firebase/init.json',{cache:'no-store',credentials:'omit'})
 if(!r.ok)throw Error('unavailable')
 const cfg=await r.json()
 if(cfg.projectId!=='launch-city'||String(cfg.messagingSenderId)!=='197933898224'||cfg.authDomain!=='launch-city.firebaseapp.com'||!cfg.apiKey)throw Error('project')
 cfg.databaseURL ||= 'https://launch-city-default-rtdb.firebaseio.com'
 if(!/^https:\/\/launch-city(?:-default-rtdb)?(?:\.firebaseio\.com|\.[a-z0-9-]+\.firebasedatabase\.app)\/?$/.test(cfg.databaseURL))throw Error('database')
 const app=initializeApp(cfg)
 const auth=initializeAuth(app,{persistence:browserSessionPersistence,popupRedirectResolver:browserPopupRedirectResolver})
 const db=getDatabase(app)
 await auth.authStateReady()
 const provider=new GoogleAuthProvider()
 provider.setCustomParameters({prompt:'select_account'})
 return {
  user:()=>auth.currentUser,
  login:async()=>(await signInWithPopup(auth,provider)).user,
  logout:()=>signOut(auth),
  ...storage(db,auth)
 }
}

export function storage(db,auth){
 const own=uid=>{
  if(!uid||auth.currentUser?.uid!==uid)throw Error('account')
  return ref(db,'careers/'+uid)
 }
 return {
  watch:(uid,receive,error)=>onValue(own(uid),snap=>{
   if(auth.currentUser?.uid===uid)receive(snap.val())
  },err=>{if(auth.currentUser?.uid===uid)error(err)}),
  async write(uid,expected,payload){
   const result=await runTransaction(own(uid),now=>{
    if(auth.currentUser?.uid!==uid||(now?.revision??0)!==expected)return
    return {revision:expected+1,payload,updatedAt:serverTimestamp()}
   },{applyLocally:false})
   if(!result.committed)throw Error('conflict')
   return result.snapshot.val()
  }
 }
}
