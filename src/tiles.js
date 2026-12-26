import { chances, rand, pick } from './random.js'
import { shuffled } from './engine.js'
import { picture } from './pictures.js'
import { slots } from './cards.js'
import { timing } from './timing.js'

const grid=tiles=>`<div class="grid items" style="--cols:3;--rows:2">${tiles.join('')}</div>`

// Signed pips encode both color and value. Replace exactly one die per step.
export function* rolls(){
 const cells=Array(6).fill(0)
 cells[slots[0]]=-(1+rand(6))
 cells[slots[1]]=-(1+rand(6))
 let misses=0,recovery=[]
 for(let n=2;;n++){
  const index=n===2?-1:slots[(n-1)%6]
  if(n>2){
   const old=cells[index]
   cells[index]=0
   const balance=-cells.reduce((a,b)=>a+b,0)
   let die=(1+rand(6))*(rand(2)?1:-1)
   if(die===old)die=-die
   if(balance&&Math.abs(balance)<=6&&balance!==old&&Math.random()<.38)die=balance
   if(misses>=10&&!recovery.length){
    // Within a full turn of the grid, a shuffled balanced set guarantees a match.
    const order=shuffled(slots)
    cells[index]=old
    for(let i=0;i<6;i+=2){
     const a=order[i],b=order[i+1]
     const pip=pick([1,2,3,4,5,6].filter(v=>v!==cells[a]&&-v!==cells[b]))
     recovery[a]=pip
     recovery[b]=-pip
    }
   }
   cells[index]=recovery[index]??die
  }
  const blue=cells.reduce((sum,v)=>sum+Math.max(0,v),0)
  const green=cells.reduce((sum,v)=>sum+Math.max(0,-v),0)
  const valid=blue>0&&blue===green
  if(valid){misses=0;recovery=[]}
  else misses++
  yield {cells:cells.slice(),index,valid,blue,green}
 }
}
export function* dice({difficulty:d,num}){
 for(const {cells,index,valid,blue,green} of rolls()){
  const html=grid(cells.map((v,i)=>`<div class="tile${i===index?' newTile':''}">${v?
   `<img alt="${Math.abs(v)}" class="die ${v>0?'blue':'green'}" src="${picture('dice'+Math.abs(v))}">`:''}</div>`))
  yield {html,bar:true,valid,duration:timing.dice[d],
   reveal:()=>`<bdi dir="ltr" class="totals"><span>● ${num(blue)}</span> ${blue===green?'=':blue>green?'&gt;':'&lt;'} <span>● ${num(green)}</span></bdi>`}
 }
}

const assets=[]
for(let i=1;i<=22;i++)assets.push({id:'an0'+i,animals:true,flying:i>=16})
for(let i=1;i<=28;i++)assets.push({id:'di'+i,flying:[11,13,24].includes(i),manmade:i>=5&&i<=13||[21,22,24,25,26,27,28].includes(i)})
const hues={animals:'#f38b22',flying:'#8cd5ff',manmade:'#dfd681'}
export function* silhouettes(category,{difficulty:d}){
 const duration=timing[category][d]
 const cells=Array(6).fill(null)
 for(const valid of chances()){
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
  const html=grid(snapshot.map(({id,target})=>`<div class="tile"><i class="stencil${target?' target':''}" style="--sprite:url('${picture(id)}');background-color:${hues[category]}"></i></div>`))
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
