import {shuffled} from './engine.js'
import {picture} from './pictures.js'
import {chances,pick,rand} from './random.js'

export const holidayLevels=[
 {swaps:4,moveMs:500},
 {swaps:6,moveMs:400},
 {swaps:8,moveMs:350},
 {swaps:10,moveMs:250}
]
const previewMs=1000,prizeDelayMs=200,answerMs=1500
const shuffleStart=previewMs+prizeDelayMs
const icons=['x01','x02','x03','x04','x05','x06']
const image=id=>`<img draggable="false" alt="" src="${picture('holiday/'+id)}">`
const edges=[[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]]

// Each snapshot maps an icon to its slot. Icon zero is always the gift.
export function shufflePath(slotsAtStart,swaps){
 const steps=[slotsAtStart]
 let last,moved=false
 for(let i=0;i<swaps;i++){
  const slots=steps[i]
  const involveGift=!moved&&i===swaps-1||Math.random()<.45
  const candidates=edges.filter(edge=>edge!==last&&(!involveGift||edge.includes(slots[0])))
  last=pick(candidates)
  const [a,b]=last
  if(last.includes(slots[0]))moved=true
  steps.push(slots.map(slot=>slot===a?b:slot===b?a:slot))
 }
 return steps
}

function position(from,to=from,p=0){
 const x=from%3,y=Math.floor(from/3)
 const dx=to%3-x,dy=Math.floor(to/3)-y
 // Opposite arcs keep the two moving snowflakes distinct at the crossing.
 const arc=Math.sin(p*Math.PI)*.29
 const scale=from===to?1:1-1.42*arc
 return `left:${(x+.5+p*dx-dy*arc)*100/3}%;top:${(y+.5+p*dy+dx*arc)*50}%;transform:translate(-50%,-50%) scale(${scale})`
}

export function* gift({difficulty:d}){
 const {swaps,moveMs}=holidayLevels[d]
 const html=`<div class="snowGrid">${icons.map((icon,i)=>
  `<div class="snowCard${i===0?' prize':''}">${image(icon)}${image('flake')}</div>`
 ).join('')}</div>`
 let slots=shuffled([0,1,2,3,4,5])
 let cards
 // Mount once per game. Only position, cover and selection change between turns.
 function show(stage,layout,target){
  if(!cards){
   stage.innerHTML=html
   cards=stage.querySelectorAll('.snowCard')
  }
  cards.forEach((card,i)=>{
   card.style.cssText=position(layout[i])
   card.classList.toggle('covered',target!==undefined)
   card.classList.toggle('marked',i===target)
  })
 }
 const answers=chances(d)
 while(true){
  const path=shufflePath(slots,swaps)
  yield {
   html,valid:false,resumeOnMiss:true,duration:shuffleStart+swaps*moveMs,
   refresh:stage=>show(stage,path[0]),
   tick(ms){
    if(ms>=previewMs&&!cards[1].classList.contains('covered')){
     for(let k=1;k<cards.length;k++)cards[k].classList.add('covered')
    }
    if(ms<shuffleStart)return false
    cards[0].classList.add('covered')
    const step=(ms-shuffleStart)/moveMs
    const i=Math.min(swaps-1,Math.floor(step))
    const p=(1-Math.cos(Math.PI*(step-i)))/2
    path[i].forEach((from,k)=>{
     cards[k].style.cssText=position(from,path[i+1][k],p)
    })
    return false
   }
  }
  slots=path[swaps]
  const valid=answers.next().value
  const target=valid?0:1+rand(5)
  yield {html,valid,bar:true,duration:answerMs,acceptUntil:answerMs,
   refresh:stage=>show(stage,slots,target)}
 }
}
