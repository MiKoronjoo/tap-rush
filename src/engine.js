export const keys = [[],['Space'],['KeyL','KeyA'],['Space','KeyL','KeyA'],['KeyL','KeyP','KeyQ','KeyA']]
export const seats = [[],[[],[0]],[[1],[0]],[[2,1],[0]],[[2,1],[3,0]]]
export function handicap(scores,i,enabled){
 if(!enabled||!(scores.length===2||scores.length===3&&i===0))return null
 const lead=scores[i]-Math.max(...scores.filter((_,k)=>k!==i))
 if(lead<5)return null
 return {width:Math.max(25,80-6*(lead-5)),seconds:Math.max(.7,3.8*.84**(lead-5))}
}
// Position is a fraction of the empty width, so it remains valid after resizing.
// Each leg can end at a wall or turn partway across. Vary velocity during the leg.
export function wander(seconds,random=Math.random){
 let start=.15+.7*random(),direction=start<.5?1:-1
 let elapsed=0,end,duration
 function nextLeg(){
  const wall=direction>0?1:0
  const turn=Math.abs(wall-start)>.4&&random()<.58
  end=turn?start+(wall-start)*(.32+.5*random()):wall
  duration=Math.abs(end-start)*seconds*1000*(.76+random()*.42)
 }
 nextLeg()
 return time=>{
  while(time>=elapsed+duration){
   elapsed+=duration
   start=end
   direction*=-1
   nextLeg()
  }
  const p=(time-elapsed)/duration
  return start+(end-start)*(p-.1*Math.sin(Math.PI*p))
 }
}
export function shuffled(items){
 const copy = items.slice()
 for(let n=copy.length-1;n>0;n--){
  const j=Math.floor(Math.random()*(n+1))
  ;[copy[j],copy[n]]=[copy[n],copy[j]]
 }
 return copy
}

// Scores persist across modes. Only the first input in a live challenge can settle it.
export class Match {
 constructor(options){
  this.options=options
  const {modes,modeCount,random}=options
  const take=modeCount||modes.length
  const selection=take<modes.length||random?shuffled(modes).slice(0,take):modes.slice()
  this.order=random?selection:modes.filter(id=>selection.includes(id))
  this.scores=Array(options.count).fill(0)
  this.round=0
  this.progress=0
  this.attempts=0
  this.phase='ready'
  this.best=null
 }
 get mode(){return this.order[this.round]}
 present(valid,time){
  this.phase='live'
  this.valid=valid
  this.shownAt=time
 }
 hit(i,time){
  if(this.phase!=='live'|| this.scores[i]===undefined) return
  this.phase='feedback'
  const delta=this.valid?1:-1
  this.scores[i]+=delta
  this.attempts++
  if(this.valid||this.options.loss) this.progress++
  const ms=this.valid?Math.max(0,Math.round(time-this.shownAt)):null
  if(ms!==null) this.best=Math.min(ms,this.best??Infinity)
  return {i,delta,ms}
 }
 advance(skip=false){
  if(skip||this.progress>=this.options.points||this.attempts>=this.options.points+5){
   this.progress=0
   this.attempts=0
   this.round++
   this.phase=this.mode?'ready':'done'
  }else this.phase='waiting'
 }
}
