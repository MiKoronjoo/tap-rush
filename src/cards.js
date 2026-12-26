import { picture } from './pictures.js'
import { shuffled } from './engine.js'
import { rand,pick } from './random.js'
import { number } from './i18n.js'

export const ink=['#ff4949','#4285ff','#33e360','#bf68ff','#ffdb27','#ff9626','#ffffff','#ff6aa4']
export const slots=[0,1,2,5,4,3]
export function itemsMatch(cells,five){
 const items=cells.filter(item=>item!==null)
 return five?new Set(items).size===5:items.some(id=>items.filter(x=>x===id).length>=3)
}
// Draw a six-cell opening as a single event. A winning opening includes
// three copies at random positions. All other openings cap each icon at two.
export function itemOpening(deck,roll=Math.random()){
 const pool=shuffled(deck)
 if(roll<.04){
  const [winner,...others]=pool
  return shuffled([winner,winner,winner,...shuffled([...others,...others]).slice(0,3)])
 }
 return shuffled([...pool,...pool]).slice(0,6)
}
export function* itemFrames(five){
 const deck=shuffled(Array.from({length:five?7:6},(_,i)=>(five?'a':'c')+i)).slice(0,5)
 const opening=five?null:itemOpening(deck)
 const cells=Array(6).fill(null)
 let drought=0
 for(let step=0;;step++){
  if(step){
   const slot=slots[(step-1)%6]
   const old=cells[slot]
   cells[slot]=null
   const existing=cells.filter(x=>x!==null)
   const distinct=[...new Set(existing)]
   const fresh=deck.filter(id=>!existing.includes(id))
   const options=deck.filter(id=>id!==old)
   let next=pick(options)
   if(five){
    // Favor duplicates while allowing a rare missing icon to complete the set.
    const repeat=distinct.filter(id=>id!==old)
    const unused=fresh.filter(id=>id!==old)
    if(drought>=11)next=pick(fresh)
    else if(repeat.length && (!unused.length||Math.random()<.58))next=pick(repeat)
    else if(unused.length)next=pick(unused)
   }else if(step<=6){
    next=opening[step-1]
   }else if(drought>=10){
    next=distinct.sort((a,b)=>existing.filter(x=>x===b).length-existing.filter(x=>x===a).length)[0]
   }
   cells[slot]=next
  }
  const valid=itemsMatch(cells,five)
  drought=valid?0:drought+1
  yield {cells:cells.slice(),changed:slots[(step-1)%6],valid}
 }
}
export function itemView({cells,changed}){
 return '<div class="grid items" style="--cols:3;--rows:2">'+cells.map((id,i)=>
  `<div class="tile${changed===i?' newTile':''}">${id?`<img alt="" src="${picture(id)}">`:''}</div>`
 ).join('')+'</div>'
}

export function isPrime(n){
 if(n<2)return false
 for(let factor=2;factor*factor<=n;factor++)if(n%factor===0)return false
 return true
}
export function equation(valid,d,lang,t,kind=rand(3)){
 const limit=[10,20,45,99][d]
 const f=n=>number(n,lang)
 let text,truth
 if(kind===2){
  const pool=Array.from({length:limit+1},(_,i)=>i+2).filter(n=>isPrime(n)===valid)
  const n=pick(pool)
  truth=isPrime(n)
  text=`<span class="prime" dir="${t.dir}">${t.prime.replace('#',f(n))}</span>`
 }else if(kind===1){
  const denominator=d?2+rand([1,3,5,8][d]):1
  const a=1+rand(limit), diff=1+rand(denominator+1)
  const numerator=a*denominator+(a*denominator>diff&&rand(2)?-diff:diff)
  const greater=(a*denominator>numerator)===valid
  truth=greater?a*denominator>numerator:a*denominator<numerator
  text=`${f(a)} ${greater?'&gt;':'&lt;'} ${f(numerator)}${denominator===1?'':'/'+f(denominator)}`
 }else{
  const op=rand(d?3:2)
  const max=op===2?Math.min(limit,12):limit
  const a=rand(max)+1,b=rand(max)+1
  const answer=[a+b,a-b,a*b][op]
  const shown=answer+(valid?0:(rand(2)?1:-1)*(1+rand(4)))
  truth=answer===shown
  text=`${f(a)} ${['+','−','×'][op]} ${f(b)} = ${f(shown)}`
 }
 return {valid:truth,html:`<strong class="equation" style="color:${pick(ink)}" dir="ltr">${text}</strong>`}
}
