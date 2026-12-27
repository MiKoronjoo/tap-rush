import {boardPicker,pick,rand} from './random.js'
import {timing} from './timing.js'

// Collect all winning cells, including intersecting runs and both diagonals.
export function winningCells(cells,width,length){
 const wins=new Set()
 cells.forEach((value,i)=>{
  if(!value)return
  for(const [dx,dy] of [[1,0],[0,1],[1,1],[-1,1]]){
   const end=i%width+dx*(length-1)
   if(end<0||end>=width)continue
   const run=Array.from({length},(_,k)=>i+k*(dy*width+dx))
   if(run.every(j=>cells[j]===value))run.forEach(j=>wins.add(j))
  }
 })
 return wins
}

export function* turns(four,up=four&&!!rand(2),choose=boardPicker(1)){
 const w=four?7:3,h=four?5:3
 const cells=Array(w*h).fill(0)
 const step=up?-w:w
 let wins=new Set()
 if(four)yield {cells:cells.slice(),wins,index:-1,up}
 for(let turn=0;turn<cells.length;turn++){
  const free=cells.flatMap((v,i)=>!v&&(!four||cells[i+step]!==0)?[i]:[])
  const index=four?pick(free):choose(free,i=>{
   const next=cells.slice()
   next[i]=1+turn%2
   return winningCells(next,w,3).size>0
  })
  cells[index]=1+turn%2
  const previous=wins
  wins=winningCells(cells,w,four?4:3)
  yield {cells:cells.slice(),wins,index,previous,up}
 }
}

const marks=['','<path d="M12 12L88 88M88 12L12 88"/>','<circle cx="50" cy="50" r="39"/>']
export function* lineGame(four,{difficulty:d}){
 const w=four?7:3,h=four?5:3
 const pace=four?[810,575,405,305][d]:timing.line[d]
 const choose=boardPicker(d)
 while(true)for(const {cells,wins,index,previous,up} of turns(four,undefined,choose)){
  const valid=wins.size>0
  const row=Math.floor(index/w)
  const drop=four&&index>=0?(up?row-h:1+row)*100:0
  let landed=false
  const pieces=cells.map((v,i)=>{
   const icon=four?`<circle class="disc disc${v}" cx="50" cy="50" r="44"/>`:marks[v]
   const falling=drop&&i===index
   const hole=falling?'<circle class="disc disc0" cx="50" cy="50" r="44"/>':''
   return `<g transform="translate(${i%w*100} ${Math.floor(i/w)*100})">${hole}<g class="piece${falling?' falling':''}">${icon}</g></g>`
  })
  if(drop)pieces.push(pieces.splice(index,1)[0])
  const html=`<svg class="scene ${four?'four':'xo'}" viewBox="0 0 ${w*100} ${h*100}">${pieces.join('')}</svg>`
  yield {html,bar:!four,valid:valid&&!drop,duration:pace,
   tick:drop?(ms,stage)=>{
    const progress=Math.min(1,ms/Math.min(190,pace*.4))
    stage.querySelector('.falling').setAttribute('transform',`translate(0 ${-drop*(1-progress*progress)})`)
    landed=progress===1
    return landed?valid:previous.size>0
   }:null,
   reveal(ms,stage,ctx,good){
    if(!good)return
    const nodes=stage.querySelectorAll('.piece')
    for(const i of drop&&!landed?previous:wins){
     const pos=!drop||i<index?i:i===index?nodes.length-1:i-1
     nodes[pos].classList.add('win')
    }
    stage.classList.add('showWin')
   }
  }
 }
}
