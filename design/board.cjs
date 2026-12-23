const fs=require('fs'),ops=[]
const action=(...values)=>ops.push(values)
const rect=(x,y,w,h,r,c)=>action('box',x,y,w,h,r,c)
const text=(x,y,t,size,color,bold=false,font='Segoe UI',center=false)=>action('text',x,y,String(t),size,color,bold,font,center)
const path=(d,c,stroke='',width=1)=>action('path',d,c,stroke,width)
const line=(d,c,w=1.6)=>path(d,'',c,w)
const circle=(x,y,r,c)=>rect(x-r,y-r,r*2,r*2,r,c)
const white='ffffff',ink='1d2a3a',muted='697386'
rect(0,0,1216,782,0,'eaeef3')
for(let j=0;j<3;j++){
 const color=['226552','504be4','b94329'][j],tint=['e4f0e6','ecebff','fae8de'][j],paper=['fafbf7','f5f6fc','fffcf7'][j]
 const type=j===1?'Segoe UI':'Georgia'
 action('start',32+j*392,0)
 circle(10,34,6,color)
 text(24,17,['Summit','Pulse','Agenda'][j],24,ink,true)
 text(358,26,'0'+(j+1),13,muted,true,'Segoe UI',true)
 rect(-3,64,374,701,28,'d8dee7')
 rect(-3,60,374,701,28,white)
 action('clip',1,64,366,693,25)
 rect(1,64,366,693,0,paper)
 rect(1,64,366,57,0,white)
 rect(17,80,27,27,8,color)
 line(['M21 101L30 85L40 101ZM27 101L34 91','M21 94h4l5-9 4 16 3-9h4','M23 89h15v12H23ZM23 93h15M27 86v5M34 86v5'][j],white,2)
 text(51,79,'Achievers',18,ink,true)
 rect(232,77,120,33,11,tint)
 rect(235,80,55,27,8,white)
 text(262,85,'Atul',12,color,true,'Segoe UI',true)
 text(319,85,'Ritika',12,muted,true,'Segoe UI',true)
 line('M204 98h14q-2-2-2-7a5 5 0 0 0-10 0q0 5-2 7M209 101h4',ink)
 circle(217,86,3,'f67458')
 if(!j){
 action('clip',14,135,340,175,19)
 rect(14,135,340,175,0,'eef4e7')
 action('scale',-92,135,.76)
 
 const art=fs.readFileSync('design/summit.svg','utf8').split('</defs>')[1]
 for(const match of art.matchAll(/<path fill="([^"]+)" d="([^"]+)"|<circle cx="451"|<g fill="#194638"/g)){
  const [,fill,d]=match
  if(!fill&&match[0].includes('circle'))circle(451,86,51,'ffca64')
  else if(!fill){for(let a=0;a<7;a++){
   const x=545+a*17,y=90+[52,20,0,27,43,3,7][a]
   path('M'+x+' '+y+'l-10 35 5-2-13 35 7-3-14 40h50l-14-40 7 3-13-35 5 2z','194638')
  }}
  else if(fill==='url(#sky)')rect(0,0,640,280,0,'cde7df')
  else if(fill==='url(#mist)')continue
  else path(d,fill.slice(1))
 }
 line('M331 30q7 0 10 6 4-8 13-8M366 21q6 0 9 6 3-6 10-6','365a4f',2)
 action('end')
 action('fade',14,135,226,175,'eef4e7')
 action('end')
 text(30,151,'Wednesday, 23 December',11,'365b4f',true)
 text(29,176,'Good evening,',25,'173b31',false,type)
 text(29,204,'Atul.',28,color,false,'Georgia')
 text(31,249,'Weekly goal',11,color,true)
 rect(31,269,124,5,3,'c3d8c3')
 rect(31,269,74,5,3,color)
 text(31,278,'6 of 10 tasks done',11,'345244')
 }else if(j===1){
 action('clip',14,135,340,160,19)
 rect(14,135,340,160,0,'504be4')
 for(let i=0;i<12;i++)line('M130 '+(318+i*5)+'Q173 '+(222+i*5)+' 390 '+(174+i*4),'655ff0',2)
 text(31,155,'Wednesday, 23 December',11,'f1f0ff',true)
 text(30,173,'Hey, Atul.',31,white,true)
 text(31,231,'Weekly goal',12,'eceaff')
 text(31,246,'6',23,white,true)
 text(51,255,'/ 10 tasks',13,white)
 line('M279 165a49 49 0 1 1-.01 0','8079fa',10)
 line('M279 165a49 49 0 1 1-29 89','c8fa82',10)
 text(279,195,'60%',26,white,true,'Segoe UI',true)
 action('end')
 }else{
 text(17,139,'WEDNESDAY, 23 DECEMBER',10,color,true)
 text(15,157,'Atul’s day',33,'342b26',false,type)
 rect(235,153,116,30,15,tint)
 text(293,160,'6 / 10 this week',11,color,true,'Segoe UI',true)
 rect(14,211,340,77,15,'ffe3ce')
 text(92,225,'Interview  ·  Tomorrow, 11:30 AM',11,'833c29',true)
 text(91,245,'Frontend interview',17,ink,true)
 rect(28,224,48,51,9,'fffaf6')
 text(52,229,'DEC',10,color,true,'Segoe UI',true)
 text(52,241,24,19,color,true,'Segoe UI',true)
 line('M329 244l5 5-5 5',color)
 }
 const sy=[323,308,301][j],sh=[94,68,55][j]
 for(let k=0;k<2;k++){
 const x=14+k*176,y=sy
 rect(x,y,164,sh,15,j===1?(k?'e0f4fa':'e8e6ff'):white)
 const ic=k?(j===1?'16708f':'aa5c23'):color
 const iy=y+(j===0?11:(sh-30)/2)
 rect(x+12,iy,30,30,9,j===1?white:k?'fff0d7':tint)
 action('start',x+17,iy+5)
 line(k?'M2 5H18V18H2ZM2 9H18M6 2V7M14 2V7':'M2 4L7 2 13 5 18 3V17L13 19 7 16 2 18ZM7 2V16M13 5V19',ic)
 action('end')
 text(x+(j===0?13:50),y+(j===0?46:j===1?14:16),k?'Upcoming':'Roadmap',j===0?15:14,ink,true)
 if(j!==2)text(x+(j===0?13:50),y+(j===0?69:36),k?'2 scheduled':'6 of 12 tasks done',10.5,muted)
 if(j===0)line('M'+(x+133)+' 348h16m-6-6 6 6-6 6',muted)
 }
 const y=sy+sh+14
 if(j<2)rect(14,y,340,405,17,white)
 text(29,y+17,'Today’s plan',20,ink,j===1,type)
 rect(161,y+21,35,20,10,tint)
 text(178,y+23,'0/3',11,color,true,'Segoe UI',true)
 rect(228,y+13,110,34,j===0?18:10,color)
 text(283,y+20,'+  Add task',13,white,true,'Segoe UI',true)
 text(30,y+61,'23 December 2026',13,muted,true)
 text(295,y+51,'‹    ›',23,muted)
 for(let k=0;k<7;k++){
 const x=30+k*45
 if(j===0||k===2)rect(x,y+88,39,56,j===2?19:12,k===2?color:tint)
 text(x+19,y+95,['Mon','Tue','Wed','Thu','Fri','Sat','Sun'][k],10,k===2?white:muted,false,'Segoe UI',true)
 text(x+19,y+110,21+k,15,k===2?white:ink,true,'Segoe UI',true)
 if(k>=1&&k<=5)circle(x+19,y+136,2,k===2?white:color)
 }
 if(j!==2){
 text(35,y+158,'All',12,color,true);text(84,y+158,'Pending',12,muted);text(167,y+158,'Completed',12,muted)
 rect(30,y+181,30,2,0,color)
 }
 for(let i=0;i<3;i++){
 const yy=y+(j===2?157:188)+i*59; if(yy+49>697)continue
 rect(30,yy,308,1,0,'ecedf1')
 if(j===2){text(29,yy+17,['9:30 AM','1:00 PM','7:00 PM'][i],11,muted,true);rect(88,yy+11,2,37,0,'efa182')}
 const cx=j===2?321:42
 circle(cx,yy+28,10,'b8c5d4');circle(cx,yy+28,8.5,white)
 text(j===2?102:62,yy+9,['Top view of a binary tree','System design lecture 4','Revise closures'][i],13,ink,true)
 text(j===2?102:62,yy+31,['DSA','System Design','JavaScript'][i]+(j===2?'':'    ·    '+['9:30 AM','1:00 PM','7:00 PM'][i]),11,color)
 }
 rect(1,697,366,62,0,white)
 rect(1,697,366,1,0,'e7e9ec')
 for(let i=0;i<3;i++){
 const x=62+122*i
 action('start',x-10,707)
 line(['M2 9L10 2 18 9V18H13V12H7V18H2Z','M2 4L7 2 13 5 18 3V17L13 19 7 16 2 18ZM7 2V16M13 5V19','M2 5H18V18H2ZM2 9H18M6 2V7M14 2V7'][i],i===0?color:muted)
 action('end')
 text(x,729,['Today','Roadmap','Upcoming'][i],11,i===0?color:muted,true,'Segoe UI',true)
 }
 action('end');action('end')
}
fs.writeFileSync('dist-gallery/board.json',JSON.stringify(ops))

