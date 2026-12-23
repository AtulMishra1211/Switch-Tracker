const sample=fresh('Atul')
sample.items[0].time='09:30'
sample.items[1].time='13:00'
sample.items[2].time='19:00'
sample.items[2].title='Revise closures and promises'
sample.items[2].topic='JavaScript'
sample.items[3].title='Bottom view of a binary tree'
sample.items[3].topic='DSA'
sample.items[1].title='System design lecture 4'
const completed=['Tree height','Zigzag traversal','Same tree','Diameter of a binary tree','Boundary traversal','Maximum path sum']
for(const [j,title] of completed.entries()){
 sample.items.push({id:'done'+j,title,topic:'DSA',date:shift(today(),-1),time:'',kind:'Task',notes:'',done:today()})
}
const sampleEvents=[
 {id:'interview',title:'Frontend interview',kind:'Interview',date:shift(today(),1),time:'11:30',lead:'60',notes:'Sample event'},
 {id:'contest',title:'Weekly coding contest',kind:'Contest',date:shift(today(),3),time:'08:00',lead:'30',notes:'Sample event'}
]
sample.items.push(...sampleEvents)
demoStorage.setItem('achievers.v1.Atul',JSON.stringify(sample))
const other=fresh('Ritika')
other.topics=['Practice','Revision','General']
other.items=['Review practice notes','Take a mock test','Plan the next session'].map((title,j)=>({id:'ritika'+j,title,topic:other.topics[j],date:today(),kind:'Task',time:['10:00','13:30','18:00'][j],notes:'Sample task'}))
other.items.push({...sampleEvents[1],title:'Online assessment',kind:'Assessment'})
demoStorage.setItem('achievers.v1.Ritika',JSON.stringify(other))
