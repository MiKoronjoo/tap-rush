import test from 'node:test'
import assert from 'node:assert/strict'
import {modes} from '../src/modes.js'
import {turns,winningCells} from '../src/lines.js'
import {rolls} from '../src/tiles.js'
import {shiftPluses,signs,sizes,sortProgress} from '../src/positive.js'
import {places,placeName} from '../src/world.js'
import {stats} from '../src/stats.js'
import {languages} from '../src/i18n.js'
import {picture} from '../dist/pictures.js'

test('both diagonals, horizontal and vertical, never across row boundaries',()=>{
 for(const [w,n] of [[3,3],[7,4]]){
  for(const delta of [1,w,w-1,w+1]){
   const indices=Array.from({length:n},(_,i)=>(delta===w-1?w-1:0)+i*delta)
   const cells=Array(w*n).fill(0)
   indices.forEach(i=>cells[i]=2)
   assert.deepEqual(winningCells(cells,w,n),new Set(indices))
  }
  const wrap=Array(w*2).fill(0)
  wrap.fill(1,w-1,w-1+n)
  assert.equal(winningCells(wrap,w,n).size,0)
 }
})
test('4 Wins fills every cell in either direction, XO opens with a move',()=>{
 for(const four of [true,false])for(let i=0;i<60;i++){
  const up=!!(i%2)
  const game=[...turns(four,up)]
  if(four)assert.equal(game.length,36)
  else assert.equal(game[0].cells.filter(Boolean).length,1)
  for(let n=1;n<game.length;n++){
   const {cells,index}=game[n],previous=game[n-1]
   if(previous.wins.size)assert.ok(game[n].wins.size>=previous.wins.size)
   assert.equal(cells[index],1+(four?n-1:n)%2)
   assert.equal(cells.filter((v,j)=>v!==previous.cells[j]).length,1)
   if(four)assert.ok(up?index<7||previous.cells[index-7]:index>=28||previous.cells[index+7])
  }
  assert.ok(game.at(-1).cells.every(Boolean))
  assert.equal(game.length,four?36:9)
 }
})
test('dice replace in a loop and the pip totals determine equality',()=>{
 const frames=rolls()
 let last=frames.next().value,misses=0
 assert.ok(!last.valid)
 assert.deepEqual(last.cells.map(Math.sign),[-1,-1,0,0,0,0])
 for(let i=0;i<1000;i++){
  const f=frames.next().value
  assert.equal(f.index,[2,5,4,3,0,1][i%6])
  assert.notEqual(f.cells[f.index],last.cells[f.index])
  assert.ok(f.cells.every((v,j)=>j===f.index||v===last.cells[j]))
  assert.ok(Math.abs(f.cells[f.index])>=1&&Math.abs(f.cells[f.index])<=6)
  assert.equal(f.valid,f.cells.reduce((a,b)=>a+b)===0)
  misses=f.valid?0:misses+1
  assert.ok(misses<16)
  last=f
 }
})
test('only two or three silhouettes change and every mask is bundled',()=>{
 for(const id of ['animals','flying','manmade']){
  const frames=modes[id]({difficulty:1})
  let last
  for(let i=0;i<150;i++){
   const {html,valid}=frames.next().value
   const ids=[...html.matchAll(/drawable\/(silhouettes\/\w+)\.png/g)].map(m=>m[1])
   assert.equal(ids.length,6)
   for(const name of ids)assert.ok(picture(name).startsWith('data:image/png;'))
   if(last)assert.ok([2,3].includes(ids.filter((name,j)=>name!==last[j]).length))
   assert.equal(valid,html.includes('stencil target'))
   last=ids
  }
 }
})
test('Positive starts empty, reaches a strict majority and counts every cell',()=>{
 assert.deepEqual(sizes.map(([w,h])=>w*h),[35,117,425,1617])
 sizes.forEach(([w,h],d)=>{
  const frames=signs(d)
  assert.equal(frames.next().value.count,0)
  let reached=false
  for(let i=1;i<=220;i++){
   const {board,count}=frames.next().value
   if(i<21)assert.ok(2*count<board.length)
   assert.ok(count<board.length*.8)
   assert.equal(count,board.filter(Boolean).length)
   assert.equal(board.length,w*h)
   if(2*count>w*h)reached=true
   if(i===48)assert.ok(reached)
  }
  assert.ok(reached)
 })
})
test('ABC ignores letter case and does not reveal the swapped positions',()=>{
 assert.equal(modes.alefba,undefined)
 {
  const frames=modes.abc({difficulty:3})
  for(let n=0;n<100;n++){
   const {html,valid}=frames.next().value
   const letters=html.replace(/<[^>]+>/g,'').toUpperCase()
   assert.equal(letters.length,26)
   assert.ok(!html.includes('swap'))
   assert.equal(valid,letters==='ABCDEFGHIJKLMNOPQRSTUVWXYZ')
  }
 }
})
test('comparison truth follows the physical left and right countries in every language',()=>{
 for(const [id] of places)assert.ok(stats[id].every(x=>Number.isInteger(x)&&x>0))
 for(const lang of Object.keys(languages))for(const area of [0,1]){
  const frames=modes[area?'area':'population']({difficulty:3,lang,t:languages[lang],num:String})
  for(let i=0;i<130;i++){
   const {html,valid}=frames.next().value
   const [a,b]=[...html.matchAll(/<bdi dir="auto">([^<]+)</g)].map(m=>stats[places.find(p=>placeName(p,lang)===m[1])[0]][area])
   assert.notEqual(a,b)
   assert.equal(valid,html.includes('&gt;')?a>b:a<b)
   assert.ok(html.indexOf(a.toLocaleString(lang))<html.indexOf(b.toLocaleString(lang)))
  }
 }
})
test('illusion answers come from rendered lengths and fitting from strict clearance',()=>{
 for(const id of ['arrow','tee','tracks','fitting']){
  const frames=modes[id]({difficulty:2})
  for(let i=0;i<120;i++){
   const {valid,html}=frames.next().value
   if(id==='fitting'){
    const [,top,bottom]=html.match(/H70V([\d.]+)H12ZM12 ([\d.]+)/).map(Number)
    const [,y,r]=html.match(/cy="([\d.]+)" r="([\d.]+)"/).map(Number)
    assert.equal(valid,y-r>top&&y+r<bottom)
   }else{
    const [a,b]=[...html.matchAll(/<rect [^>]* width="(\d+)"/g)].map(m=>m[1])
    assert.ok(a>0&&b>0)
    assert.equal(valid,a===b)
   }
  }
 }
})

test('non-fitting balls pass through, redden the wall only during contact, and leave the field',()=>{
 for(let difficulty=0;difficulty<4;difficulty++){
  const frames=modes.fitting({difficulty})
  for(let i=0;i<15;i++){
   const f=frames.next().value
   let x,contact,touched=false,last=Infinity
   const circle={setAttribute:(k,value)=>x=value}
   const wall={classList:{toggle:(k,value)=>contact=value}}
   const stage={querySelector:s=>s==='circle'?circle:wall}
   for(let j=0;j<=100;j++){
    f.tick(j*f.duration/100,stage)
    assert.ok(x<last)
    last=x
    touched||=contact
   }
   assert.equal(touched,!f.valid)
   assert.equal(contact,false)
   assert.ok(x<0)
  }
 }
})
test('4 Wins accepts a prior winning line while the next piece is airborne',()=>{
 const frames=modes.four({difficulty:2})
 const node={setAttribute(){}}
 const stage={querySelector:()=>node}
 frames.next()
 let won=false
 for(let i=0;i<35;i++){
  const f=frames.next().value
  assert.equal(f.tick(1,stage),won)
  won=f.tick(f.duration-1,stage)
 }
})
test('Positive wraps leftmost signs to the previous row and never stacks them',()=>{
 const cells=[0,2,7,8,14]
 assert.deepEqual(shiftPluses(cells,1),[0,1,6,7,13])
 assert.deepEqual(shiftPluses(cells,2),[0,1,5,6,12])
 assert.deepEqual(shiftPluses(cells,10),[0,1,2,3,4])
})
test('Positive separates the halves and eases the plus signs into place',()=>{
 const frames=modes.positive({difficulty:1,num:String})
 let f
 for(let i=0;i<19;i++)f=frames.next().value
 const start=f.html.match(/positiveSign" d="([^"]+)"/)[1]
 const minus=f.html.match(/negativeSign" d="([^"]+)"/)[1]
 assert.equal(minus.split('M').length-1,117)
 const state={}
 const stage={querySelector:s=>({setAttribute:(k,value)=>{state[s]=value}})}
 const draw=ms=>{
  f.review(ms,stage)
  return state['.positiveSign']
 }
 const mid=draw(400),end=draw(950)
 assert.notDeepEqual(start,mid)
 assert.notDeepEqual(mid,end)
 assert.equal(start.split('M').length,end.split('M').length)
 assert.ok(end.startsWith('M0.1 0.5'))
 assert.equal(state['.signs'],'0 0 13 10')
 const y=state['.negativeSign'].split('M').slice(1).map(s=>parseFloat(s.split(' ')[1]))
 assert.equal(y.length,117)
 assert.equal(y[59]-y[58],1)
 assert.equal(y[116],9.5)
 assert.equal(sortProgress(0),0)
 assert.ok(sortProgress(440)>.5&&sortProgress(440)<.65)
 assert.equal(sortProgress(880),1)
})
