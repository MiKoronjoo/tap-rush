import test from 'node:test'
import assert from 'node:assert/strict'
import {shufflePath} from '../src/holiday.js'
import {modes} from '../src/modes.js'

test('gift swaps are continuous adjacent paths and always move the prize',()=>{
 for(const [d,swaps] of [4,6,8,10].entries()){
  for(let n=0;n<100;n++){
   const path=shufflePath([0,1,2,3,4,5],swaps)
   assert.equal(path.length,swaps+1)
   assert.ok(path.some(step=>step[0]!==path[0][0]))
   for(let i=1;i<=swaps;i++){
    const now=path[i],before=path[i-1]
    assert.deepEqual([...now].sort(),[0,1,2,3,4,5])
    const changed=now.filter((slot,k)=>slot!==before[k])
    assert.equal(changed.length,2)
    const [a,b]=changed
    assert.equal(Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3)),1)
   }
  }
  const game=modes.gift({difficulty:d})
  for(let n=0;n<30;n++){
   const preview=game.next().value
   assert.equal(preview.duration,1200+swaps*[500,400,350,250][d])
   assert.equal(preview.valid,false)
   const question=game.next().value
   assert.ok(question.bar)
   assert.equal(question.duration,1500)
  }
 }
})
