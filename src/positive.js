import {rand} from './random.js'
import {shuffled} from './engine.js'

export const sizes=[[7,5],[13,9],[25,17],[49,33]]
const interval=95

export function* signs(d){
 const [w,h]=sizes[d],size=w*h
 const board=Array(size).fill(false)
 let count=0,ratio=0,below=0
 const approach=21+rand(13)
 for(let step=0;;step++){
  yield {board:board.slice(),count}
  // A fast initial rise, then a noisy approach and a mean-reverting random walk.
  if(step<15)ratio+=.028
  else{
   const target=step<approach ? .452 : .51
   ratio+=(target-ratio)*.2+(Math.random()-.5)*.064
   ratio=Math.max(.36,Math.min(step<approach ? .492 : .72,ratio))
   if(step>=approach&&below>=14)ratio=.53+Math.random()*.03
  }
  const next=Math.round(size*ratio)
  below=step<approach||next>size/2?0:below+1
  const plus=[],minus=[]
  board.forEach((v,i)=>(v?plus:minus).push(i))
  // Swap signs even when the total barely moves.
  const swaps=Math.ceil(size*(.018+Math.random()*.024))
  const remove=Math.min(count,size-next,swaps+Math.max(0,count-next))
  for(const i of shuffled(plus).slice(0,remove))board[i]=false
  for(const i of shuffled(minus).slice(0,remove+next-count))board[i]=true
  count=next
 }
}

// One step is one cell to the left, wrapping to the previous row.
// The kth plus stops at cell k, so neighbors never overlap or pass.
export function shiftPluses(cells,steps){
 return cells.map((cell,k)=>Math.max(k,cell-steps))
}
function path(cells,w,plus,split=Infinity,gap=0){
 const mark=plus?'h.8m-.4 -.4v.8':'h.8'
 return cells.map(i=>`M${i%w+.1} ${Math.floor(i/w)+.5+(i>=split?gap:0)}${mark}`).join('')
}
export function sortProgress(ms){
 const t=Math.min(1,ms/880)
 return t+.35*t*(1-t)
}
export function* positive({difficulty:d}){
 const [w,h]=sizes[d]
 const all=Array.from({length:w*h},(_,i)=>i)
 const minus=path(all,w,false)
 for(const {board,count} of signs(d)){
  const cells=all.filter(i=>board[i])
  const plus=path(cells,w,true)
  const html=`<svg class="scene signs" viewBox="0 0 ${w} ${h}" stroke-width=".245">
   <path class="negativeSign" d="${minus}"/><path class="positiveSign" d="${plus}"/>
  </svg>`
  const distance=count?cells[count-1]-count+1:0
  const split=Math.ceil(all.length/2)
  let last=-1,lastGap=-1
  yield {html,valid:count*2>board.length,duration:interval,
   review(ms,stage){
    // Sample the discrete steps by elapsed time, even on a 1,617-cell board.
    const steps=Math.floor(sortProgress(ms)*distance)
    const gap=Math.min(1,ms/220)
    if(gap!==lastGap){
     stage.querySelector('.signs').setAttribute('viewBox',`0 0 ${w} ${h+gap}`)
     stage.querySelector('.negativeSign').setAttribute('d',path(all,w,false,split,gap))
    }
    if(steps!==last||gap!==lastGap){
     stage.querySelector('.positiveSign').setAttribute('d',path(shiftPluses(cells,steps),w,true,split,gap))
     last=steps
     lastGap=gap
    }
    return steps<distance||gap<1
   }
  }
 }
}
