const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const table=['Atul','Ritika'].map(profile=>({profile,plan:null,revision:0}))
let allowed=false,failed=false
const mock={
 auth:{onAuthStateChange(){}},
 from(name){
  assert.equal(name,'achievers_plans')
  const filters={}
  let patch
  return {
   update(body){patch=body;return this},
   eq(field,value){filters[field]=value;return this},
   async select(){
    if(failed)return {error:Error('Offline')}
    if(!allowed)return {data:[]}
    if(!patch)return {data:structuredClone(table)}
    const row=table.find(r=>r.profile===filters.profile&&r.revision===filters.revision)
    if(!row)return {data:[]}
    row.plan=structuredClone(patch.plan)
    return {data:[{revision:++row.revision}]}
   }
  }
 }
}
function phone(){
 const elements={},store=new Map()
 const ctx=vm.createContext({
  document:{querySelector:q=>elements[q]??={close(){},showModal(){},after(){}},createElement:()=>({}),addEventListener(){}},
  window:{addEventListener(){},achieversConfig:{url:'https://test.invalid'},supabase:{createClient:()=>mock},scrollTo(){}},
  navigator:{},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
  structuredClone,crypto,URL,setTimeout(){},clearTimeout(){},setInterval(){}
 })
 for(const file of ['app','cloud'])vm.runInContext(fs.readFileSync('public/'+file+'.js','utf8'),ctx)
 return s=>vm.runInContext(s,ctx)
}
async function test(){
 const a=phone(),b=phone()
 const login='pull({email:"test@example.org"})'
 await a(login);assert.equal(a('window.syncPlan.active'),false)
 allowed=true
 await a(login);await b(login)
 await a('plan.goal=30;push()')
 assert.equal(table[0].plan.goal,30)
 assert.equal(a('read().goal'),10)
 await b('plan.goal=40;push()')
 assert.equal(b('conflict'),true)
 assert.equal(table[0].plan.goal,30)
 b('leave()');await b(login)
 assert.equal(b('plan.goal'),40)
 assert.equal(b('dirty&&conflict'),true)
 b('forgetDraft();leave()');await b(login)
 assert.equal(b('plan.goal'),30)
 failed=true
 await b('user="Ritika";plan=current();plan.goal=15;push()')
 assert.equal(b('dirty'),true);assert.equal(table[1].revision,0)
 failed=false
 b('leave()');await b(login)
 assert.equal(b('dirty&&!conflict'),true)
 assert.equal(b('plan.goal'),15)
 await b('push()')
 assert.equal(b('localStorage.getItem(draftKey())'),undefined)
 await a(login)
 assert.equal(a('user="Ritika";current().goal'),15)
 assert.equal(a('validPlan({...fresh("Atul"),items:[{id:"<test>"}]})'),false)
 assert.equal(b('equivalent({a:1,b:2},{b:2,a:1})'),true)
 await a('plan.jobs=parseJobs("Demo|Frontend|Remote|||https://example.org/jobs/2|").result;push()')
 await b(login)
 assert.equal(b('jobs()[0].role'),'Frontend')
 assert.equal(b('validPlan({...plan,jobs:[{...jobs()[0],url:"javascript:alert(1)"}]})'),false)
 console.log('Mock Supabase checks passed for membership, two-device edits, conflicts, recovered drafts and retry')
}
test().catch(err=>{console.error(err);process.exitCode=1})
