// Run node design/build.cjs to make a self-contained gallery of local demos.
const fs=require('node:fs')
const vm=require('node:vm')
const assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'')
const css=read('public/style.css').replace('url(peaks.svg)','none')+'\n'+read('design/theme.css')
 .replaceAll('.agenda ','.journal ').replace('body.journal .agenda{','body.journal .agenda{')
 .replace('url(summit.svg)','url(data:image/svg+xml;base64,'+fs.readFileSync('design/summit.svg').toString('base64')+')')
const app=read('public/app.js').split("if('serviceWorker' in navigator)")[0]
 .replaceAll('localStorage','demoStorage')
 .replaceAll('crypto.randomUUID()','("demo"+ ++demoSequence)')
 .replace('let plan=read()',read('design/seed.js')+'\nlet plan=read()')
const script="const data=new Map(),demoStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};let demoSequence=0;\n"+app+'\n'+read('design/theme.js').replaceAll("mode!=='agenda'","mode!=='journal'").replace(' agenda:', ' journal:')
const frame='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>'+css+'</style></head><body class="DESIGN_NAME"><header><div class="wrap bar"><strong class="logo"></strong><nav></nav><div id="profile"></div></div></header><main class="wrap"></main><dialog aria-labelledby="dialog-title"></dialog><output role="status"></output><script>'+script+'</script></body></html>'
const gallery=read('design/gallery.html').replace('SOURCE_HERE',()=>JSON.stringify(frame).replaceAll('<','\\u003c'))
new Function(gallery.split('<script>')[1].split('</script>')[0])
for(const mode of ['summit','pulse','journal']){
 const els={}
 let click
 const ctx=vm.createContext({
 document:{body:{className:mode},querySelector:q=>els[q]??={close(){},showModal(){}},addEventListener:(type,fn)=>click=act=>fn({target:{closest:()=>({dataset:{act}})}})},
 window:{addEventListener(){},scrollTo(){}},navigator:{},setTimeout(){},clearTimeout(){},setInterval(){}
 })
 vm.runInContext(script,ctx)
 assert.match(els.main.innerHTML,/Top view/)
 assert.ok(els.main.innerHTML.includes({summit:'class="land"',pulse:'class="ring"',journal:'class="editorial"'}[mode]))
 click('page:Upcoming');assert.match(els.main.innerHTML,/Frontend interview/)
 click('page:Roadmap');assert.match(els.main.innerHTML,/DSA/)
 click('page:Today');click('check:seed0');assert.ok(vm.runInContext('tasks()[0].done',ctx))
 click('user:Ritika');assert.match(els.main.innerHTML,/Ritika/)
 click('user:Atul');click('add');assert.match(els.dialog.innerHTML,/Add task/)
 console.log(mode,'passed')
}
assert.ok(!gallery.includes('sb_publishable_')&&!gallery.includes('localStorage'))
fs.mkdirSync('dist-gallery',{recursive:true})
fs.writeFileSync('dist-gallery/Achievers-Designs.html',gallery)

