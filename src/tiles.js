import { boardPicker, chances, rand, pick } from './random.js'
import { shuffled } from './engine.js'
import { picture } from './pictures.js'
import { slots } from './cards.js'
import { timing } from './timing.js'

const grid=tiles=>`<div class="grid items" style="--cols:3;--rows:2">${tiles.join('')}</div>`

// Signed pips encode both color and value. Replace exactly one die per step.
export function* rolls(d=1){
 const cells=Array(6).fill(0)
 const faces=[-6,-5,-4,-3,-2,-1,1,2,3,4,5,6]
 // The initial pair of green dice is already one non-matching prompt.
 const choose=boardPicker(d,1)
 cells[slots[0]]=-(1+rand(6))
 cells[slots[1]]=-(1+rand(6))
 for(let n=2;;n++){
  const index=n===2?-1:slots[(n-1)%6]
  if(index>=0){
   const old=cells[index]
   const sum=cells.reduce((a,b)=>a+b,0)-old
   const outgoing=cells[slots[n%6]]
   // Prefer decoys that leave an attainable total for the next replacement.
   cells[index]=choose(faces.filter(v=>v!==old),v=>sum+v===0,v=>{
    const needed=outgoing-sum-v
    return needed!==0&&Math.abs(needed)<=6
   })
  }
  const blue=cells.reduce((sum,v)=>sum+Math.max(0,v),0)
  const green=cells.reduce((sum,v)=>sum+Math.max(0,-v),0)
  yield {cells:cells.slice(),index,valid:blue===green,blue,green}
 }
}
export function* dice({difficulty:d}){
 for(const {cells,index,valid} of rolls(d)){
  const html=grid(cells.map((v,i)=>`<div class="tile${i===index?' newTile':''}">${v?
   `<img alt="${Math.abs(v)}" class="die ${v>0?'blue':'green'}" src="${picture('dice/dice'+Math.abs(v))}">`:''}</div>`))
  yield {html,bar:true,valid,duration:timing.dice[d]}
 }
}

const assets=[]
for(let i=1;i<=22;i++)assets.push({id:'an0'+i,animals:true,flying:i>=16})
for(let i=1;i<=28;i++)assets.push({id:'di'+i,flying:[11,13,24].includes(i),manmade:i>=5&&i<=13||[21,22,24,25,26,27,28].includes(i)})
const hues={animals:'#f38b22',flying:'#8cd5ff',manmade:'#dfd681'}
export function* silhouettes(category,{difficulty:d}){
 const duration=timing[category][d]
 const cells=Array(6).fill(null)
 for(const valid of chances(d)){
  // Retire old targets first, so a change of truth only affects the chosen tiles.
  const indexes=shuffled(slots).sort((a,b)=>Number(!!cells[b]?.target)-Number(!!cells[a]?.target))
  const changed=indexes.slice(0,cells[0]?2+rand(2):6)
  const targets=valid?1+rand(2):0
  changed.forEach((i,n)=>{
   const target=n<targets
   const options=assets.filter(a=>!!a[category]===target&&a.id!==cells[i]?.id)
   cells[i]={id:pick(options).id,target,angle:rand(360),spin:(rand(2)?1:-1)*(.012+d*.007+Math.random()*.018)}
  })
  const snapshot=cells.map(c=>({...c}))
  const html=grid(snapshot.map(({id,target})=>`<div class="tile"><i class="stencil${target?' target':''}" style="--sprite:url('${picture('silhouettes/'+id)}');background-color:${hues[category]}"></i></div>`))
  let icons
  yield {html,valid,bar:true,duration,
   tick(ms,stage){
    icons??=stage.querySelectorAll('.stencil')
    snapshot.forEach(({angle,spin},i)=>icons[i].style.transform=`rotate(${angle+ms*spin}deg)`)
    return valid
   }}
  for(const c of cells)c.angle=(c.angle+c.spin*duration)%360
 }
}
