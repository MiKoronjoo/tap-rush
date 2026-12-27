import test from 'node:test'
import assert from 'node:assert/strict'
import { Match, handicap, seats, keys, wander } from '../src/engine.js'
import { modes } from '../src/modes.js'
import { winningCells } from '../src/lines.js'
const hasLine=cells=>winningCells(cells,3,3).size>0
import { equation, isPrime, itemsMatch, itemFrames } from '../src/cards.js'
import { connect, makeMaze, trace } from '../src/maze.js'
import { compare, countTask, touching, palettes, circleDelay } from '../src/motion.js'
import { places, worldPrompt } from '../src/world.js'
import { existsSync } from 'node:fs'
import { languages } from '../src/i18n.js'
import { countdown } from '../src/clock.js'
import { chances, boardPicker, promptChance } from '../src/random.js'

test('timed prompts use each base rate through eight misses and then ramp until a hit',t=>{
 const rng=t.mock.method(Math,'random',()=>0)
 for(const [d,base] of [.4,.4,.3,.25].entries()){
  const prompts=chances(d)
  const choose=boardPicker(d)
  const next=()=>choose([false,true],Boolean)
  rng.mock.mockImplementation(()=>base)
  for(let i=0;i<8;i++){
   assert.equal(promptChance(d,i),base)
   assert.equal(prompts.next().value,false)
   assert.equal(next(),false)
  }
  assert.equal(promptChance(d,8),Math.round(base*100+15)/100)
  assert.equal(prompts.next().value,true)
  assert.equal(next(),true)
  assert.equal(prompts.next().value,false)
  assert.equal(next(),false)
  assert.equal(promptChance(d,15),1)
  rng.mock.mockImplementation(()=>base-.001)
  assert.equal(prompts.next().value,true)
  assert.equal(next(),true)
 }
})

test('each independent bar mode uses the selected difficulty for its truth value',t=>{
 const rng=t.mock.method(Math,'random',()=>0)
 for(const [difficulty,rate] of [.4,.4,.3,.25].entries()){
  for(const id of 'colors math mouse capitals flags count arrow tee tracks population area abc animals flying manmade'.split(' ')){
   for(const roll of [rate-.001,rate]){
    rng.mock.mockImplementation(()=>roll)
    const frame=modes[id]({difficulty,lang:'en',t:languages.en,num:String,count:2}).next().value
    assert.equal(frame.valid,roll<rate,id+' '+difficulty)
   }
  }
 }
})

test('every difficulty judges before rounding and gives ten seconds after zero',()=>{
 const ctx={t:languages.fa,lang:'fa',num:String}
 const node={classList:{toggle(){}}}
 const stage={querySelectorAll:()=>[node]}
 for(let d=0;d<4;d++){
  const frame=countdown(d)
  for(const [offset,expected] of [[-10,false],[-1,false],[0,true],[7000,true],[10000,true],[10001,false]]){
   const elapsed=frame.onset+offset
   assert.equal(frame.tick(elapsed,stage,ctx),expected)
   frame.reveal(elapsed,stage,ctx,expected)
   const message=node.innerHTML
   if(offset===-10)assert.match(message,/−۰٫۰۱/)
   if(offset===7000)assert.match(message,/\+۷<\/bdi> <small>ثانیه/)
  }
 }
})

test('a live challenge accepts only the first hit and tracks correct hits per mode',()=>{
 const game=new Match({count:4,modes:['flash','math'],points:2})
 assert.equal(game.hit(0,0),undefined)
 game.present(false,0)
 assert.equal(game.hit(3,10).delta,-1)
 assert.equal(game.hit(1,11),undefined)
 game.advance()
 assert.equal(game.progress,0)
 for(let i=0;i<2;i++){
  game.present(true,100)
  assert.equal(game.hit(0,280+i).delta,1)
  assert.equal(game.hit(1,281+i),undefined)
  game.advance()
 }
 assert.deepEqual(game.scores,[2,0,0,-1])
 assert.equal(game.mode,'math')
 assert.equal(game.best,180)
 game.advance(true)
 assert.equal(game.phase,'done')
})
test('mistakes can optionally advance a mode',()=>{
 const game=new Match({count:1,modes:['flash'],points:1,loss:true})
 game.present(false,100)
 game.hit(0,200)
 game.advance()
 assert.equal(game.phase,'done')
 assert.equal(game.best,null)
})
test('adaptive pad applies to duel leaders and the lone seat of a three-player game',()=>{
 assert.equal(handicap([4,0],0,true),null)
 assert.equal(handicap([5,0],1,true),null)
 assert.ok(handicap([8,1,1],0,true))
 assert.equal(handicap([8,1,4],0,true),null)
 assert.equal(handicap([1,8,1],1,true),null)
 assert.equal(handicap([7,0],0,false),null)
 const first=handicap([1,-4],0,true),next=handicap([0,8],1,true)
 assert.ok(first.width>next.width&&first.seconds>next.seconds)
})
test('adaptive motion reverses away from edges, varies velocity and stays in the lane',()=>{
 const turn=wander(1,()=>0)
 const first=turn(0),mid=turn(100),peak=turn(205),back=turn(280)
 assert.ok(first<mid&&mid<peak&&peak<.5&&back<peak)
 assert.ok(mid-first<peak-mid)
 const straight=wander(1,()=>.9)
 assert.ok(straight(0)>straight(280))
 for(let d=5;d<=20;d++){
  const at=wander(handicap([d,0],0,true).seconds)
  for(let ms=0;ms<18000;ms+=16){
   const x=at(ms)
   assert.ok(x>=0&&x<=1)
  }
 }
})
test('each seat has a distinct key',()=>{
 for(let n=1;n<=4;n++){
  assert.equal(new Set(keys[n]).size,n)
  assert.deepEqual(seats[n].flat().sort(),Array.from({length:n},(_,i)=>i))
 }
})
test('new translations cover the menu, feedback, prompts, countries and capitals',()=>{
 assert.equal(Object.keys(languages).length,11)
 for(const [lang,t] of Object.entries(languages)){
  for(const key of Object.keys(languages.en))assert.ok(t[key],lang+' '+key)
  assert.equal(t.colors.length,8)
  assert.equal(t.levels.length,4)
  assert.ok(new Set(t.outpaced).size>=3)
  assert.equal(t.dir,['ar','fa'].includes(lang)?'rtl':'ltr')
  if(['en','fa'].includes(lang))continue
  for(const [code] of places){
   assert.equal(t.places[code]?.length,2)
   assert.ok(t.places[code].every(Boolean))
  }
 }
})
test('countdown prompts focus on zero in all languages',()=>{
 assert.equal(languages.fa.games.countdown[1],'هر موقع شمارنده به صفر رسید بزن!')
 for(const t of Object.values(languages))assert.doesNotMatch(t.games.countdown[1],/10|۱۰|١٠/)
})
test('all modes support all 11 languages and all four levels',()=>{
 assert.ok(hasLine([1,0,0,0,1,2,2,0,1]))
 assert.ok(!hasLine([1,0,0,0,2,2,2,0,1]))
 assert.equal(Object.keys(modes).length,29)
 for(const [lang,t] of Object.entries(languages)){
  for(const [id,create] of Object.entries(modes)){
   assert.equal(t.games[id].length,2)
   for(let difficulty=0;difficulty<4;difficulty++){
    const frames=create({difficulty,lang,t,num:String,count:2})
    for(let n=0;n<10;n++){
     const {html,duration,tick,valid,bar}=frames.next().value
     assert.ok(!html.includes('undefined'))
     assert.ok(duration>0)
     assert.ok(tick||typeof valid==='boolean')
     assert.equal(!!bar,id==='flash'?valid:!['circle','collision','countdown','sad','four','pairs','positive','cars','fitting'].includes(id))
    }
   }
  }
 }
})
test('maze follows crossing strands independently and all mirrored tiles are reversible',()=>{
 assert.deepEqual(trace([[{id:0}],[{id:0}]],0),{right:true,row:0})
 assert.deepEqual(trace([[{id:3}],[{id:3}]],0),{right:true,row:1})
 assert.deepEqual(trace([[{id:3}],[{id:6}]],0),{right:false,row:1})
 for(let id=0;id<9;id++)for(const tile of [{id},{id,x:true},{id,y:true}]){
  for(let port=0;port<6;port++){
   const next=connect(tile,port)
   assert.notEqual(next,port)
   assert.equal(connect(tile,next),port)
  }
 }
 for(let i=0;i<1000;i++){
  const valid=i%3===0
  const {grid,mouse,cheese}=makeMaze(i%4,valid)
  assert.equal(grid.length,i%4===3?5:4)
  assert.ok(grid.every(row=>row.length===grid.length))
  const exit=trace(grid,mouse)
  assert.equal(exit.right&&exit.row===cheese,valid)
 }
})
test('both item games fill one slot at a time and wrap after the sixth',()=>{
 for(const five of [false,true]){
  const frames=itemFrames(five)
  let prev=frames.next().value.cells, misses=0
  assert.equal(prev.filter(Boolean).length,1)
  assert.ok(prev[0])
  for(let n=0;n<500;n++){
   const {cells,changed,valid}=frames.next().value
   assert.equal(changed,[1,2,5,4,3,0][n%6])
   assert.notEqual(cells[changed],prev[changed])
   assert.ok(cells[changed])
   assert.ok(cells.every((v,i)=>i===changed||v===prev[i]))
   assert.equal(valid,itemsMatch(cells,five))
   prev=cells
   misses=valid?0:misses+1
   assert.ok(misses<=18)
  }
 }
 assert.equal(itemsMatch([1,2,3,4,5,null],true),true)
 assert.equal(itemsMatch([1,2,1,3,4,1],false),true)
 assert.equal(itemsMatch([1,2,1,3,4,2],false),false)
})
test('equations, comparisons and primes have the requested truth value',()=>{
 assert.equal(isPrime(1),false)
 assert.equal(isPrime(2),true)
 assert.equal(isPrime(69),false)
 assert.equal(isPrime(97),true)
 for(let n=0;n<120;n++)for(const valid of [true,false]){
  for(let k=0;k<3;k++){
   const frame=equation(valid,n%4,'en',languages.en,k)
   assert.equal(frame.valid,valid)
  }
 }
})
test('geography uses distinct countries for decoys and only available flags',()=>{
 for(const row of places)assert.ok(existsSync('drawable/'+row[0]+'flag.png'))
 for(const lang of ['fa','en'])for(const flag of [true,false]){
  for(const valid of [true,false]){
   const {country,other}=worldPrompt(places,flag,valid,lang)
   assert.equal(country===other,valid)
   assert.equal(country[lang==='fa'?4:2]===other[lang==='fa'?4:2],valid)
  }
 }
})
test('moving shape counts agree with the displayed operator and operands',()=>{
 for(let i=0;i<500;i++){
  const valid=i%3===0
  const task=countTask(i%4,valid)
  const amount=id=>task.ids.filter(value=>value===id).length
  assert.equal(compare(amount(task.a),task.op,task.byShape?amount(task.b):task.n),valid)
 }
})
test('polygon contact includes edges but excludes gaps even if bounding boxes overlap',()=>{
 const tri=[[0,0],[4,0],[0,4]]
 assert.ok(touching(tri,[[2,2],[5,4],[4,5]]))
 assert.ok(!touching(tri,[[2.1,2],[5,4],[4,5]]))
 assert.ok(touching(tri,[[1,1],[2,1],[1,2]]))
 assert.deepEqual(palettes.map(p=>p.length),[1,3,6,6])
})


test('all timed modes have exact bar durations in every difficulty',()=>{
 for(const [ids,times] of [
  ['flash items five',[2000,1000,500,300]],
  ['colors',[2000,1000,500,400]],
  ['capitals population area',[2000,2000,1500,1500]],
  ['flags arrow tee tracks',[3000,1500,1000,800]],
  ['abc',[6000,4000,2000,1000]],
  ['math',[4000,3500,3000,2500]],
  ['mouse',[5600,4600,3650,2800]],
  ['count',[4000,4000,4000,4000]],
  ['line animals flying manmade',[1000,800,500,300]],
  ['dice',[4000,2000,1500,1000]]
 ]){
  for(const id of ids.split(' '))times.forEach((time,difficulty)=>{
   const frames=modes[id]({difficulty,lang:'en',t:languages.en,num:String,count:2})
   for(let i=0;i<8;i++){
    const f=frames.next().value
    if(id==='flash'&&!f.white)continue
    assert.ok(f.bar,id)
    assert.equal(f.duration,time,id)
   }
  })
 }
})
test('Countdown hides precisely at 2 or within a fractional elapsed time window',()=>{
 for(const [d,lo,hi,after] of [[0,5,8,0],[1,6,9,3000],[2,9,12,3000],[3,11,15,2000]]){
  for(let i=0;i<100;i++){
   const f=countdown(d),node={classList:{toggle(){}}}
   const at=ms=>{f.tick(ms,{querySelectorAll:()=>[node]},{num:String});return node.textContent}
   assert.ok(+at(0)>=lo&&+at(0)<=hi)
   assert.notEqual(at(d?after-1:f.onset-2001),'?')
   assert.equal(at(d?after+1000:f.onset-2000),'?')
  }
 }
})
test('circle arrival follows the exact cumulative distribution',()=>{
 assert.equal(circleDelay(.15),5000)
 assert.equal(circleDelay(.575),10000)
 assert.equal(circleDelay(1),15000)
})
test('random subsets are unique, capped to the pool and optionally kept in menu order',()=>{
 const pool=Object.keys(modes)
 for(const random of [true,false])for(const modeCount of [0,1,2,3,5,10,15,20,50]){
  const game=new Match({count:2,modes:pool,modeCount,random})
  assert.equal(new Set(game.order).size,Math.min(pool.length,modeCount||pool.length))
  if(!random)assert.deepEqual(game.order,pool.filter(id=>game.order.includes(id)))
 }
})
test('n+5 accepted hits end a mode across all players even if every hit was a mistake',()=>{
 for(const points of [1,2,3,4,5,10,20,100]){
  const m=new Match({count:3,points,modes:['items','cars']})
  for(let i=0;i<points+5;i++){
   assert.equal(m.mode,'items')
   m.present(false,0)
   m.hit(i%3,22)
   m.hit(0,23)
   m.advance()
  }
  assert.equal(m.mode,'cars')
  assert.equal(m.attempts,0)
  assert.equal(m.scores.reduce((a,b)=>a+b),-points-5)
 }
})

test('ball transit and polygon motion use the new speed multipliers at every level',t=>{
 t.mock.method(Math,'random',()=>.5)
 for(let difficulty=0;difficulty<4;difficulty++){
  const ball=modes.fitting({difficulty}).next().value
  const collision=modes.collision({difficulty}).next().value
  assert.ok(Math.abs(ball.duration-600/[.17,.23,.31,.405][difficulty]/3)<.001)
  assert.equal(collision.duration,[5200,4150,3300,2500][difficulty]/2)
 }
})
