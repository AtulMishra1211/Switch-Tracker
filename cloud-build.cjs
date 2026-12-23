const fs = require('node:fs')
const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, '')
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url) || !/^sb_publishable_[a-zA-Z0-9_-]+$/.test(key)) {
  throw Error('Set a valid project URL and publishable key in .env.local or the hosting environment.')
}
fs.cpSync('public', 'dist', {recursive:true})
fs.copyFileSync('node_modules/@supabase/supabase-js/dist/umd/supabase.js','dist/supabase.js')
fs.writeFileSync('dist/config.js','window.achieversConfig = '+JSON.stringify({url,key})+';')
const html = fs.readFileSync('public/index.html','utf8')
fs.writeFileSync('dist/index.html',html.replace('<script src="app.js"></script>',
  '<script src="supabase.js"></script><script src="config.js"></script><script src="app.js"></script><script src="cloud.js"></script>'))
const sw = fs.readFileSync('public/sw.js','utf8')
fs.writeFileSync('dist/sw.js',sw.replace(/achievers-\d+/,'achievers-cloud-'+Date.now())
  .replace("'./app.js'", "'./app.js','./supabase.js','./config.js','./cloud.js'"))
console.log('Cloud build ready in dist/')
