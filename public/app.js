const $=q=>document.querySelector(q)
const paths={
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
const btn=(act,label,style='',title='')=>'<button type="button" data-act="'+act+'" class="'+style+'" '+(title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':'')+'>'+label+'</button>'
const pad=n=>String(n).padStart(2,'0')
const dateKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())
const today=()=>dateKey(new Date())
const shift=(day,n)=>{let d=new Date(day+'T12:00');d.setDate(d.getDate()+n);return dateKey(d)}
const fmt=(day,options={weekday:'long',day:'numeric',month:'long'})=>new Date(day+'T12:00').toLocaleDateString('en-GB',options)
const time=t=>new Date('2000-01-01T'+t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
const events=['Assessment','Test','Interview','Contest','Deadline','Other event']
const colors=['#345bd5','#8351c8','#b36715','#168766','#c54265']
const fresh=name=>({goal:10,topics:name==='Atul'?['DSA','System Design','JavaScript','General']:['General'],items:name==='Atul'?[
['Top view of a binary tree','DSA',0],['Watch HLD lecture 4','System Design',0],['Bottom view of a binary tree','DSA',0],['Revise closures and promises','JavaScript',1],['Vertical order traversal','DSA',1],['Review payment webhook idempotency','System Design',2]
].map(([title,topic,n],i)=>({id:'seed'+i,title,topic,date:shift(today(),n),kind:'Task',notes:'',time:''})):[]})
let user=localStorage.getItem('active')==='Ritika'?'Ritika':'Atul'
let page='Today',day=today(),filter='All',topic='',last=today(),timer
const key=()=>'achievers.v1.'+user
function read(){let data=localStorage.getItem(key());if(data)return JSON.parse(data);let plan=fresh(user);localStorage.setItem(key(),JSON.stringify(plan));return plan}
let plan=read()
const tasks=()=>plan.items.filter(i=>i.kind==='Task')
const appointments=()=>plan.items.filter(i=>i.kind!=='Task').sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))
const pending=()=>appointments().filter(i=>!i.done)
const dialog=$('dialog')
function toast(msg){let el=$('output');el.textContent=msg;el.className='show';clearTimeout(timer);timer=setTimeout(()=>el.className='',3200)}
function save(){try{localStorage.setItem(key(),JSON.stringify(plan))}catch{plan=read();alert('Could not save. Check available browser storage.');return false}dialog.close();render();return true}
function modal(title,content){dialog.innerHTML='<div class="line"><h2>'+esc(title)+'</h2>'+btn('close',icon('close'),'','Close')+'</div>'+content;if(!dialog.open)dialog.showModal()}
const track=(n,total)=>'<div class="track"><div style="width:'+Math.min(100,100*n/(total||1))+'%"></div></div>'
const tint=c=>'style="color:'+c+';background:'+c+'12"'
function row(i){
 const event=i.kind!=='Task',index=event?4:plan.topics.indexOf(i.topic)%5,c=colors[index]
 const overdue=!i.done&&i.date&&(i.date<today()||(i.date===today()&&i.time&&Date.parse(i.date+'T'+i.time)<Date.now()))
 const date=i.date?fmt(i.date,{day:'numeric',month:'short',year:'numeric'}):'Unscheduled'
 return '<div class="row">'+btn('check:'+i.id,i.done?icon('check'):'','check '+(i.done?'checked':''),(i.done?'Reopen ':'Complete ')+i.title)+
 (event?'<div class="date" '+tint(c)+'>'+fmt(i.date,{month:'short'})+'<b>'+Number(i.date.slice(-2))+'</b></div>':'<div class="tile" '+tint(c)+'>'+icon(['code','layers','book','list','target'][index])+'</div>')+
 btn('edit:'+i.id,'<span>'+esc(i.title)+'</span><small><span class="pill" '+tint(c)+'>'+esc(event?i.kind:i.topic)+'</span>'+(page!=='Today'?date:'')+(i.time?' '+icon('clock')+time(i.time):'')+(overdue?'<strong class="late">Overdue</strong>':'')+'</small>','grow')+
 (event&&!i.done?btn('alarm:'+i.id,icon('bell'),'more','Add calendar reminder'):'')+btn('edit:'+i.id,icon('edit'),'more','Edit '+i.title)+'</div>'
}
const empty=t=>'<div class="empty muted">'+t+'</div>'
const tabs=arr=>'<div class="tabs">'+arr.map(x=>btn('filter:'+x,x,x===filter?'active':'')).join('')+'</div>'
function home(){
 const start=shift(today(),-((new Date().getDay()+6)%7))
 const n=tasks().filter(i=>i.done>=start&&i.done<shift(start,7)).length
 const due=plan.items.filter(i=>i.date===day).sort((a,b)=>(a.time||'zz').localeCompare(b.time||'zz'))
 const done=due.filter(i=>i.done).length
 const visible=due.filter(i=>filter==='All'||(filter==='Completed')===!!i.done)
 const next=pending()[0],over=tasks().filter(i=>!i.done&&i.date&&i.date<today()).length
 const card=(name,ic,sub,c)=>btn('page:'+name,'<span class="tile" '+tint(c)+'>'+icon(ic)+'</span><span class="caption">'+name+'<small>'+esc(sub)+'</small></span>'+icon('arrow'),'card shortcut')
 return '<div class="hero"><section><div class="group">'+icon('target')+'<h3>Weekly goal</h3>'+btn('goal',icon('edit'),'more','Edit weekly goal')+'</div><div class="group"><b>'+n+' / '+plan.goal+'</b> tasks done</div>'+track(n,plan.goal)+'<p>'+(n>=plan.goal?'Goal reached!':(plan.goal-n)+' to go this week')+'</p></section></div>'+
 '<div class="shortcuts">'+card('Roadmap','map',tasks().length?tasks().filter(i=>i.done).length+' of '+tasks().length+' tasks done':'Plan your prep',colors[0])+card('Upcoming','calendar',next?fmt(next.date,{day:'numeric',month:'short'})+' · '+next.title:'Tests, interviews & more',colors[1])+'</div>'+
 '<div class="card"><div class="line"><div class="group"><h2>'+(day===today()?'Today’s to-do list':'To-do list')+'</h2><span class="count">'+done+'/'+due.length+'</span></div><div class="group dates">'+btn('prev',icon('left'),'more','Previous day')+btn('date',fmt(day,{day:'numeric',month:'short'}),'','Choose day')+btn('next',icon('right'),'more','Next day')+'</div></div>'+
 tabs(['All','Pending','Completed'])+(day!==today()?btn('today','Back to today','link'):'')+(over&&day===today()?btn('over',over+' unfinished from earlier days →','link'):'')+(visible.map(row).join('')||empty(due.length?'No matching tasks.':'Nothing scheduled for this day.'))+btn('add',icon('plus')+'Add task','wide')+'</div>'
}
function roadmap(){
 return '<div class="page stack">'+plan.topics.map((t,k)=>{
 const list=tasks().filter(i=>i.topic===t),n=list.filter(i=>i.done).length
 return '<div class="card"><div class="line"><div class="group"><h2>'+esc(t)+'</h2><span class="count">'+n+'/'+list.length+'</span></div><div class="group">'+btn('topic:'+k,icon('edit'),'more','Edit topic')+btn('new:'+k,icon('plus'),'link','Add task')+'</div></div><div class="mini">'+track(n,list.length)+'</div>'+(list.map(row).join('')||btn('new:'+k,'Add your first task','wide'))+'</div>'
 }).join('')+btn('topic',icon('plus')+'Add topic','wide')+'</div>'
}
function upcoming(){
 const list=appointments().filter(i=>filter==='Completed'?i.done:!i.done&&(filter==='Upcoming'||filter===i.kind))
 return '<div class="card page">'+tabs(['Upcoming',...events,'Completed'])+(list.map(row).join('')||empty('No '+(filter==='Upcoming'?'upcoming events':filter==='Completed'?'completed events':'matching events')+'.'))+btn('event',icon('plus')+'Add event','wide')+'<p class="note">Tap the bell on an event to save a reminder in your phone’s calendar.</p></div>'
}
function render(){
 $('nav').innerHTML=['Today','Roadmap','Upcoming'].map((p,j)=>btn('page:'+p,icon(['home','map','calendar'][j])+p,page===p?'active':'')).join('')
 $('#profile').innerHTML=btn('alerts',icon('bell'),pending().length?'dot':'','Reminders')+'<div class="switch">'+['Atul','Ritika'].map(u=>btn('user:'+u,u,user===u?'selected':'')).join('')+'</div>'
 const homePage=page==='Today',event=page==='Upcoming'
 $('main').innerHTML='<div class="line"><div><h1>'+(homePage?'Hello, '+user+' 👋':page)+'</h1><p>'+(homePage?fmt(today(),{weekday:'long',day:'numeric',month:'long',year:'numeric'}):event?'Tests, assessments, interviews and contests':user+'’s preparation plan')+'</p></div>'+btn(event?'event':'add',icon('plus')+(event?'Add event':'Add task'),'primary')+'</div>'+(homePage?home():event?upcoming():roadmap())
}
function navigate(p){page=p;day=today();filter=p==='Upcoming'?'Upcoming':'All';dialog.close();render();window.scrollTo(0,0)}
const options=(arr,v)=>arr.map(x=>'<option '+(v===x?'selected':'')+'>'+esc(x)+'</option>').join('')
function form(title,html,submit,remove=false,label='Save'){
 modal(title,'<form>'+html+'<div class="actions">'+(remove?btn('delete','Delete','danger'):'')+btn('close','Cancel')+'<button class="primary">'+label+'</button></div></form>')
 $('form').onsubmit=e=>{e.preventDefault();submit(Object.fromEntries(new FormData(e.target)))}
}
function edit(old,event=false,k=0){
 const i=old||{title:'',date:page==='Roadmap'?'':day,time:'',notes:'',kind:event?events[0]:'Task',topic:plan.topics[k]}
 form((old?'Edit ':'Add ')+(event?'event':'task'),
 '<label>Title<input name="title" maxlength="140" required pattern=".*[^ ].*" autofocus placeholder="'+(event?'e.g. Coding assessment':'What will you work on?')+'" value="'+esc(i.title)+'"></label>'+
 (event?'<label>Event type<select name="kind">'+options(events,i.kind)+'</select></label>':'<label>Roadmap topic<select name="topic">'+options(plan.topics,i.topic)+'</select></label>')+
 '<div class="group"><label>Date<input type="date" min="1900-01-01" max="9999-12-31" name="date" '+(event?'required':'')+' value="'+i.date+'"></label><label>Time<input type="time" name="time" '+(event?'required':'')+' value="'+i.time+'"></label></div>'+
 (!event?'<small>Leave the date blank to keep it only on the roadmap.</small>':'<label>Remind me<select name="lead">'+[0,10,30,60,1440,2880].map((m,j)=>'<option value="'+m+'" '+(Number(i.lead??60)===m?'selected':'')+'>'+['At start','10 minutes before','30 minutes before','1 hour before','1 day before','2 days before'][j]+'</option>').join('')+'</select></label>')+
 '<label>Notes or link<textarea name="notes" maxlength="2500" rows="3">'+esc(i.notes)+'</textarea></label>',fields=>{
 if(fields.time&&!fields.date)return alert('Choose a date for this time.')
 if(!fields.title.trim())return alert('Enter a title.')
 let item=Object.assign(i,fields,{id:i.id||crypto.randomUUID(),title:fields.title.trim()})
 if(!old)plan.items.push(item)
 if(page==='Today'&&item.date)day=item.date
 filter=page==='Upcoming'?(item.done?'Completed':'Upcoming'):'All'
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
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));a.download='achievers.ics';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
function alerts(){
 modal('Reminders','<p class="note">Events are saved on this device. Use the bell to add phone calendar alerts for when Achievers is closed.</p>'+(pending().map(i=>'<div class="row">'+btn('alarm:'+i.id,esc(i.title)+'<small>'+fmt(i.date)+' · '+time(i.time)+'</small>','grow')+btn('alarm:'+i.id,icon('bell'),'link','Calendar reminder')+'</div>').join('')||empty('No pending events.'))+btn('event','Add event','wide'))
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-act]');if(!b)return
 const [a,v]=b.dataset.act.split(':'),i=plan.items.find(x=>x.id===v)
 switch(a){
 case 'user':user=v;localStorage.setItem('active',v);plan=read();navigate(page);break
 case 'page':navigate(v);break
 case 'filter':filter=v;render();break
 case 'next':case 'prev':day=shift(day,a==='next'?1:-1);filter='All';render();break
 case 'today':navigate('Today');break
 case 'date':form('Choose a day','<label>Date<input type="date" name="date" required min="1900-01-01" max="9999-12-31" value="'+day+'"></label>',d=>{day=d.date;filter='All';dialog.close();render()},false,'View day');break
 case 'goal':form('Weekly goal','<label>Tasks per week<input type="number" name="goal" required min="1" max="999" value="'+plan.goal+'"></label><p class="note">Counts tasks completed Monday through Sunday.</p>',d=>{plan.goal=Number(d.goal);save()});break
 case 'topic':editTopic(v);break
 case 'new':edit(null,false,v);break
 case 'event':case 'add':edit(null,a==='event');break
 case 'edit':edit(i,i.kind!=='Task');break
 case 'check':i.done=i.done?'':today();save();break
 case 'over':modal('Earlier tasks',tasks().filter(i=>!i.done&&i.date&&i.date<today()).map(row).join(''));break
 case 'alerts':alerts();break
 case 'alarm':reminder(i);break
 case 'ics':download(i);break
 case 'close':dialog.close()
 }
})
window.addEventListener('storage',e=>{if(e.key===key()){plan=read();dialog.close();render();toast('Plan updated in another tab')}})
setInterval(()=>{if(today()!==last){if(day===last)day=today();last=today();render()}},30000)
render()
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>toast('Offline mode unavailable'))

