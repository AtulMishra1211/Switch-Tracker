const $=q=>document.querySelector(q)
const paths={
bag:'M3 7H21V20H3ZM8 7V4H16V7M3 12Q12 16 21 12M12 13V16',
menu:'M3 6H21M3 12H21M3 18H21',
home:'M3 10L12 3 21 10V21H15V14H9V21H3Z',
map:'M3 5L9 3 15 6 21 4V19L15 21 9 18 3 20ZM9 3V18M15 6V21',
calendar:'M3 5H21V21H3ZM7 3V7M17 3V7M3 10H21M8 14H9M14 14H15M8 17H9',
bell:'M18 9A6 6 0 0 0 6 9Q6 15 3 17H21Q18 15 18 9M10 20Q12 23 14 20',
plus:'M12 4V20M4 12H20',right:'M9 5L16 12 9 19',left:'M15 5L8 12 15 19',arrow:'M4 12H20M13 5L20 12 13 19',
target:'M20 12A8 8 0 1 1 12 4M16 12A4 4 0 1 1 12 8M12 12L21 3M17 3V7H21',
clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14',
check:'M4 12L10 18 20 6',close:'M6 6L18 18M18 6L6 18',edit:'M4 16L17 3 21 7 8 20 3 21ZM14 6L18 10',
code:'M7 7L2 12 7 17M17 7L22 12 17 17M14 4L10 20',layers:'M2 7L12 2 22 7 12 12ZM2 12L12 17 22 12M2 17L12 22 22 17',
book:'M12 6Q7 3 2 5V19Q7 17 12 20Q17 17 22 19V5Q17 3 12 6V20',list:'M9 6H21M9 12H21M9 18H21M3 6H4M3 12H4M3 18H4'}
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[n]+'"/></svg>'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(act,label,style='',title='')=>'<button type="button" data-act="'+act+'" class="'+style+'" '+(/^(user|filter|day):/.test(act)?'aria-pressed="'+/active|selected|chosen/.test(style)+'" ':'')+(title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':'')+'>'+label+'</button>'
const pad=n=>String(n).padStart(2,'0')
const dateKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
const today=()=>dateKey(new Date())
const shift=(day,n)=>{let d=new Date(day+'T12:00');d.setDate(d.getDate()+n);return dateKey(d)}
const fmt=(day,options={weekday:'long',day:'numeric',month:'long'})=>new Date(day+'T12:00').toLocaleDateString('en-GB',options)
const time=t=>new Date('2000-01-01T'+t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
const events=['Assessment','Test','Interview','Contest','Deadline','Other event']
const upcomingTypes=['Assessment','Interview']
const inUpcoming=i=>upcomingTypes.includes(i.kind)
const colors=['#345bd5','#8351c8','#b36715','#168766','#c54265']
const fresh=name=>({goal:10,topics:name==='Atul'?['DSA','System Design','JavaScript','General']:['General'],items:name==='Atul'?[
['Top view of a binary tree','DSA',0],['Watch HLD lecture 4','System Design',0],['Bottom view of a binary tree','DSA',0],['Revise closures and promises','JavaScript',1],['Vertical order traversal','DSA',1],['Review payment webhook idempotency','System Design',2]
].map(([title,topic,n],i)=>({id:'seed'+i,title,topic,date:shift(today(),n),kind:'Task',notes:'',time:''})):[]})
let user=localStorage.getItem('active')==='Ritika'?'Ritika':'Atul'
let page='Today',day=today(),filter='All',topic='',last=today(),timer
const key=()=>'achievers.v1.'+user
function read(){
 const data=localStorage.getItem(key())
 if(data){
  try{
   const stored=JSON.parse(data)
   if(Array.isArray(stored?.topics)&&stored.topics.length&&Array.isArray(stored.items)&&Number.isInteger(stored.goal))return stored
   throw Error('Invalid plan')
  }catch{
   // Preserve the original bytes before replacing an unreadable local plan.
   localStorage.setItem(key()+'.backup.'+Date.now(),data)
   setTimeout(()=>toast('Unreadable plan backed up on this device.'),0)
  }
 }
 const initial=fresh(user)
 localStorage.setItem(key(),JSON.stringify(initial))
 return initial
}
let plan=read()
const tasks=()=>plan.items.filter(i=>i.kind==='Task')
const appointments=()=>plan.items.filter(i=>i.kind!=='Task').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
const pending=()=>appointments().filter(i=>!i.done)
const dialog=$('dialog')
function toast(msg){let el=$('output');el.textContent=msg;el.className='show';clearTimeout(timer);timer=setTimeout(()=>el.className='',3200)}
function save(){
 if(window.syncPlan?.active){
  dialog.close()
  render()
  window.syncPlan.push()
  return true
 }
 try{localStorage.setItem(key(),JSON.stringify(plan))}catch{plan=read();alert('Could not save. Check available browser storage.');return false}
 dialog.close();render();return true
}
function modal(title,content){dialog.innerHTML='<div class="line"><h2 id="dialog-title">'+esc(title)+'</h2>'+btn('close',icon('close'),'','Close')+'</div>'+content;if(!dialog.open)dialog.showModal();dialog.scrollTop=0}
const track=(n,total)=>'<div class="track"><div style="width:'+Math.min(100,100*n/(total||1))+'%"></div></div>'
const tint=c=>'style="color:'+c+';background:'+c+'12"'
function row(i){
 const event=i.kind!=='Task',index=event?4:plan.topics.indexOf(i.topic)%5,c=colors[index]
 const overdue=missed(i)
 const date=i.date?fmt(i.date,{day:'numeric',month:'short',year:'numeric'}):'Unscheduled'
 return '<div class="row">'+btn('check:'+i.id,i.done?icon('check'):'','check '+(i.done?'checked':''),(i.done?'Reopen ':'Complete ')+i.title)+
 (event?'<div class="date" '+tint(c)+'>'+fmt(i.date,{month:'short'})+'<b>'+Number(i.date.slice(-2))+'</b></div>':'<div class="tile" '+tint(c)+'>'+icon(['code','layers','book','list','target'][index])+'</div>')+
 btn('edit:'+i.id,'<span>'+esc(i.title)+'</span><small><span class="pill" '+tint(c)+'>'+esc(event?i.kind:i.topic)+'</span>'+(page!=='Today'?date:'')+(i.time?' '+icon('clock')+time(i.time):'')+(overdue?'<strong class="late">Overdue</strong>':'')+'</small>','grow')+
 (event&&!i.done?btn('alarm:'+i.id,icon('bell'),'more','Add calendar reminder'):'')+btn('edit:'+i.id,icon('edit'),'more','Edit '+i.title)+'</div>'
}
const empty=t=>'<div class="empty muted">'+t+'</div>'
const tabs=arr=>'<div class="tabs">'+arr.map(x=>btn('filter:'+x,x,x===filter?'active':'')).join('')+'</div>'
const monday=d=>shift(d,-((new Date(d+'T12:00').getDay()+6)%7))
const missed=i=>!i.done&&!!i.date&&(i.date<today()||(i.date===today()&&!!i.time&&+startOf(i)<Date.now()))
const earlier=()=>tasks().filter(i=>!i.done&&i.date&&i.date<today())
const shortDate=d=>fmt(d,{month:'short',day:'numeric'})
// Recurrences use UTC to stay fixed to the Indian contest slots when travelling.
const series=[
 {code:'lc',title:'LeetCode Weekly',platform:'LeetCode',weekday:0,utc:'02:30',minutes:90,url:'https://leetcode.com/contest/'},
 {code:'cc',title:'CodeChef Starters',platform:'CodeChef',weekday:3,utc:'14:30',minutes:120,url:'https://www.codechef.com/contests'}
]
const utcDate=ms=>new Date(ms).toISOString().slice(0,10)
function occurrence(rule,utcDay){
 const start=new Date(utcDay+'T'+rule.utc+':00Z')
 if(start.getUTCDay()!==rule.weekday)return null
 const id=rule.code+'-'+utcDay
 return {...rule,id,kind:'Contest',date:dateKey(start),time:pad(start.getHours())+':'+pad(start.getMinutes()),
  start:+start,end:+start+rule.minutes*60000,done:plan.contestLog?.[id]||'',lead:30,notes:rule.url}
}
function byContestId(id){
 const rule=series.find(r=>r.code===id?.slice(0,2))
 if(rule&&/^(lc|cc)-\d{4}-\d\d-\d\d$/.test(id))return occurrence(rule,id.slice(3))
}
function nextSeries(now=Date.now()){
 return series.map(rule=>{
  const date=new Date(now)
  const base=now+((rule.weekday-date.getUTCDay()+7)%7)*86400000
  const item=occurrence(rule,utcDate(base))
  let upcoming=item
  while(upcoming.end<=now||upcoming.done){
   upcoming=occurrence(rule,utcDate(upcoming.start+7*86400000))
  }
  return upcoming
 }).sort((a,b)=>a.start-b.start)
}
function contestsOn(d){
 const midday=Date.parse(d+'T12:00Z')
 if(!Number.isFinite(midday))return []
 return [-1,0,1].flatMap(delta=>{
  const utc=utcDate(midday+delta*86400000)
  return series.map(r=>occurrence(r,utc)).filter(i=>i?.date===d)
 })
}
const dayItems=d=>plan.items.filter(i=>i.date===d).concat(contestsOn(d))
const contestLabel=i=>fmt(i.date,{weekday:'short',day:'numeric',month:'short'})+' · '+time(i.time)
const contestLink=i=>'<a class="openContest" href="'+i.url+'" target="_blank" rel="noopener noreferrer" aria-label="Open '+i.platform+' contests">'+i.title+' <span aria-hidden="true">↗</span></a>'
function weeklyRow(i,check=false){
 const active=Date.now()>=i.start&&Date.now()<i.end&&!i.done
 return '<div class="meet">'+(check?btn('participate:'+i.id,i.done?icon('check'):'','check '+(i.done?'checked':''),(i.done?'Reopen ':'Mark attended ')+i.title):
  '<span class="platform '+i.code+'">'+(i.code==='lc'?icon('code'):'CC')+'</span>')+
  '<div class="meetInfo">'+contestLink(i)+'<small>'+(active?'<b>In progress</b> · ':'')+contestLabel(i)+'</small></div>'+
  btn('weekly:'+i.id,icon('bell'),'more','Weekly reminder for '+i.title)+'</div>'
}
function contestsPanel(){
 return '<section class="card contests"><div class="line"><h2>Weekly contests</h2><small>Every week</small></div>'+
 '<div class="meetList">'+nextSeries().map(i=>weeklyRow(i)).join('')+'</div>'+btn('alerts',icon('bell')+'Set up calendar alerts','wide')+'</section>'
}
function seriesReminder(i){
 const chosen=nextSeries().find(r=>r.code===i.code)
 const first=chosen.start<=Date.now()?occurrence(chosen,utcDate(chosen.start+7*86400000)):chosen
 const params=new URLSearchParams({action:'TEMPLATE',text:i.title,dates:stamp(new Date(first.start))+'/'+stamp(new Date(first.end)),details:i.url,recur:'RRULE:FREQ=WEEKLY',ctz:'Asia/Kolkata'})
 modal('Weekly reminder','<div class="seriesDetail">'+contestLink(i)+'<p>Every '+fmt(i.date,{weekday:'long'})+' · '+time(i.time)+' · '+i.minutes+' min</p><p>Weekly reminders start on '+shortDate(first.date)+'. Times use your device’s time zone.</p><p class="note">The calendar file requests a 30-minute alert. Check the alert when you save it. Google Calendar uses your defaults. Confirm any schedule changes on '+i.platform+'.</p></div>'+
 btn('seriesFile:'+first.id,'Download weekly calendar (.ics)','wide')+'<a class="google" target="_blank" rel="noopener noreferrer" href="https://calendar.google.com/calendar/render?'+esc(params)+'">Add to Google Calendar ↗</a>')
}
function seriesCalendar(i){
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Achievers//Contests//EN','BEGIN:VEVENT',
 'UID:weekly-'+i.code+'@achievers.local','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(new Date(i.start)),
 'DTEND:'+stamp(new Date(i.end)),'RRULE:FREQ=WEEKLY','SUMMARY:'+i.title,'DESCRIPTION:'+i.url,'URL:'+i.url,
 'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+i.title,'TRIGGER:-PT30M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
}
function saveCalendar(ics,filename){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}))
 a.download=filename
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}


function agenda(){
 const future=pending().filter(i=>!missed(i)),late=pending().filter(i=>inUpcoming(i)&&missed(i)).length
 return '<aside class="card agenda"><div class="line"><h2>Next up</h2>'+btn('event',icon('plus'),'soft','Add event')+'</div>'+
 (late?btn('late',icon('clock')+late+' overdue '+(late===1?'event':'events')+icon('right'),'warning'):'')+
 (future.slice(0,3).map(i=>btn('edit:'+i.id,'<span class="date">'+fmt(i.date,{month:'short'})+'<b>'+Number(i.date.slice(-2))+'</b></span><span class="caption">'+esc(i.title)+'<small>'+esc(i.kind)+' · '+time(i.time)+'</small></span>'+icon('right'),'appointment')).join('')||
 '<div class="blank">'+icon('calendar')+'<h3>No upcoming events</h3><p>Add a test, contest or interview to keep track of its deadline.</p>'+btn('event','Schedule an event','link')+'</div>')+'</aside>'
}
let calendarMonth=''
const dayLabel=d=>fmt(d,{weekday:'short',day:'numeric',month:'short',year:'numeric'})
function openCalendar(d=day){
 calendarMonth=d.slice(0,7)+'-01'
 const cursor=new Date(calendarMonth+'T12:00')
 const offset=(cursor.getDay()+6)%7
 const lastDate=new Date(cursor.getFullYear(),cursor.getMonth()+1,0).getDate()
 const names=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(n=>'<small>'+n+'</small>').join('')
 const dates=Array.from({length:lastDate},(_,idx)=>{
  const date=shift(calendarMonth,idx),items=dayItems(date)
  const classes=['calDay',date===day?'chosen':'',date===today()?'current':'',
   items.some(i=>i.code)?'hasContest':items.length?'hasTask':''].join(' ')
  return btn('day:'+date,String(idx+1),classes,dayLabel(date)+(items.length?' · '+items.map(i=>i.title).join(', '):''))
 }).join('')
 const label=fmt(calendarMonth,{month:'long',year:'numeric'})
 modal('Choose a date','<div class="monthHead">'+btn('month:prev',icon('left'),'soft','Previous month')+
 '<strong aria-live="polite">'+label+'</strong>'+btn('month:next',icon('right'),'soft','Next month')+
 '</div><div class="monthGrid">'+names+'<span></span>'.repeat(offset)+dates+'</div>'+
 '<div class="legend"><span>Task or event</span><span>Contest</span></div>'+btn('day:'+today(),'Go to today','wide'))
}
function viewDay(d,focus){
 if(!/^\d{4}-\d\d-\d\d$/.test(d)||d<'1900-01-01'||d>'9999-12-31')return
 day=d;filter='All';dialog.close();render()
 if(focus)document.querySelector('.dateLine [data-act="'+focus+'"]')?.focus?.({preventScroll:true})
}
function hero(n){
 const pct=Math.min(100,Math.round(n/plan.goal*100))
 const target=btn('goal','Weekly goal '+icon('edit'),'goalEdit','Edit weekly goal')
 return '<section class="focus"><div><div class="dayLabel">'+fmt(today(),{weekday:'long',month:'long',day:'numeric'})+'</div><h1>Hey, '+user+'<span>.</span></h1><div class="stats">'+target+'<b>'+n+' <small>/ '+plan.goal+' tasks</small></b></div></div>'+
 btn('goal','<svg class="gauge" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="51" fill="none" stroke="#ffffff29" stroke-width="11"/><circle cx="60" cy="60" r="51" fill="none" stroke="#c8fa82" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+(pct*3.2044)+' 321" transform="rotate(-90 60 60)"/></svg><strong>'+pct+'%</strong>','ring',pct+'% of weekly goal, edit goal')+'</section>'
}
function timelineRow(i){
 const recurring=i.code&&byContestId(i.id)
 const event=i.kind!=='Task'
 const label=event?i.kind:i.topic
 const color=recurring?'#be6a15':event?'#bc426c':colors[plan.topics.indexOf(i.topic)%colors.length]
 const text=recurring?contestLink(recurring):esc(i.title)
 const active=recurring&&i.start<=Date.now()&&Date.now()<i.end
 const status=i.done?'':active?'<b>In progress</b>':!recurring&&missed(i)?'<b class="late">Overdue</b>':''
 const subtitle='<small>'+esc(label)+(recurring?' · '+i.minutes+' min':'')+status+'</small>'
 const content=recurring?'<div class="entryText">'+text+subtitle+'</div>':btn('edit:'+i.id,'<span>'+text+'</span>'+subtitle,'entryText')
 return '<div class="entry'+(i.done?' finished':'')+'" style="--accent:'+color+'"><time>'+(i.time?time(i.time):'Anytime')+'</time>'+content+
 (event&&!i.done?btn((recurring?'weekly:':'alarm:')+i.id,icon('bell'),'more','Calendar reminder for '+i.title):'')+
 btn((recurring?'participate:':'check:')+i.id,i.done?icon('check'):'','check '+(i.done?'checked':''),(i.done?'Reopen ':'Complete ')+i.title)+'</div>'
}
function bothCalendars(){
 const calendars=nextSeries().map(i=>seriesCalendar(i.start<=Date.now()?occurrence(i,utcDate(i.start+604800000)):i))
 const body=calendars.map(s=>s.slice(s.indexOf('BEGIN:VEVENT'),s.indexOf('END:VCALENDAR'))).join('')
 return calendars[0].split('BEGIN:VEVENT')[0]+body+'END:VCALENDAR\r\n'
}


function home(){
 const start=monday(today()),end=shift(start,7)
 const n=tasks().filter(i=>i.done>=start&&i.done<end).length
 const due=dayItems(day).sort((a,b)=>(a.time||'zz').localeCompare(b.time||'zz'))
 const done=due.filter(i=>i.done).length
 const visible=due.filter(i=>filter==='All'||(filter==='Completed')===!!i.done)
 const count=earlier().length
 const card=(name,ic,sub)=>btn('page:'+name,'<span class="tile">'+icon(ic)+'</span><span class="caption">'+name+'<small>'+sub+'</small></span>'+icon('arrow'),'shortcut '+name.toLowerCase())
 const heading=day===today()?'Today’s plan':day===shift(today(),1)?'Tomorrow':day===shift(today(),-1)?'Yesterday':'Daily plan'
 return hero(n)+
 '<div class="dashboard"><div class="shortcuts">'+card('Roadmap','map',tasks().length?tasks().filter(i=>i.done).length+' of '+tasks().length+' tasks done':'Plan your prep')+
 card('Upcoming','calendar','Assessments & interviews')+'</div>'+
 '<section class="card daily"><div class="line"><div class="group"><h2>'+heading+'</h2><span class="count">'+done+'/'+due.length+'</span></div>'+
 btn('add',icon('plus')+'Add task','primary')+'</div>'+
 '<div class="line dateLine">'+btn('date',icon('calendar')+dayLabel(day),'picker','Choose date · '+dayLabel(day))+
 '<div class="group dates">'+(day!==today()?btn('today','Today','link'):'')+btn('prev',icon('left'),'more','Previous day')+btn('next',icon('right'),'more','Next day')+'</div></div>'+
 (count&&day===today()?btn('over',icon('clock')+count+' unfinished from earlier days'+icon('right'),'warning'):'')+
 tabs(['All','Pending','Completed'])+(visible.map(timelineRow).join('')||empty(due.length?'No matching tasks.':'Nothing planned yet.'))+
 (!due.length?btn('add',icon('plus')+'Plan this day','wide'):'')+'</section>'+contestsPanel()+agenda()+'</div>'
}
function roadmap(){
 const n=tasks().filter(i=>i.done).length
 return '<div class="line toolbox"><strong>'+n+' of '+tasks().length+' tasks completed</strong>'+btn('topic',icon('plus')+'Add topic','soft')+'</div><div class="stack">'+plan.topics.map((t,k)=>{
 const list=tasks().filter(i=>i.topic===t),done=list.filter(i=>i.done).length
 return '<section class="card"><div class="line"><div class="group"><h2>'+esc(t)+'</h2><span class="count">'+done+'/'+list.length+'</span></div><div class="group">'+btn('topic:'+k,icon('edit'),'more','Edit topic')+btn('new:'+k,icon('plus'),'soft','Add task')+'</div></div><div class="mini">'+track(done,list.length)+'</div>'+(list.map(row).join('')||btn('new:'+k,'Add your first task','wide'))+'</section>'
 }).join('')+'</div>'
}
function upcoming(){
 const relevant=appointments().filter(inUpcoming)
 const list=relevant.filter(i=>filter==='Completed'?i.done:filter==='Overdue'?missed(i):!i.done&&!missed(i)&&(filter==='Upcoming'||filter===i.kind))
 const late=relevant.filter(missed).length
 return '<section class="card page"><div class="line">'+tabs(['Upcoming','Overdue','Completed'])+(late&&filter!=='Overdue'?btn('late',late+' overdue','late'):'')+'</div>'+
 '<div class="types">'+upcomingTypes.map(t=>btn('filter:'+(filter===t?'Upcoming':t),t,filter===t?'active':'')).join('')+'</div>'+
 (list.map(row).join('')||empty('No '+(upcomingTypes.includes(filter)?filter.toLowerCase()+'s':filter.toLowerCase()+' assessments or interviews')+'.'))+btn('event',icon('plus')+'Add event','wide')+'<p class="note">Tap the bell to save a reminder in your phone’s calendar.</p></section>'
}
// Applications are stored inside the selected profile's versioned plan.
const jobFields=['company','role','location','pay','contact','url','applied']
const jobs=()=>plan.jobs||[]
let jobQuery=''
const normal=s=>s.trim().replace(/\s+/g,' ').toLowerCase()
function jobLink(s){
 if(!/^https:\/\//i.test(s))return ''
 try{
  const u=new URL(s)
  if(u.username||u.password||/^(localhost|127\.0\.0\.1)$/i.test(u.hostname))return ''
  return u.href
 }catch{return ''}
}
const jobDate=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00Z').toISOString().slice(0,10)===d
function validJob(j){
 return j&&typeof j.id==='string'&&/^[a-zA-Z0-9-]+$/.test(j.id)&&
  [...jobFields,'notes'].every(k=>typeof j[k]==='string'&&j[k].length<=2000)&&
  !!j.company.trim()&&!!j.role.trim()&&(!j.url||!!jobLink(j.url))&&(!j.applied||jobDate(j.applied))&&jobDate(j.saved)
}
function canonicalJobUrl(value){
 const u=new URL(value)
 for(const k of [...u.searchParams.keys()])if(/^(utm_|gh_src$|ref$|source$)/i.test(k))u.searchParams.delete(k)
 u.searchParams.sort()
 return u.href.replace(/\/$/,'')
}
function sameJob(a,b){
 if(normal(a.company)!==normal(b.company)||normal(a.role)!==normal(b.role))return false
 if(a.url&&b.url)return canonicalJobUrl(a.url)===canonicalJobUrl(b.url)
 return normal(a.location)===normal(b.location)
}
function parseJobs(raw){
 const result=jobs().map(j=>({...j}))
 let added=0,updated=0,skipped=0
 const lines=raw.trim().split(/\r?\n/)
 if(!raw.trim()||lines.length>100)throw Error('Paste between 1 and 100 rows.')
 lines.forEach((line,i)=>{
  if(!line.trim())return
  const values=line.split('|').map(v=>v.trim())
  const fail=msg=>{throw Error('Row '+(i+1)+' — '+msg)}
  if(values.length!==7)fail('Expected seven fields separated by |. Keep the final | for saved jobs.')
  const j=Object.fromEntries(jobFields.map((k,index)=>[k,values[index]]))
  Object.assign(j,{id:crypto.randomUUID(),notes:'',saved:today()})
  if(!validJob(j)||j.applied>today())fail('Check company, role, HTTPS link and application date.')
  const matches=result.filter(r=>sameJob(r,j))
  if(matches.length>1)fail('Multiple matches. Add the exact job link.')
  if(!matches.length){result.push(j);added++;return}
  const current=matches[0]
  let changed=false
  for(const k of ['location','pay','contact','url','applied']){
   if(!current[k]&&j[k]){current[k]=j[k];changed=true}
  }
  if(changed)updated++;else skipped++
 })
 return {result,added,updated,skipped}
}
function jobImport(){
 form('Import jobs for '+user,'<p class="note">Paste the daily shortlist. Include only details you want both members to see.</p><label>One job per line<textarea name="rows" required rows="7" spellcheck="false" placeholder="Company|Role|Location|Pay|Hiring contact|HTTPS job URL|YYYY-MM-DD"></textarea></label><p class="note">Leave the last field empty for saved roles. A date marks the job as applied. Existing dates and notes are preserved.</p><p class="late" role="alert" id="jobError"></p>',({rows})=>{
  let batch
  try{batch=parseJobs(rows)}catch(e){$('#jobError').textContent=e.message;return}
  if(!batch.added&&!batch.updated){dialog.close();toast('All jobs already tracked');return}
  plan.jobs=batch.result;filter='All';jobQuery=''
  if(save())toast(batch.added+' added · '+batch.updated+' updated · '+batch.skipped+' duplicates')
 },false,'Import jobs')
}
function jobForm(job){
 const field=(k,title,type='text',attrs='')=>'<label>'+title+'<input type="'+type+'" name="'+k+'" value="'+esc(job?.[k]||'')+'" maxlength="2000" '+attrs+'></label>'
 form(job?'Edit application':'Add job for '+user,
 field('company','Company','text','required autofocus')+field('role','Role','text','required')+
 '<div class="group">'+field('location','Location')+field('pay','Pay')+'</div>'+
 field('contact','Recruiter or hiring contact')+field('url','Job link','url','placeholder="https://"')+
 field('applied','Applied on · leave blank if saved','date','max="'+today()+'"')+
 '<label>Notes<textarea name="notes" rows="2" maxlength="2000">'+esc(job?.notes||'')+'</textarea></label><p class="late" id="jobError" role="alert"></p>',values=>{
  const item={id:job?.id||crypto.randomUUID(),saved:job?.saved||today()}
  for(const k of [...jobFields,'notes'])item[k]=(values[k]||'').trim()
  if(!validJob(item)||item.applied>today()){$('#jobError').textContent='Check the required fields, HTTPS link and date.';return}
  if(jobs().some(j=>j.id!==item.id&&sameJob(j,item))){$('#jobError').textContent='Already tracked. Use a distinct posting link for a different opening.';return}
  plan.jobs=job?jobs().map(j=>j.id===job.id?item:j):[...jobs(),item]
  filter=item.applied?'Applied':'Saved';jobQuery='';save()
 },!!job)
 if(job)$('[data-act="delete"]').onclick=()=>{
  if(confirm('Remove this application from '+user+'’s tracker?')){plan.jobs=jobs().filter(j=>j.id!==job.id);save()}
 }
}
function jobList(){
 const shown=jobs().filter(j=>filter==='All'||(filter==='Applied')===!!j.applied)
  .filter(j=>normal([j.company,j.role,j.contact,j.location].join(' ')).includes(normal(jobQuery)))
  .reverse().sort((a,b)=>(b.applied||b.saved).localeCompare(a.applied||a.saved))
 if(!shown.length)return '<div class="blank">'+icon('bag')+'<h3>'+(jobQuery?'No matching roles':filter==='Applied'?'No applications yet':'No saved jobs yet')+'</h3><p>'+(jobQuery?'Try a company, role or recruiter.':filter==='Applied'?'Check Applied after submitting a job.':'Add a role or paste the daily shortlist to get started.')+'</p></div>'
 return shown.map(j=>{
  const contact=jobLink(j.contact)?'<a href="'+esc(jobLink(j.contact))+'" target="_blank" rel="noopener noreferrer">Hiring contact ↗</a>':esc(j.contact)
  return '<article class="jobRow"><div class="jobMark">'+esc(Array.from(j.company)[0].toUpperCase())+'</div><div class="jobCopy"><h3>'+esc(j.role)+'</h3><strong>'+esc(j.company)+'</strong><p>'+[j.location,j.pay].filter(Boolean).map(esc).join(' · ')+'</p>'+(contact?'<p>'+contact+'</p>':'')+(j.notes?'<details><summary>Notes</summary><p>'+esc(j.notes)+'</p></details>':'')+'</div>'+
   '<div class="jobState"><button type="button" role="checkbox" aria-checked="'+!!j.applied+'" aria-label="Applied to '+esc(j.company+' '+j.role)+'" data-act="applied:'+j.id+'"><span>'+(j.applied?icon('check'):'')+'</span>Applied</button><small>'+(j.applied?'Applied ':'Saved ')+fmt(j.applied||j.saved,{day:'numeric',month:'short',year:'numeric'})+'</small></div>'+
   '<div class="group">'+(j.url?'<a class="jobOpen" target="_blank" rel="noopener noreferrer" href="'+esc(jobLink(j.url))+'">Open ↗</a>':'')+btn('job:'+j.id,icon('edit'),'more','Edit '+j.company+' '+j.role)+'</div></article>'
 }).join('')
}
function applications(){
 const n=jobs().filter(j=>j.applied).length
 return '<section class="jobPage"><div class="line jobHead"><div><div class="eyebrow">'+user+'’s job search</div><h1>Applications</h1></div><div class="group">'+btn('importJobs','Import jobs','soft')+btn('job',icon('plus')+'Add job','primary')+'</div></div>'+
 '<div class="card"><div class="jobTools"><div class="tabs">'+['All','Saved','Applied'].map((t,i)=>btn('filter:'+t,t+' <span>'+[jobs().length,jobs().length-n,n][i]+'</span>',filter===t?'active':'')).join('')+'</div><input id="jobSearch" type="search" placeholder="Search roles or recruiters" aria-label="Search jobs" value="'+esc(jobQuery)+'"></div><div id="jobList">'+jobList()+'</div></div></section>'
}
const sections=['Today','Roadmap','Upcoming','Applications']
function menu(){
 return sections.map((p,j)=>btn('page:'+p,icon(['home','map','calendar','bag'][j])+p,page===p?'active':'')).join('')
}

function render(){
 $('nav').innerHTML=menu()
 $('#profile').innerHTML=btn('alerts',icon('bell'),pending().length?'dot':'','Reminders')+'<div class="switch">'+['Atul','Ritika'].map(u=>btn('user:'+u,u,user===u?'selected':'')).join('')+'</div>'
 if(page==='Applications'){
  $('main').innerHTML=applications()
  $('#jobSearch').oninput=e=>{jobQuery=e.target.value;$('#jobList').innerHTML=jobList()}
  return
 }
 const event=page==='Upcoming'
 $('main').innerHTML=page==='Today'?home():'<div class="line pageTitle"><div><div class="eyebrow">'+user+'’s planner</div><h1>'+page+'</h1></div>'+btn(event?'event':'add',icon('plus')+(event?'Add event':'Add task'),'primary')+'</div>'+(event?upcoming():roadmap())
}

function navigate(p){jobQuery="";page=p;day=today();filter=p==='Upcoming'?'Upcoming':'All';dialog.close();render();window.scrollTo(0,0)}
const options=(arr,v)=>arr.map(x=>'<option '+(v===x?'selected':'')+'>'+esc(x)+'</option>').join('')
function form(title,html,submit,remove=false,label='Save'){
 modal(title,'<form>'+html+'<div class="actions">'+(remove?btn('delete','Delete','danger'):'')+btn('close','Cancel')+'<button class="primary">'+label+'</button></div></form>')
 $('form').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.target)))}
}
function edit(old,event=false,k=0){
 const i=old||{title:'',date:page==='Roadmap'?'':day,time:'',notes:'',kind:event?(events.includes(filter)?filter:events[0]):'Task',topic:plan.topics[k]}
 form((old?'Edit ':'Add ')+(event?'event':'task'),
 '<label>Title<input name="title" maxlength="140" required pattern=".*[^ ].*" autofocus placeholder="'+(event?'e.g. Coding assessment':'What will you work on?')+'" value="'+esc(i.title)+'"></label>'+
 (event?'<label>Event type<select name="kind">'+options(page==='Upcoming'&&inUpcoming(i)?upcomingTypes:events,i.kind)+'</select></label>':'<label>Roadmap topic<select name="topic">'+options(plan.topics,i.topic)+'</select></label>')+
 '<div class="group"><label>Date<input type="date" min="1900-01-01" max="9999-12-31" name="date" '+(event?'required':'')+' value="'+i.date+'"></label><label>Time<input type="time" name="time" '+(event?'required':'')+' value="'+i.time+'"></label></div>'+
 (!event?'<small>Leave the date blank to keep it only on the roadmap.</small>':'<label>Remind me<select name="lead">'+[0,10,30,60,1440,2880].map((m,j)=>'<option value="'+m+'" '+(Number(i.lead??60)===m?'selected':'')+'>'+['At start','10 minutes before','30 minutes before','1 hour before','1 day before','2 days before'][j]+'</option>').join('')+'</select></label>')+
 '<label>Notes or link<textarea name="notes" maxlength="2500" rows="3">'+esc(i.notes)+'</textarea></label>',fields=>{
 if(fields.time&&!fields.date)return alert('Choose a date for this time.')
 if(!fields.title.trim())return alert('Enter a title.')
 let item=Object.assign(i,fields,{id:i.id||crypto.randomUUID(),title:fields.title.trim()})
 if(!old)plan.items.push(item)
 if(page==='Today'&&item.date)day=item.date
 filter=page==='Upcoming'?(item.done?'Completed':missed(item)?'Overdue':'Upcoming'):'All'
 if(save()){if(event&&!item.done)reminder(item);else toast('Saved to '+user+'’s plan')}
 },!!old,event?'Save & remind':'Save')
 if(old)$('[data-act="delete"]').onclick=()=>{if(confirm('Delete this item?')){plan.items=plan.items.filter(x=>x!==i);save()}}
}
function editTopic(k){
 const old=plan.topics[k]
 form(old?'Edit topic':'Add topic','<label>Name<input maxlength="35" autofocus required name="name" value="'+esc(old||'')+'"></label>',({name})=>{
 name=name.trim()
 if(!name||plan.topics.some((t,j)=>j!==Number(k)&&t.toLowerCase()===name.toLowerCase()))return alert('Use a unique topic name.')
 if(old){plan.topics[k]=name;tasks().forEach(i=>{if(i.topic===old)i.topic=name})}else plan.topics.push(name)
 save()
 },!!old&&plan.topics.length>1&&!tasks().some(i=>i.topic===old))
 if($('[data-act="delete"]'))$('[data-act="delete"]').onclick=()=>{plan.topics.splice(k,1);save()}
}
const stamp=d=>d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
const startOf=i=>new Date(i.date+'T'+i.time)
function reminder(i){
 const start=startOf(i),end=new Date(+start+3600000),alarm=new Date(+start-i.lead*60000)
 const params=new URLSearchParams({action:'TEMPLATE',text:i.title,dates:stamp(start)+'/'+stamp(end),details:i.notes})
 modal('Calendar reminder','<h3 class="page">'+esc(i.title)+'</h3><p>'+fmt(i.date)+' · '+time(i.time)+'</p><p class="note">'+(alarm<=new Date()?'The selected reminder time has passed.':'Alert requested for '+esc(alarm.toLocaleString())+'.')+'</p><p>Finish saving in your calendar and verify the alert. Google Calendar uses its own reminder settings. Later edits and deletions here won’t update your calendar.</p>'+btn('ics:'+i.id,'Download calendar event (.ics)','wide')+'<p class="note"><a target="_blank" rel="noopener" href="https://calendar.google.com/calendar/render?'+esc(params)+'">Open Google Calendar ↗</a></p>'+btn('close','Done','primary'))
}
function download(i){
 const clean=s=>s.replaceAll('\\','\\\\').replaceAll('\n','\\n').replaceAll(',','\\,').replaceAll(';','\\;').replaceAll('\r','')
 const start=startOf(i)
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Achievers//Planner//EN','BEGIN:VEVENT','UID:'+i.id+'@achievers.local','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),'DTEND:'+stamp(new Date(+start+3600000)),'SUMMARY:'+clean(i.title),'DESCRIPTION:'+clean(i.notes),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+clean(i.title),'TRIGGER:-PT'+Number(i.lead)+'M','END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n')
 saveCalendar(ics,'achievers.ics')
}
function alerts(){
 modal('Reminders','<p class="note">Contests appear automatically. For phone alerts, import the calendar file once and check the 30-minute alerts. Achievers does not send background notifications.</p>'+btn('both',icon('calendar')+'Download both weekly reminders','wide')+''+nextSeries().map(i=>weeklyRow(i)).join('')+(pending().map(i=>'<div class="row">'+btn('alarm:'+i.id,esc(i.title)+'<small>'+fmt(i.date)+' · '+time(i.time)+'</small>','grow')+btn('alarm:'+i.id,icon('bell'),'link','Calendar reminder')+'</div>').join('')||'')+btn('event','Add event','wide'))
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const [a,v]=b.dataset.act.split(':'),i=plan.items.find(x=>x.id===v)
 switch(a){
 case 'menu':modal('Achievers','<div class="drawer">'+menu()+'</div>');break
 case 'importJobs':jobImport();break
 case 'job':jobForm(jobs().find(j=>j.id===v));break
 case 'applied':{
  const job=jobs().find(j=>j.id===v)
  if(!job)break
  job.applied=job.applied?'':today()
  if(save())toast(job.applied?'Marked as applied':'Moved to saved')
  break
 }
 case 'user':user=v;localStorage.setItem('active',v);plan=window.syncPlan?.active?window.syncPlan.current():read();navigate(page);break
 case 'page':navigate(v);break
 case 'filter':filter=v;render();break
 case 'late':navigate('Upcoming');filter='Overdue';render();break
 case 'day':viewDay(v,'date');break
 case 'next':case 'prev':viewDay(shift(day,a==='next'?1:-1),a);break
 case 'today':viewDay(today(),'date');break
 case 'date':openCalendar();break
 case 'month':{
  const d=shift(calendarMonth,v==='next'?32:-1)
  if(d>='1900-01-01'&&d<='9999-12-31'&&d.length===10)openCalendar(d)
  break
 }
 case 'goal':form('Weekly goal','<label>Tasks per week<input type="number" name="goal" required min="1" max="999" value="'+plan.goal+'"></label><p class="note">Counts tasks completed Monday through Sunday.</p>',d=>{plan.goal=Number(d.goal);save()});break
 case 'topic':editTopic(v);break
 case 'new':edit(null,false,v);break
 case 'event':case 'add':edit(null,a==='event');break
 case 'edit':edit(i,i.kind!=='Task');break
 case 'check':i.done=i.done?'':today();save();break
 case 'over':modal('Earlier tasks',earlier().map(i=>row(i)+btn('move:'+i.id,'Move to today','soft')).join(''));break
 case 'move':if(i){i.date=today();filter='All';save()}break
 case 'alerts':alerts();break
 case 'both':saveCalendar(bothCalendars(),'Weekly-Contests.ics');break
 case 'weekly':seriesReminder(byContestId(v));break
 case 'seriesFile':{const item=byContestId(v);saveCalendar(seriesCalendar(item),item.platform+'-weekly.ics');break}
 case 'participate':{
  const item=byContestId(v)
  if(!item)break
  if(!plan.contestLog||typeof plan.contestLog!=='object'||Array.isArray(plan.contestLog))plan.contestLog={}
  if(item.done)delete plan.contestLog[v]
  else plan.contestLog[v]=today()
  save();break
 }
 case 'alarm':reminder(i);break
 case 'ics':download(i);break
 case 'close':dialog.close()
 }
})
window.addEventListener('keydown',e=>{
 if(page!=='Today'||dialog.open||e.defaultPrevented||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
  e.preventDefault()
  viewDay(shift(day,e.key==='ArrowRight'?1:-1),e.key==='ArrowRight'?'next':'prev')
 }
})
window.addEventListener('storage',e=>{if(!window.syncPlan?.active&&e.key===key()){plan=read();dialog.close();render();toast('Plan updated in another tab')}})
setInterval(()=>{if(today()!==last){if(day===last)day=today();last=today();render()}else if(!dialog.open&&(pending().some(i=>Math.abs(+startOf(i)-Date.now())<31000)||contestsOn(today()).some(i=>[i.start,i.end].some(t=>Math.abs(t-Date.now())<31000))))render()},30000)
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline mode unavailable'))

