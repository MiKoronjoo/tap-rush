import { rand } from './random.js'

export function countdown(d){
 const start=[5,6,9,11][d]+rand(d===3?5:4)
 const zero=start*1000
 const hideAt=d===0?zero-2000:(d===3?2000:3000)+rand(1000)
 const acceptUntil=zero+10_000
 let previous
 return {
  // Keep the exact +10.000 s boundary playable before starting a new countdown.
  acceptUntil,duration:acceptUntil+1,
  mirror:true,html:'<strong class="digits"></strong>',
  tick(elapsed,stage,ctx){
   const left=Math.ceil((zero-elapsed)/1000)
   const value=elapsed>=hideAt?'?':ctx.num(left)
   if(previous!==value){
    previous=value
    stage.querySelectorAll('.digits').forEach(node=>{
     node.textContent=value
     node.classList.toggle('unknown',value==='?')
    })
   }
   return elapsed>=zero && elapsed<=acceptUntil
  },
  onset:zero,
  reveal(elapsed,stage,{lang,t},good){
   const diff=elapsed-zero
   // Judge the raw time first. Tiny early taps must never be shown as negative zero.
   const hundredths=Math.max(diff<0?1:0,Math.round(Math.abs(diff)/10))
   const seconds=(hundredths/100).toLocaleString(lang,{maximumFractionDigits:2})
   const offset=`${diff<0?'−':'+'}${seconds}`
   for(const node of stage.querySelectorAll('.digits')){
    node.innerHTML=`<span class="deviation ${good?'plus':'minus'}"><bdi dir="ltr">${offset}</bdi> <small>${t.seconds}</small></span>`
   }
  }
 }
}
