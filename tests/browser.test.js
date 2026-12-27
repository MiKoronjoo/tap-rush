import test,{before,after} from 'node:test'
import assert from 'node:assert/strict'
import {modes} from '../src/modes.js'
import {languages} from '../src/i18n.js'
import {feedbackMs} from '../src/play.js'
import {chromium} from 'playwright'
import {existsSync,readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'

let browser,server,url
const errors=[]
before(async()=>{
 process.env.PORT='0'
 ;({server}=await import('../scripts/serve.js'))
 await new Promise(resolve=>server.listening?resolve():server.once('listening',resolve))
 url='http://127.0.0.1:'+server.address().port
 browser=await chromium.launch(existsSync(chromium.executablePath())?{}:{channel:'chrome'})
})
after(async()=>{
 await browser?.close()
 server?.close()
 assert.deepEqual(errors,[])
})
async function setup(extra={}){
 const page=await browser.newPage({locale:'en-US',viewport:{width:390,height:844},hasTouch:true,...extra})
 page.on('pageerror',error=>errors.push(error.message))
 page.setDefaultTimeout(4500)
 await page.goto(url)
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>document.fonts.ready))
 return page
}
const action=name=>'[data-action="'+name+'"]'
async function checkLogo(p,title){
 assert.equal(await p.title(),title)
 assert.equal(await p.getAttribute('h1 img','alt'),title)
 assert.ok(await p.locator('h1 img').evaluate(async img=>{await img.decode();return img.naturalWidth>0}))
}
test('portable file plays without a server or network',async()=>{
 const p=await browser.newPage({offline:true})
 p.on('pageerror',error=>errors.push(error.message))
 await p.goto(pathToFileURL('release/TapRush.html').href)
 await checkLogo(p,'Tap Rush')
 const english=await p.getAttribute('h1 img','src')
 await p.click(action('language'))
 await p.click('[data-n="fa"]')
 await checkLogo(p,'ضربهٔ برق‌آسا')
 const persian=await p.getAttribute('h1 img','src')
 assert.ok(persian.startsWith('data:image/svg+xml;base64,')&&persian!==english)
 await p.click(action('language'))
 await p.click('[data-n="en"]')
 await checkLogo(p,'Tap Rush')
 assert.equal(await p.getAttribute('h1 img','src'),english)
 await p.click(action('quick'))
 assert.equal(await p.locator('.pad').count(),2)
 await p.close()
})
test('PWA works offline and persists Persian, difficulty and seats',async()=>{
 const p=await setup()
 await p.tap(action('language'))
 await p.tap('[data-n="fa"]')
 await p.tap(action('players')+'[data-n="4"]')
 await p.tap(action('difficulty')+'[data-n="3"]')
 await p.context().setOffline(true)
 await p.reload()
 assert.equal(await p.getAttribute('html','dir'),'rtl')
 await checkLogo(p,'ضربهٔ برق‌آسا')
 assert.equal(await p.getAttribute('h1 img','src'),'./logo-fa.svg')
 assert.equal(await p.getAttribute(action('difficulty')+'[data-n="3"]','aria-pressed'),'true')
 await p.tap(action('quick'))
 assert.equal(await p.locator('.pad').count(),4)
 assert.equal(await p.locator('.upper .pad').count(),2)
 await p.keyboard.press('Escape')
 await p.tap(action('home'))
 await p.close()
})
test('default locale follows the device, handles unavailable settings and respects a manual selection',async()=>{
 const p=await setup({locale:'pt-BR'})
 const locale=()=>p.getAttribute('html','lang')
 assert.equal(await locale(),'pt')
 await p.click(action('sound'))
 await p.addInitScript(()=>Object.defineProperty(navigator,'language',{get(){
  if(location.hash==='#blocked')throw Error('Language unavailable')
  return location.hash.slice(1)||undefined
 }}))
 for(const [code,expected] of [['fa-IR','fa'],['zh-Hans-CN','zh'],['ja-JP','en'],['blocked','en'],['','en']]){
  await p.goto(url+'/#'+code)
  await p.reload()
  assert.equal(await locale(),expected)
 }
 await p.click(action('language'))
 await p.click(action('locale')+'[data-n="de"]')
 await p.goto(url+'/#blocked')
 await p.reload()
 assert.equal(await locale(),'de')
 await p.close()
})
test('all eleven language options have offline SVG flags, localized settings and persistent direction',async()=>{
 const p=await setup({locale:'ar-EG',viewport:{width:360,height:720}})
 assert.equal(await p.getAttribute('html','lang'),'ar')
 await p.context().setOffline(true)
 await p.reload()
 for(const [id,t] of Object.entries(languages)){
  await p.click(action('language'))
  assert.equal(await p.locator('.lang .languageFlag').count(),11)
  assert.equal(await p.locator('.lang[aria-pressed=true]').count(),1)
  await p.click(action('locale')+'[data-n="'+id+'"]')
  assert.equal(await p.getAttribute('html','lang'),id)
  assert.equal(await p.getAttribute('html','dir'),t.dir)
  assert.equal(await p.textContent(action('quick')),t.quick)
  await p.click(action('custom'))
  assert.equal(await p.locator('.modeList .row small').count(),29)
  assert.equal(await p.locator('.modeList .row small').last().textContent(),t.games.fitting[1])
  await p.click(action('close'))
 }
 await p.reload()
 assert.equal(await p.getAttribute('html','lang'),'fr')
 await p.close()
})
test('custom mode, wrong touch, first keyboard press, pause and replay',async()=>{
 const p=await setup()
 await p.tap(action('custom'))
 await p.tap('.modeList summary')
 await p.tap(action('selectAll'))
 assert.equal(await p.isDisabled(action('play')),true)
 await p.tap('input[value=flash]')
 await p.tap('[data-id=points][data-n="0"]')
 await p.evaluate(()=>{Math.random=()=>0})
 await p.clock.install({time:new Date(2026,1,1)})
 await p.clock.pauseAt(new Date(2026,1,1,0,0,2))
 await p.tap(action('play'))
 await p.clock.runFor(2400)
 await p.touchscreen.tap(200,720)
 assert.equal(await p.textContent('[data-index="0"] b'),'-1')
 assert.equal(await p.locator('.board.review:not(.white)').count(),1)
 await p.clock.runFor(feedbackMs.normal+900)
 assert.equal(await p.locator('.white').count(),1)
 await p.keyboard.press('a')
 await p.keyboard.press('l')
 assert.equal(await p.textContent('[data-index="0"] b'),'-1')
 assert.equal(await p.textContent('[data-index="1"] b'),'1')
 await p.clock.runFor(feedbackMs.normal-1)
 assert.equal(await p.locator('.board.review.white').count(),1)
 assert.equal(await p.locator('.stage .message').count(),0)
 await p.clock.runFor(1)
 for(let i=0;i<3;i++){
  assert.equal(await p.locator('.winner').count(),1)
  await p.tap(action('replay'))
  await p.keyboard.press('Escape')
  await p.clock.runFor(5000)
  assert.equal(await p.locator('dialog[open]').count(),1)
  await p.tap(action('resume'))
  await p.clock.runFor(3200)
  await p.keyboard.press('l')
  await p.clock.runFor(feedbackMs.normal)
  assert.equal(await p.textContent('.winner b'),'1')
 }
 await p.close()
})
test('leader shrinks, a side tap only flashes orange and opponent stays full width',async()=>{
 const p=await setup()
 await p.tap(action('custom'))
 await p.tap('.modeList summary')
 await p.tap(action('selectAll'))
 await p.tap('input[value=flash]')
 await p.tap('[data-id=points][data-n="5"]')
 await p.evaluate(()=>{Math.random=()=>0})
 await p.clock.install({time:new Date(2026,1,1)})
 await p.clock.pauseAt(new Date(2026,1,1,0,0,2))
 await p.tap(action('play'))
 await p.clock.runFor(3200)
 for(let i=0;i<5;i++){
  await p.keyboard.press('l')
  await p.clock.runFor(feedbackMs.normal+850)
 }
 assert.equal(await p.locator('.moving').count(),1)
 assert.equal(await p.getAttribute('.moving','data-index'),'0')
 assert.equal(await p.locator('.upper .pad').evaluate(e=>e.offsetWidth===e.parentElement.offsetWidth),true)
 const x=await p.locator('.moving').evaluate(el=>el.getBoundingClientRect().left>30?12:378)
 await p.touchscreen.tap(x,745)
 assert.equal(await p.locator('.lane.miss').count(),1)
 assert.equal(await p.textContent('.moving b'),'5')
 await p.clock.runFor(200)
 assert.equal(await p.locator('.lane.miss').count(),0)
 await p.close()
})
test('solo and three player sessions can skip through all modes',async()=>{
 const p=await setup({viewport:{width:1280,height:720}})
 for(const count of [1,3]){
  await p.click(action('players')+'[data-n="'+count+'"]')
  await p.click(action('quick'))
  assert.equal(await p.locator('.pad').count(),count)
  for(let mode=0;mode<10;mode++){
   await p.click(action('pause'))
   await p.click(action('skip'))
  }
  assert.equal(await p.locator('.result').count(),count)
  await p.click(action('home'))
 }
 await p.close()
})


async function challenge(id,difficulty=3,count=2,lang="en",seed=0){
 const p=await setup()
 await p.evaluate(({id,ids,difficulty,count,lang})=>{
  localStorage.setItem('taprush.v1',JSON.stringify({difficulty,count,lang,fast:true,random:false,points:10,excluded:ids.filter(i=>i!==id)}))
 },{id,ids:Object.keys(modes),difficulty,count,lang})
 await p.context().setOffline(true)
 await p.reload()
 await p.clock.install({time:new Date(2026,1,1)})
 await p.clock.pauseAt(new Date(2026,1,1,0,0,2))
 await p.evaluate(value=>{Math.random=()=>value},seed)
 await p.tap(action('custom'))
 await p.tap(action('play'))
 await p.clock.runFor(1100)
 assert.equal(await p.getAttribute('.board','data-mode'),id)
 return p
}
test('flag images load offline and the same country is shown to both players',async()=>{
 const p=await challenge('flags',3,2,'fa')
 const imgs=p.locator('.flagQuiz img')
 assert.equal(await imgs.count(),2)
 assert.deepEqual(await p.locator('.flagQuiz span').allTextContents(),['آرژانتین','آرژانتین'])
 for(const img of await imgs.all()){
  assert.ok(await img.evaluate(async el=>{
   await el.decode()
   return el.src.startsWith('data:image/png;')&&el.naturalWidth===128
  }))
 }
 await p.clock.runFor(800)
 assert.deepEqual(await p.locator('.flagQuiz span').allTextContents(),['استرالیا','استرالیا'])
 await p.close()
})
test('theme persists offline and only System default responds to a system change in play',async()=>{
 const p=await setup({colorScheme:'light'})
 const choose=async name=>{
  await p.tap(action('theme'))
  await p.tap(action('scheme')+'[data-n="'+name+'"]')
 }
 assert.equal(await p.getAttribute('html','data-theme'),'dark')
 await choose('light')
 await p.emulateMedia({colorScheme:'dark'})
 await p.context().setOffline(true)
 await p.reload()
 assert.equal(await p.getAttribute('html','data-theme'),'light')
 await choose('system')
 await p.reload()
 assert.equal(await p.getAttribute('html','data-theme'),'dark')
 await p.tap(action('quick'))
 const fill=()=>p.locator('.board').evaluate(el=>getComputedStyle(el).backgroundColor)
 const dark=await fill()
 await p.emulateMedia({colorScheme:'light'})
 await p.waitForSelector('html[data-theme=light]')
 assert.notEqual(await fill(),dark)
 await p.tap('.pauseBtn')
 await p.tap(action('home'))
 await choose('dark')
 assert.equal(await p.getAttribute('html','data-theme'),'dark')
 await p.close()
})
test('only the hitter gets praise, all opponents get their own quip, and mistakes are private',async()=>{
 for(const [count,key,hitter] of [[1,'Space',0],[2,'a',1],[3,'l',1],[4,'a',3]]){
  const p=await challenge('flash',1,count)
  const lane=p.locator('.lane:has([data-index="'+hitter+'"])')
  await p.keyboard.press(key)
  assert.equal(await p.locator('.quip').count(),1)
  assert.equal(await lane.locator('.quip .minus').count(),1)
  await p.clock.runFor(feedbackMs.fast)
  assert.equal(await p.locator('.quip').count(),0)
  await p.clock.runFor(900)
  await p.keyboard.press(key)
  assert.equal(await lane.locator('.quip .plus').count(),1)
  assert.equal(await p.locator('.quip .minus').count(),count-1)
  assert.equal(new Set(await p.locator('.quip').allTextContents()).size,count)
  assert.ok((await p.locator('.pad b').allTextContents()).every(score=>score==='0'))
  assert.equal(await p.locator('.board .quip').count(),0)
  await p.close()
 }
})
test('Find Circle starts behind every square and moves slowly on Insane',async()=>{
 const p=await challenge('circle')
 await p.clock.runFor(1080)
 const pos=()=>p.locator('.hunt circle').evaluate(c=>{
  const {e,f}=c.transform.baseVal.getItem(0).matrix
  return [e,f]
 })
 assert.equal(await p.locator('.hunt > circle:first-child').count(),1)
 assert.equal(await p.locator('.hunt > rect').count(),44)
 const [x,y]=await pos()
 await p.clock.runFor(1000)
 const [u,v]=await pos()
 const traveled=Math.hypot(u-x,v-y)
 assert.ok(traveled>0&&traveled<24)
 await p.keyboard.press('l')
 assert.equal(await p.locator('.found .hunt rect').first().evaluate(r=>getComputedStyle(r).fill),'none')
 assert.equal(await p.locator('.lane:has([data-index="0"]) .quip .plus').count(),1)
 assert.equal(await p.locator('.upper .quip .minus').count(),1)
 await p.close()
})
test('Insane Color Names shrinks its bar towards the center and changes at 400 ms',async()=>{
 const p=await challenge('colors')
 const word=()=>p.textContent('.stage .flip')
 const start=await word()
 const bar=p.locator('.timeBar')
 const full=await bar.boundingBox()
 await p.clock.runFor(200)
 const half=await bar.boundingBox()
 assert.ok(Math.abs(half.height/full.height-.5)<.03)
 assert.ok(Math.abs(half.y+half.height/2-full.y-full.height/2)<1)
 await p.clock.runFor(199)
 assert.equal(await word(),start)
 await p.clock.runFor(1)
 assert.notEqual(await word(),start)
 await p.close()
})
test('right and wrong taps keep the exact static prompt and freeze the timer',async()=>{
 assert.ok(feedbackMs.normal>1150&&feedbackMs.fast>1000&&feedbackMs.normal>feedbackMs.fast)
 for(const [id,ms,good] of [['colors',500,true],['items',410,false],['five',720,false],['math',300,true],['mouse',300,true],['flags',400,true],['capitals',200,true]]){
  const p=await challenge(id)
  await p.clock.runFor(ms)
  const snapshot=()=>p.locator('.stage').innerHTML()
  const before=await snapshot()
  await p.keyboard.press('l')
  assert.equal(await p.locator('.pad.good').count(),Number(good),id)
  const bar=await p.locator('.timeBar').boundingBox()
  assert.ok(bar&&bar.height>0)
  assert.ok(before===await snapshot(),id)
  await p.clock.runFor(feedbackMs.fast-1)
  assert.ok(before===await snapshot(),id)
  assert.deepEqual(await p.locator('.timeBar').boundingBox(),bar)
  await p.clock.runFor(1)
  assert.equal(await p.locator('.review').count(),0)
  await p.close()
 }
})
test('moving shapes stay frozen during feedback and pause; repeat inputs cannot score',async()=>{
 for(const id of ['count','sad','circle','collision']){
  const p=await challenge(id)
  await p.clock.runFor(200)
  await p.touchscreen.tap(200,720)
  assert.equal(await p.locator('.stage .message').count(),0)
  const frozen=await p.locator('.stage').innerHTML()
  assert.ok(frozen.length>0)
  await p.clock.runFor(400)
  await p.keyboard.press('a')
  assert.equal(await p.textContent('[data-index="1"] b'),'0')
  await p.tap('.pauseBtn')
  await p.clock.runFor(3000)
  await p.tap(action('resume'))
  await p.clock.runFor(feedbackMs.fast-401)
  assert.ok(await p.locator('.stage').innerHTML()===frozen,id)
  assert.equal(await p.locator('.review').count(),1)
  await p.clock.runFor(1)
  assert.equal(await p.locator('.review').count(),0)
  await p.close()
 }
})
test('items show one image immediately and fill in sequence while offline',async()=>{
 for(const id of ['items','five']){
  const p=await challenge(id)
  assert.equal(await p.locator('.tile').count(),6)
  for(let n=0;n<8;n++){
   assert.equal(await p.locator('.tile img').count(),Math.min(n+1,6))
   await p.clock.runFor(300)
  }
  assert.ok(await p.locator('.tile img').evaluateAll(imgs=>imgs.every(x=>x.naturalWidth>0)))
  await p.close()
 }
})
test('dice leave the prompt intact after both good and bad taps',async()=>{
 for(const [delay,result] of [[100,'bad'],[1050,'good']]){
  const p=await challenge('dice')
  await p.clock.runFor(delay)
  const rule=await p.locator('.rule').allTextContents()
  await p.keyboard.press('l')
  assert.equal(await p.locator('.pad.'+result).count(),1)
  assert.deepEqual(await p.locator('.rule').allTextContents(),rule)
  assert.equal(await p.locator('.totals').count(),0)
  await p.close()
 }
})
test('countdown scores the inclusive zero to ten-second window and shows the signed offset',async()=>{
 const p=await challenge('countdown',1)
 let score=0
 for(const [duration,expected,good] of [[5370,'−0.63',false],[5990,'−0.01',false],[6000,'+0',true],[6460,'+0.46',true],[7050,'+1.05',true],[13000,'+7',true],[16000,'+10',true]]){
  assert.equal(await p.textContent('.digits'),'6')
  await p.clock.runFor(duration)
  assert.equal(await p.textContent('.digits'),'?')
  if(duration===13000)await p.touchscreen.tap(200,720)
  else await p.keyboard.press('l')
  score+=good?1:-1
  assert.equal(await p.textContent('.deviation'),expected+' seconds')
  assert.equal(await p.textContent('[data-index="0"] b'),String(score))
  assert.equal(await p.locator('.digits .deviation').count(),2)
  assert.equal(await p.locator('.rule .deviation').count(),0)
  assert.equal(await p.locator('.pad.good').count(),Number(good))
  await p.clock.runFor(feedbackMs.fast)
 }
 await p.clock.runFor(16001)
 assert.equal(await p.textContent('.digits'),'6')
 assert.equal(await p.textContent('[data-index="0"] b'),String(score))
 assert.equal(await p.locator('.deviation').count(),0)
 await p.close()
})
test('the dark playfield uses neutral gray and time spent paused does not count',async()=>{
 const p=await challenge('countdown',3)
 assert.equal(await p.locator('.board').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(40, 40, 40)')
 await p.clock.runFor(8000)
 await p.tap('.pauseBtn')
 await p.clock.runFor(14000)
 await p.tap(action('resume'))
 await p.clock.runFor(10000)
 await p.keyboard.press('a')
 assert.equal(await p.textContent('.deviation'),'+7 seconds')
 assert.equal(await p.textContent('[data-index="1"] b'),'1')
 await p.close()
})
test('target reveal stays visible throughout fast feedback',async()=>{
 for(const [id,ms,selector] of [['circle',1100,'.found circle'],['sad',1500,'.found .unhappy']]){
  const p=await challenge(id)
  await p.clock.runFor(ms)
  await p.touchscreen.tap(200,720)
  assert.equal(await p.locator('.pad.good').count(),1)
  await p.clock.runFor(feedbackMs.fast-1)
  assert.equal(await p.locator(selector).count(),1)
  await p.clock.runFor(1)
  assert.equal(await p.locator(selector).count(),0)
  await p.close()
 }
})
test('collision freezes during pause and reveals actual contact on both outcomes',async()=>{
 const p=await challenge('collision')
 await p.clock.runFor(320)
 const points=()=>p.getAttribute('polygon','points')
 await p.tap('.pauseBtn')
 const frozen=await points()
 await p.clock.runFor(5000)
 assert.equal(await points(),frozen)
 await p.tap(action('resume'))
 await p.keyboard.press('l')
 assert.equal(await p.locator('.pad.bad').count(),1)
 assert.equal(await p.locator('.collision rect').count(),0)
 const atHit=await points()
 await p.clock.runFor(feedbackMs.fast)
 assert.equal(await p.locator('.collision rect').count(),1)
 assert.notEqual(await points(),atHit)
 await p.clock.runFor(710)
 await p.keyboard.press('a')
 assert.equal(await p.locator('.pad.good').count(),1)
 assert.equal(await p.locator('.collision rect').count(),0)
 await p.close()
})

test('the first win blinks for both games after the piece has landed',async()=>{
 for(const [id,time,n] of [['four',16*305+130,4],['line',6*300+50,3]]){
  const p=await challenge(id)
  await p.clock.runFor(time)
  await p.keyboard.press('l')
  assert.equal(await p.locator('.pad.good').count(),1,id)
  const winners=p.locator('.showWin .win')
  assert.equal(await winners.count(),n)
  assert.equal(await winners.first().evaluate(el=>getComputedStyle(el).animationName),'winPulse')
  await p.close()
 }
})
test('new animated modes score offline and reveal the target on a correct tap',async()=>{
 for(const [id,ms,selector] of [
  ['arrow',80,'.aligned.arrow'],['tee',80,'.aligned.tee'],['tracks',80,'.aligned.tracks'],
  ['cars',2205,'.carFound'],['pairs',1050,'.paired'],['fitting',400,'.fitting circle'],
  ['animals',240,'.stencil.target'],['flying',240,'.stencil.target'],['manmade',240,'.stencil.target'],
  ['positive',3450,'.positiveSign']
 ]){
  const p=await challenge(id)
  await p.clock.runFor(ms)
  await p.touchscreen.tap(155,728)
  assert.equal(await p.locator('.pad.good').count(),1,id)
  assert.ok(await p.locator(selector).count(),id)
  if(id==='cars'){
   await p.locator('.car:last-child').evaluate(el=>el.getAnimations().forEach(a=>a.finish()))
   const road=await p.locator('.road').boundingBox(),car=await p.locator('.car:last-child').boundingBox()
   for(const [a,b] of [['x','width'],['y','height']])assert.ok(Math.abs(road[a]+road[b]/2-car[a]-car[b]/2)<1)
  }
  await p.close()
 }
})

test('a miss aligns unequal bars and preserves the exact lengths',async()=>{
 for(const id of ['arrow','tee','tracks']){
  const p=await challenge(id,0,2,'fa',.78)
  await p.clock.runFor(450)
  const bars=p.locator('.illusion rect')
  const lengths=()=>bars.evaluateAll(nodes=>nodes.map(el=>el.width.baseVal.value))
  const before=await lengths()
  assert.notEqual(before[0],before[1])
  await p.keyboard.press('l')
  assert.equal(await p.locator('.pad.bad').count(),1)
  await bars.last().evaluate(el=>el.getAnimations().forEach(a=>a.finish()))
  const matrix=await bars.last().evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).toString())
  assert.match(matrix,/^matrix\(1, 0, 0, 1, 0, -?\d+\)$/)
  assert.deepEqual(await lengths(),before)
  await p.close()
 }
})
test('Persian geography keeps both values aligned with the named countries on a miss',async()=>{
 for(const id of ['area','population']){
  const p=await challenge(id,3,2,'fa',.84)
  const grid=p.locator('.countryQuiz').last()
  assert.equal(await grid.locator('span').first().isVisible(),false)
  await p.keyboard.press('a')
  assert.equal(await p.locator('.pad.bad').count(),1)
  for(const i of [0,1]){
   const name=await grid.locator('bdi').nth(i).boundingBox()
   const value=await grid.locator('span').nth(i).boundingBox()
   assert.ok(Math.abs(value.x+value.width/2-name.x-name.width/2)<1)
  }
  assert.equal(await grid.locator('strong').evaluate(el=>getComputedStyle(el).direction),'ltr')
  const sizes=await grid.evaluate(e=>['bdi','strong'].map(s=>parseFloat(getComputedStyle(e.querySelector(s)).fontSize)/parseFloat(getComputedStyle(e).fontSize)))
  assert.ok(Math.abs(sizes[0]-1.5)<.01&&Math.abs(sizes[1]-3.78)<.01)
  await p.close()
 }
})

test('Fitting Ball starts a fresh pass after an incorrect tap',async()=>{
 const p=await challenge('fitting',3,2,'en',.61)
 const x=()=>p.getAttribute('.fitting circle','cx')
 const initial=await x()
 await p.clock.runFor(210)
 await p.keyboard.press('l')
 assert.equal(await p.locator('.pad.bad').count(),1)
 assert.notEqual(await x(),initial)
 await p.clock.runFor(feedbackMs.fast)
 assert.equal(await x(),initial)
 await p.close()
})
test('wrong taps preserve in-progress boards, including remaining bar time',async()=>{
 for(const id of ['circle','cars','dice','items','five','line','four','sad','pairs','animals','flying','manmade']){
  const p=await challenge(id,3,2,'en',.61)
  await p.clock.runFor(id==='items'||id==='five'?425:210)
  const before=await p.locator('.stage').evaluate(el=>{
   window.savedScene=el.firstElementChild
   return el.querySelectorAll('img').length
  })
  await p.keyboard.press('l')
  assert.equal(await p.locator('.pad.bad').count(),1,id)
  const frozen=await p.locator('.stage').innerHTML()
  await p.clock.runFor(feedbackMs.fast)
  assert.ok(await p.locator('.stage').evaluate(el=>el.firstElementChild===window.savedScene),id)
  assert.ok(frozen===await p.locator('.stage').innerHTML(),id)
  if(['dice','items','five'].includes(id)){
   await p.clock.runFor(id==='dice'?791:176)
   assert.equal(await p.locator('.stage img').count(),before+1)
  }else{
   await p.clock.runFor(id==='sad'?600:120)
   assert.notEqual(frozen===await p.locator('.stage').innerHTML(),true,id)
  }
  await p.close()
 }
})
test('continuous Count Shapes and Tracks retain geometry through several timer boundaries',async()=>{
 for(const [id,selector,changing,time] of [['tracks','.guides','.bars',800],['count','.box','.comparison',4000]]){
  const p=await challenge(id)
  await p.evaluate(selector=>{window.saved=document.querySelector(selector)},selector)
  const before=await p.locator(changing).innerHTML()
  await p.clock.runFor(time+1)
  assert.ok(await p.evaluate(selector=>window.saved===document.querySelector(selector),selector))
  if(id==='count')assert.notEqual(before,await p.locator(changing).innerHTML())
  else{
   const rotation=await p.getAttribute('.illusion>g','transform')
   assert.equal(rotation,'rotate(9.6)')
   await p.keyboard.press('l')
   assert.equal(await p.locator('.align').evaluate(e=>getComputedStyle(e).transitionDuration),'1s')
   await p.clock.runFor(feedbackMs.fast)
   assert.ok(await p.evaluate(selector=>window.saved===document.querySelector(selector),selector))
   assert.equal(await p.locator('.aligned').count(),0)
   assert.ok(Math.abs(parseFloat((await p.getAttribute('.illusion>g','transform')).slice(7))-9.612)<.01)
  }
  await p.close()
 }
})
test('About, selection bars, random game limit and quick-game length',async()=>{
 const p=await setup()
 await p.tap(action('about'))
 const {version}=JSON.parse(readFileSync('package.json','utf8'))
 assert.equal(await p.locator('.about bdi').first().textContent(),version)
 assert.match(await p.textContent('dialog'),/MiKoronjoo/)
 const repo=p.locator('.about a.repository')
 assert.equal(await repo.getAttribute('href'),'https://github.com/MiKoronjoo/tap-rush')
 assert.equal(await repo.getAttribute('dir'),'ltr')
 assert.equal(await repo.getAttribute('target'),'_blank')
 assert.ok(await repo.isVisible())
 await p.tap(action('close'))
 await p.tap(action('custom'))
 await p.tap('[data-id=points][data-n="2"]')
 await p.tap('[data-id=modeCount][data-n="3"]')
 await p.tap(action('play'))
 assert.equal(await p.textContent('.progress'),'1/50/3')
 await p.keyboard.press('Escape')
 await p.tap(action('home'))
 await p.tap(action('quick'))
 assert.equal(await p.textContent('.progress'),'1/100/2')
 await p.close()
})
test('the first of three players gets a moving pad after a five-point lead',async()=>{
 const p=await challenge('flash',0,3)
 for(let i=0;i<5;i++){
  await p.clock.runFor(900)
  await p.keyboard.press('Space')
  await p.clock.runFor(feedbackMs.fast)
 }
 assert.equal(await p.locator('.pad.moving').count(),1)
 assert.equal(await p.getAttribute('.moving','data-index'),'0')
 await p.close()
})

test('seven consecutive misses end a quick round and advance to a different game',async()=>{
 const p=await setup()
 await p.clock.install({time:new Date(2026,1,1)})
 await p.clock.pauseAt(new Date(2026,1,1,0,0,2))
 await p.evaluate(()=>{Math.random=()=>.999})
 await p.tap(action('quick'))
 await p.clock.runFor(2300)
 for(let i=0;i<7;i++){
  assert.equal(await p.getAttribute('.board','data-mode'),'flash')
  await p.keyboard.press('l')
  await p.clock.runFor(feedbackMs.normal)
 }
 assert.equal(await p.textContent('[data-index="0"] b'),'-7')
 assert.equal(await p.getAttribute('.board','data-mode'),'colors')
 assert.equal(await p.textContent('.progress'),'2/100/2')
 await p.close()
})


test('a Count Shapes miss changes just the question and restarts the entire bar',async()=>{
 const p=await challenge('count',3,2,'fa',.65)
 const question=()=>p.locator('.comparison').innerHTML()
 const initial=await question()
 const height=async()=> (await p.locator('.timeBar').boundingBox()).height
 const full=await height()
 await p.clock.runFor(1610)
 await p.keyboard.press('l')
 assert.equal(await p.locator('.pad.bad').count(),1)
 await p.evaluate(()=>{window.field=document.querySelector('.box')})
 const snapshot=await p.locator('.box').innerHTML()
 assert.ok(await height()<full*.62)
 await p.clock.runFor(feedbackMs.fast)
 assert.ok(await p.evaluate(()=>window.field===document.querySelector('.box')))
 assert.ok(snapshot===await p.locator('.box').innerHTML())
 assert.notEqual(await question(),initial)
 assert.ok(await height()>full*.99)
 const second=await question()
 await p.clock.runFor(3999)
 assert.equal(await question(),second)
 await p.clock.runFor(1)
 assert.notEqual(await question(),second)
 await p.close()
})
test('unclaimed XO keeps playing after a line until the ninth move',async()=>{
 const p=await challenge('line')
 const pieces=()=>p.locator('.xo .piece>*').count()
 await p.clock.runFor(6*300)
 assert.equal(await pieces(),7)
 await p.clock.runFor(600)
 assert.equal(await pieces(),9)
 await p.clock.runFor(300)
 assert.equal(await pieces(),1)
 await p.close()
})
test('positive review has no numeric counter and restarts with all minus signs on a miss',async()=>{
 const p=await challenge('positive',1,2,'fa',.62)
 await p.clock.runFor(1500)
 const path=()=>p.getAttribute('.positiveSign','d')
 const before=await path()
 await p.keyboard.press('l')
 assert.equal(await p.locator('.pad.bad').count(),1)
 await p.clock.runFor(950)
 assert.notEqual(before,await path())
 assert.equal(await p.locator('.signResult').count(),0)
 assert.equal(await p.locator('.rule').last().textContent(),'تعداد مثبت‌ها بیشتر از منفی‌هاست؟')
 await p.clock.runFor(feedbackMs.fast-950)
 assert.equal(await path(),'')
 assert.equal(await p.getAttribute('.signs','viewBox'),'0 0 13 9')
 await p.clock.runFor(100)
 assert.notEqual(await path(),'')
 await p.close()
})
test('a white screen miss does not restart the hidden delay',async()=>{
 const p=await challenge('flash')
 await p.clock.runFor(720)
 await p.keyboard.press('l')
 await p.clock.runFor(feedbackMs.fast+129)
 assert.equal(await p.locator('.board.white').count(),0)
 await p.clock.runFor(1)
 assert.equal(await p.locator('.board.white').count(),1)
 await p.close()
})
