import { rand, pick, chances } from './random.js'
import { shuffled } from './engine.js'
import { picture } from './pictures.js'

// SVG units keep rendering, bouncing and hit testing in the same coordinate system.
const size=(n,make)=>Array.from({length:n},(_,i)=>make(i))
const hue=()=>`hsl(${rand(360)} 82% ${45+rand(22)}%)`
function bounce(x,limit){
 const m=((x%(2*limit))+2*limit)%(2*limit)
 return Math.min(m,2*limit-m)
}
function mover(w,h,r,speed){
 const x=r+rand(w-2*r),y=r+rand(h-2*r),angle=Math.random()*Math.PI*2
 const dx=Math.cos(angle)*speed/1000,dy=Math.sin(angle)*speed/1000
 return ms=>[r+bounce(x-r+ms*dx,w-2*r),r+bounce(y-r+ms*dy,h-2*r)]
}
function move(el,[x,y]){
 el.setAttribute('transform',`translate(${x.toFixed(2)} ${y.toFixed(2)})`)
}

export const palettes=[['#101bff'],['#131aff','#00f218','#fff300'],
 ['#161bfa','#1beb27','#fff200','#fa0907','#fff','#ac26ee'],
 ['#101bff','#00f518','#fff400','#ff0505','#fff','#ab20ef']]

// Piecewise linear cumulative probability: 15% by 5 s, 100% by 15 s.
export function circleDelay(p=Math.random()){
 return p<.15?1000+p/.15*4000:5000+(p-.15)/.85*10000
}
export function findCircle(d){
 const speed=26.5
 const squares=size([30,34,38,44][d],()=> {
  const edge=44+rand(69)
  const motion=mover(600,400,edge/2,speed*(.6+Math.random()))
  const html=`<rect x="${-edge/2}" y="${-edge/2}" width="${edge}" height="${edge}" fill="${pick(palettes[d])}"/>`
  return {motion,html,edge}
 })
 const spawn=circleDelay()
 const r=19
 // Prefer an exposed edge so the circle can be spotted even though every square covers it.
 const boxes=squares.map(s=>({center:s.motion(spawn),half:s.edge/2}))
 let origin,best=-Infinity
 for(const host of shuffled(boxes)){
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const x=host.center[0]+dx*(host.half-3),y=host.center[1]+dy*(host.half-3)
   if(x<r||x>600-r||y<r||y>400-r)continue
   let clearance=r
   for(const box of boxes){
    if(box===host)continue
    clearance=Math.min(clearance,Math.max(Math.abs(x-box.center[0]),Math.abs(y-box.center[1]))-box.half)
   }
   if(clearance>best){origin=[x,y];best=clearance}
  }
  if(best===r)break
 }
 const [x,y]=origin
 const angle=Math.random()*2*Math.PI
 const slow=[14,17,20,23][d]/1000
 const circleAt=ms=>[r+bounce(x-r+ms*slow*Math.cos(angle),600-2*r),r+bounce(y-r+ms*slow*Math.sin(angle),400-2*r)]
 let nodes,circle
 const html=`<svg class="scene hunt" viewBox="0 0 600 400" stroke="#151515" stroke-width="1"><circle r="${r}" fill="#ff0505" visibility="hidden"/>${squares.map(s=>s.html).join('')}</svg>`
 return {
  html,duration:spawn+[5500,4300,3400,2700][d],
  tick(ms,stage){
   nodes??=stage.querySelectorAll('rect')
   circle??=stage.querySelector('circle')
   squares.forEach((s,i)=>move(nodes[i],s.motion(ms)))
   if(ms<spawn)return false
   move(circle,circleAt(ms-spawn))
   circle.setAttribute('visibility','visible')
   return true
  },
  reveal(ms,stage,ctx,good){
   if(good)stage.classList.add('found')
  }
 }
}

export function sadSmiley(d){
 const cols=[4,5,6,6][d],rows=d<2?3:4
 const faces=size(cols*rows,()=>({turn:rand(4),color:hue(),next:rand(600)}))
 const spawn=1400+rand(2600)
 const interval=[780,580,420,290][d]
 const batch=[1,2,4,7][d]
 let next=interval,odd=-1,nodes
 const html=`<div class="grid faces" style="--cols:${cols};--rows:${rows};--happy:url(${picture('sad-smiley/smiley')});--sad:url(${picture('sad-smiley/frowny')})">${faces.map(f=>`<i style="background-color:${f.color};transform:rotate(${f.turn*90}deg)"></i>`).join('')}</div>`
 function change(index,ms){
  const face=faces[index],node=nodes[index]
  if(rand(2)){
   face.turn=(face.turn+1)%4
   node.style.transform=`rotate(${face.turn*90}deg)`
  }else node.style.backgroundColor=hue()
  face.next=ms+interval*.8
 }
 return {
  html,duration:spawn+[3800,3200,2700,2100][d],
  tick(ms,stage){
   nodes??=stage.querySelectorAll('.faces i')
   if(ms>=next){
    const choices=shuffled(faces.map((_,i)=>i).filter(i=>faces[i].next<=ms && i!==odd))
    for(const i of choices.slice(0,batch))change(i,ms)
    next=ms+interval*(.65+Math.random()*.55)
   }
   if(ms>=spawn&&odd<0){
    odd=rand(faces.length)
    change(odd,ms)
    nodes[odd].classList.add('unhappy')
   }
   return odd>=0
  },
  reveal(ms,stage,ctx,good){
   if(good)stage.classList.add('found')
  }
 }
}

const paint=['#145bff','#10d83b','#ff352e']
function shape(id,r){
 return [
  `<circle r="${r}"/>`,
  `<rect x="-${r}" y="-${r}" width="${2*r}" height="${2*r}"/>`,
  `<path d="M-${r} -${r}L${r} 0 -${r} ${r}Z"/>`
 ][id]
}
export const compare=(a,op,b)=>op==='='?a===b:op==='>'?a>b:a<b

function shapeIds(d){
 return shuffled([0,1,2,...size([6,11,17,21][d],()=>rand(3))])
}
export function countTask(d,valid,ids=shapeIds(d),previous){
 const counts=[0,1,2].map(n=>ids.filter(id=>id===n).length)
 const a=previous?(previous.a+1+rand(2))%3:rand(3),b=(a+1+rand(2))%3
 const byShape=rand(2)===1
 const choices=[]
 for(const op of ['=','<','>']){
  const values=byShape?[counts[b]]:size(7,i=>counts[a]-3+i).filter(n=>n>0)
  for(const n of values)if(compare(counts[a],op,n)===valid)choices.push({op,n})
 }
 return {ids,a,b,byShape,...pick(choices)}
}
export function* countShapes({difficulty:d,count,num}){
 const ids=shapeIds(d)
 const pieces=ids.map(id=>{
  const r=19+rand(7)
  const motion=mover(330,330,r,32*(.55+Math.random()))
  const html=`<g class="piece" fill="${paint[id]}" style="filter:brightness(${.78+Math.random()*.35})">${shape(id,r)}</g>`
  return {html,motion}
 })
 const symbol=id=>`<svg viewBox="-12 -12 24 24" fill="${paint[id]}">${shape(id,11)}</svg>`
 const duration=4000
 let nodes,task,offset=0
 for(const valid of chances(d)){
  task=countTask(d,valid,ids,task)
  const {a,b,op,n,byShape}=task
  const test=symbol(a)+(op==='<'?'&lt;':op==='>'?'&gt;':'=')+(byShape?symbol(b):num(n))
  const question=(count>1?'<div class="flip">'+test+'</div>':'')+'<div>'+test+'</div>'
  const html=`<div class="counter"><svg class="box" viewBox="0 0 330 330" stroke="#111" stroke-width="1">${pieces.map(s=>s.html).join('')}</svg>
   <div class="comparison">${question}</div></div>`
  const played=yield {
   html,valid,bar:true,duration,
   refresh:nodes?stage=>{stage.querySelector('.comparison').innerHTML=question}:null,
   tick(ms,stage){
    nodes??=stage.querySelectorAll('.piece')
    pieces.forEach((piece,i)=>move(nodes[i],piece.motion(offset+ms)))
    return valid
   }
  }
  offset+=played??duration
 }
}

// Separating axis test for the actual rotated convex polygons. Touching edges count.
export function touching(a,b){
 for(const polygon of [a,b]){
  for(let i=0;i<polygon.length;i++){
   const [x,y]=polygon[i],[u,v]=polygon[(i+1)%polygon.length]
   const project=([px,py])=>px*(v-y)-py*(u-x)
   const first=a.map(project),second=b.map(project)
   if(Math.max(...first)<Math.min(...second)||Math.max(...second)<Math.min(...first))return false
  }
 }
 return true
}
export function collision(d){
 const base=[2600,2075,1650,1250][d]
 const times=[0,1].map(()=>base/(.88+Math.random()*.24))
 const duration=Math.max(...times)
 const sides=shuffled([3,4,5,6]).slice(0,2)
 const mask=[25,39,55,72][d]
 const offset=rand(41)-20
 const shapes=sides.map((n,i)=>{
  const phase=Math.random()*Math.PI*2, spin=(rand(2)?-1:1)*(.5+Math.random()*1.7)
  return fraction=>{
   const cx=i?710-820*fraction:-110+820*fraction
   const cy=i?205+offset:195-offset
   return size(n,k=>{
    const angle=phase+spin*fraction+2*Math.PI*k/n
    return [cx+95*Math.cos(angle),cy+95*Math.sin(angle)]
   })
  }
 })
 let nodes
 return {
  duration,
  html:`<svg class="scene collision" viewBox="0 0 600 400" stroke="#111" stroke-width="1">
  <polygon fill="${hue()}"/><polygon fill="${hue()}"/>
  <rect x="${300-mask/2}" width="${mask}" height="400" fill="#373737"/></svg>`,
  tick(ms,stage){
   nodes??=stage.querySelectorAll('polygon')
   const vertices=shapes.map((fn,i)=>fn(ms/times[i]))
   vertices.forEach((points,i)=>nodes[i].setAttribute('points',points.join(' ')))
   return touching(...vertices)
  },
  reveal(ms,stage){stage.querySelector('.collision rect').remove()}
 }
}
