export const rand = limit => Math.floor(Math.random()*limit)
export const pick = array => array[rand(array.length)]
// An unpredictable run of decoys, with a bound on the time until a true prompt.
export function* chances(){
 let misses=0
 while(true){
  const valid=misses>=4 || Math.random()<.36
  misses=valid?0:misses+1
  yield valid
 }
}
