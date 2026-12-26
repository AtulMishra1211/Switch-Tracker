// The cloud build loads this after the local planner.
const {url:projectUrl,key:clientKey}=window.achieversConfig
const db=window.supabase.createClient(projectUrl,clientKey)
const statusBar=document.createElement('div')
statusBar.className='wrap cloudbar'
$('header').after(statusBar)
let account=null, rows={}, dirty=false, writing=false, epoch=0, conflict=false, loading=false
function status(message){
 statusBar.setAttribute?.('role','status')
 statusBar.setAttribute?.('data-mode',dirty||message.includes('failed')?'alert':account?'ready':'local')
 statusBar.innerHTML='<span>'+esc(message)+'</span>'
 if(writing&&!conflict&&message.startsWith('Saving'))return
 if(dirty){
  statusBar.innerHTML+=btn('backup','Download draft','link')+btn('discard','Reload shared version','link')
  if(!conflict)statusBar.innerHTML+=btn('retry','Retry','link')
 }else if(account){
  statusBar.innerHTML+=btn('refresh','Refresh','link')+btn('logout','Sign out','link')
 }else{
  statusBar.innerHTML+=btn('login','Sign in to sync','link')
 }
}
// Keep a failed write separate from local-only plans. Re-check the server
// revision before retrying, including when a response was lost after commit.
const draftKey=()=>['achievers.pending',projectUrl,account.id||account.email,user].join(':')
function forgetDraft(){
 try{localStorage.removeItem(draftKey())}catch{}
}
function recoverDraft(){
 let draft
 try{draft=JSON.parse(localStorage.getItem(draftKey()))}catch{return false}
 if(!draft||!validPlan(draft.plan))return false
 const remote=rows[user]
 if(equivalent(remote.plan,draft.plan)){forgetDraft();return false}
 dirty=true
 conflict=remote.revision!==draft.revision
 plan=draft.plan
 render()
 status(conflict?'Another edit was saved. Download your draft before reloading.':'Unsynced draft recovered. Retry to share it.')
 return true
}
function equivalent(a,b){
 const canonical=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)
  ?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
 return canonical(a)===canonical(b)
}
function validPlan(p){
 if(p?.jobs!==undefined&&(!Array.isArray(p.jobs)||!p.jobs.every(validJob)||
  new Set(p.jobs.map(j=>j.id)).size!==p.jobs.length))return false
 if(p?.contestLog!=null&&(typeof p.contestLog!=='object'||Array.isArray(p.contestLog)||
  !Object.entries(p.contestLog).every(([id,day])=>byContestId(id)&&typeof day==='string'&&/^\d{4}-\d\d-\d\d$/.test(day))))return false
 if(!p||!Number.isInteger(p.goal)||p.goal<1||p.goal>999||!Array.isArray(p.topics)||
   !p.topics.length||!p.topics.every(t=>typeof t==='string'&&t.length>0)||
   !Array.isArray(p.items))return false
 return p.items.every(i=>i&&typeof i.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(i.id)&&
  typeof i.title==='string'&&typeof i.notes==='string'&&typeof i.date==='string'&&typeof i.time==='string'&&
  (!i.date||/^\d{4}-\d{2}-\d{2}$/.test(i.date))&&(!i.time||/^\d\d:\d\d$/.test(i.time))&&
  (i.kind==='Task'?p.topics.includes(i.topic):events.includes(i.kind)&&i.date&&i.time&&
   /^\d+$/.test(String(i.lead))))
}
function current(){
 const value=rows[user].plan
 return value?structuredClone(value):fresh(user)
}
function leave(){
 epoch++;account=null;rows={};dirty=writing=loading=conflict=false
 plan=read();navigate('Today');status('Local only')
}
async function pull(session,manual=false){
 if(!session||loading||dirty||writing||dialog.open)return
 loading=true
 const ticket=epoch
 try{
  const {data,error}=await db.from('achievers_plans').select('profile,plan,revision')
  if(ticket!==epoch||dialog.open)return
  if(error)throw Error('Sync unavailable. Check your connection and database setup.')
  if(!data||data.length!==2){
   leave()
   status('Local only · This account needs access in achievers_members.')
   return
  }
  const next=Object.fromEntries(data.map(r=>[r.profile,r]))
  for(const name of ['Atul','Ritika']){
   if(!next[name]||(next[name].plan!==null&&!validPlan(next[name].plan)))throw Error('Shared plan is invalid. Sync stopped.')
  }
  const changed=!account||rows[user]?.revision!==next[user].revision
  rows=next;account=session
  if(changed){plan=current();render()}
  if(recoverDraft())return
  status('Shared · '+account.email)
  if(manual)toast('Shared plans refreshed')
  offerImport()
 }catch(err){
  if(ticket!==epoch)return
  status((account?'Refresh failed · ':'Local only · ')+err.message)
 }finally{if(ticket===epoch)loading=false}
}
function offerImport(){
 if(!account||dirty||rows[user].plan!==null)return
 status('Shared · '+user+' has no saved cloud plan yet')
 if(localStorage.getItem(key()))statusBar.innerHTML+=btn('import','Import local plan','link')
}
async function push(){
 if(!account||writing||conflict)return
 const name=user, ticket=++epoch, snapshot=structuredClone(plan)
 loading=false;dirty=writing=true;status('Saving shared changes…')
 let preserved=false
 try{
  if(!validPlan(snapshot))throw Error('Invalid plan')
  try{
   localStorage.setItem(draftKey(),JSON.stringify({revision:rows[name].revision,plan:snapshot}))
   preserved=true
  }catch{}
  const {data,error}=await db.from('achievers_plans').update({plan:snapshot})
   .eq('profile',name).eq('revision',rows[name].revision).select('revision')
  if(ticket!==epoch)return
  if(error)throw error
  if(data?.length!==1){
   const check=await db.from('achievers_plans').select('profile,plan,revision')
   if(ticket!==epoch)return
   if(check.error)throw check.error
   const latest=check.data?.find(r=>r.profile===name)
   if(latest&&equivalent(latest.plan,snapshot)){
    rows[name]=latest;forgetDraft();dirty=false;status('Synced · '+account.email)
    return
   }
   conflict=true
   status('Shared plan changed or access was removed. Save a draft before reloading.')
   return
  }
  rows[name]={profile:name,plan:snapshot,revision:data[0].revision}
  forgetDraft()
  dirty=false;status('Synced · '+account.email)
 }catch{
  if(ticket===epoch)status(preserved?'Draft saved on device · Sync failed':'Unsaved changes · Keep this tab open and retry')
 }finally{if(ticket===epoch)writing=false}
}
window.syncPlan={get active(){return !!account},current,push}
function login(){
 form('Sign in to shared plans',
  '<p class="note">Use your Achievers account. Both members can edit both profiles. Local data stays separate until imported.</p>'+
  '<label>Email<input type="email" autocomplete="username" name="email" required></label>'+
  '<label>Password<input type="password" autocomplete="current-password" name="password" required></label>',async fields=>{
   dialog.close();status('Signing in…')
   try{
    const {data,error}=await db.auth.signInWithPassword(fields)
    if(error)throw error
    await pull(data.user)
   }catch{status('Sign-in failed. Check your account and connection.')}
  },false,'Sign in')
}
document.addEventListener('click',async e=>{
 const action=e.target.closest('[data-act]')?.dataset.act
 if(!action)return
 if(dirty&&!['retry','discard','backup','close','ics'].includes(action.split(':')[0])){
  e.stopImmediatePropagation();toast(writing?'Saving…':'Resolve the unsaved change first');return
 }
 if(action.startsWith('user:')&&account)setTimeout(()=>{if(account&&!dirty&&!recoverDraft()){status('Shared · '+account.email);offerImport()}},0)
 if(action==='login')login()
 if(action==='refresh')await pull(account,true)
 if(action==='logout'){
  leave();await db.auth.signOut({scope:'local'})
 }
 if(action==='retry')await push()
 if(action==='discard'&&!writing&&confirm('Discard the unsaved draft and reload both shared plans?')){
  const session=account;forgetDraft();leave();await pull(session,true)
 }
 if(action==='backup'){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([JSON.stringify(plan,null,2)],{type:'application/json'}))
  a.download=user+'-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 if(action==='import'&&account&&rows[user].plan===null&&confirm('Upload this browser’s local '+user+' plan to both accounts?')){
  plan=read();render();await push()
 }
},true)
window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=true}})
db.auth.onAuthStateChange((event,session)=>{
 if(!session){if(account)leave();return}
 if(account&&account.id!==session.user.id)leave()
 if(!account)setTimeout(()=>pull(session.user),0)
})
status('Local only')
setInterval(()=>{if(account&&!document.hidden)pull(account)},25000)
window.addEventListener('focus',()=>{if(account)pull(account)})
window.addEventListener('online',()=>{if(account){if(dirty&&!conflict)push();else pull(account)}})
