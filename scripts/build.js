import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {Resvg} from '@resvg/resvg-js'
import {buildSync} from 'esbuild'
import {flagGroups} from '../src/flag-game.js'

fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/license.txt',fs.readFileSync('LICENSE','utf8')+'\n'+fs.readFileSync('NOTICE','utf8'))
for(const dir of ['public','src']){
 for(const file of fs.readdirSync(dir)) fs.copyFileSync(dir+'/'+file,'dist/'+file)
}
// Ship just the sprites in use, in a single local module for all three builds.
const artwork={}
function embed(id){
 artwork[id]='data:image/png;base64,'+fs.readFileSync('drawable/'+id+'.png').toString('base64')
}
for(const folder of ['three-items','five-different','mouse-cheese','sad-smiley','pairs','silhouettes','dice','cars','holiday']){
 for(const name of fs.readdirSync('drawable/'+folder)){
  if(name.endsWith('.png'))embed(folder+'/'+name.slice(0,-4))
 }
}
for(const {id} of flagGroups.flat())embed(id)
fs.writeFileSync('dist/pictures.js',`const artwork=${JSON.stringify(artwork)}\nexport const picture=id=>artwork[id]\n`)
for(const [font,set] of [['outfit','latin'],['vazirmatn','arabic']]){
 const dir='node_modules/@fontsource-variable/'+font
 fs.copyFileSync(dir+'/files/'+font+'-'+set+'-wght-normal.woff2','dist/'+font+'.woff2')
 fs.copyFileSync(dir+'/LICENSE','dist/'+font+'-license.txt')
}
for(const value of [180,192,512]){
 const svg=new Resvg(fs.readFileSync('public/icon.svg'),{fitTo:{mode:'width',value}})
 fs.writeFileSync('dist/icon-'+value+'.png',svg.render().asPng())
}
const files=fs.readdirSync('dist').filter(f=>f!=='sw.js')
const hash=createHash('sha256')
for(const file of files)hash.update(file).update(fs.readFileSync('dist/'+file))
const template=fs.readFileSync('scripts/worker.js','utf8')
const version=hash.update(template).digest('hex').slice(0,12)
const worker=template.replace('CACHE_ID',version).replace('PRECACHE',JSON.stringify(files))
fs.writeFileSync('dist/sw.js',worker)
console.log('Tap Rush',version,files.length,'assets')

// Also export an offline copy for computers where no web server is available.
const read=name=>fs.readFileSync('dist/'+name,'utf8')
const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync('dist/'+name).toString('base64')
const js=buildSync({entryPoints:['dist/app.js'],bundle:true,minify:true,write:false,format:'iife'}).outputFiles[0].text
 .replaceAll('./logo.svg',data('logo.svg','image/svg+xml'))
 .replaceAll('./logo-fa.svg',data('logo-fa.svg','image/svg+xml'))
const css=(read('style.css')+read('play.css'))
 .replace('outfit.woff2',data('outfit.woff2','font/woff2'))
 .replace('vazirmatn.woff2',data('vazirmatn.woff2','font/woff2'))
const licenses=read('license.txt')+'\n'+read('outfit-license.txt')+'\n'+read('vazirmatn-license.txt')
const html=read('index.html').replace(/<link [^>]+>|<script [^>]+><\/script>/g,'')
 .replace('</head>',()=>'<style>'+css+'</style></head>')
 .replace('</body>',()=>'<script>'+js+'</script><!--'+licenses+'--></body>')
fs.mkdirSync('release',{recursive:true})
fs.writeFileSync('release/TapRush.html',html)
