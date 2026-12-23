const originalHome=home
const modes=['Summit','Pulse','Agenda']
const mode=document.body.className
const label=mode==='summit'?'Daily plan':mode==='pulse'?'Overview':'Daybook'
function headline(){
 const hour=new Date().getHours()
 const start=monday(today()),end=shift(start,7)
 const finished=tasks().filter(i=>i.done>=start&&i.done<end).length
 const pct=Math.min(100,Math.round(finished/plan.goal*100))
 const date=fmt(today(),{weekday:'long',month:'long',day:'numeric'})
 const target=btn('goal','Weekly goal '+icon('edit'),'goalEdit','Edit goal')
 const greeting='Good '+(hour<12?'morning':hour<17?'afternoon':'evening')
 if(mode==='summit'){
  return '<section class="land"><div class="dayLabel">'+date+'</div><h1>'+greeting+',<br><em>'+user+'.</em></h1><div class="mountGoal">'+target+track(finished,plan.goal)+'<small>'+finished+' of '+plan.goal+' tasks done</small></div></section>'
 }
 if(mode==='pulse'){
  return '<section class="focus"><div><div class="dayLabel">'+date+'</div><h1>Hey, '+user+'<span>.</span></h1><div class="stats">'+target+'<b>'+finished+' <small>/ '+plan.goal+' tasks</small></b></div></div>'+btn('goal','<svg class="gauge" viewBox="0 0 120 120"><circle cx="60" cy="60" r="51" fill="none" stroke="#ffffff29" stroke-width="11"/><circle cx="60" cy="60" r="51" fill="none" stroke="#c8fa82" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+(pct*3.2044)+' 321" transform="rotate(-90 60 60)"/></svg><strong>'+pct+'%</strong>','ring','Change weekly target')+'</section>'
 }
 const next=pending().find(i=>!missed(i))
 const when=next?(next.date===today()?'Today':next.date===shift(today(),1)?'Tomorrow':shortDate(next.date))+' · '+time(next.time):''
 const eventButton=btn(next?'edit:'+next.id:'event','<span class="eventDate">'+(next?fmt(next.date,{month:'short'})+'<b>'+Number(next.date.slice(-2))+'</b>':icon('plus'))+'</span><span class="caption"><small>'+(next?esc(next.kind)+' · '+when:'Upcoming')+'</small>'+esc(next?.title||'Schedule an event')+'</span>'+icon('right'),'feature')
 return '<section class="editorial"><div class="line"><div><div class="dayLabel">'+date+'</div><h1>'+user+'’s day</h1></div>'+btn('goal',icon('target')+finished+' / '+plan.goal+' this week','chip','Weekly goal')+'</div>'+eventButton+'</section>'
}
home=function(){
 const base=originalHome()
 const rest=base.slice(base.indexOf('<div class="dashboard">'))
 return headline()+rest
}
const oldRow=row
row=function(i){
 const h=oldRow(i)
 if(mode!=='agenda'||page!=='Today')return h
 return h.replace('<div class="row">','<div class="row"><time>'+(i.time?time(i.time).replace(' ','<br>'):'Anytime')+'</time>')
}
const brand={
 summit:'<path d="M3 28L17 4l14 24M12 28l9-15 9 15M3 28h28"/>',
 pulse:'<path d="M2 18h7L15 5l5 24 5-14h7"/>',
 agenda:'<path d="M6 9h22v20H6ZM11 5v7M23 5v7M6 16h22M12 22h4"/>'
}
$('.logo').innerHTML='<svg viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">'+brand[mode]+'</svg>Achievers'
render()

