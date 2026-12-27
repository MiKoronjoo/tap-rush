export const rand = limit => Math.floor(Math.random()*limit)
export const pick = array => array[rand(array.length)]

// A miss here is a displayed false prompt, independent of player input.
export function promptChance(d,misses){
 return Math.min(100,[40,40,30,25][d]+15*Math.max(0,misses-7))/100
}

export function* chances(d){
 let misses=0
 while(true){
  const valid=Math.random()<promptChance(d,misses)
  misses=valid?0:misses+1
  yield valid
 }
}

// On a live board there may be no legal move for one of the two outcomes.
// Weigh the outcomes, not the number of moves, and count what actually appeared.
export function boardPicker(d,misses=0){
 return (moves,isCorrect,prefer)=>{
  const yes=[],no=[]
  for(const move of moves)(isCorrect(move)?yes:no).push(move)
  const valid=yes.length>0&&(!no.length||Math.random()<promptChance(d,misses))
  misses=valid?0:misses+1
  if(valid)return pick(yes)
  const preferred=prefer?no.filter(prefer):[]
  return pick(preferred.length?preferred:no)
 }
}
