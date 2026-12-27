import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {flagGroups,flagTier,countryNames} from '../src/flag-game.js'
import {languages} from '../src/i18n.js'
import {modes} from '../src/modes.js'
import {picture} from '../dist/pictures.js'

const tiers=['easy','medium','hard','insane']
const all=flagGroups.flat()

test('flag tiers cover all 100 rolls in the requested proportions',()=>{
 const expected=[[50,25,15,10],[20,50,20,10],[10,20,50,20],[10,15,25,50]]
 expected.forEach((weights,d)=>{
  const counts=[0,0,0,0]
  for(let roll=0;roll<100;roll++)counts[flagTier(d,roll)]++
  assert.deepEqual(counts,weights)
 })
})

test('each of the 115 flags is in one tier and bundled from the right file',()=>{
 assert.equal(all.length,115)
 assert.equal(new Set(all.map(c=>c.code)).size,115)
 assert.equal(new Set(all.map(c=>c.slug)).size,115)
 for(const [i,tier] of tiers.entries()){
  const path='flags/'+tier+'/'
  const files=readdirSync('drawable/'+path).filter(f=>f.endsWith('.png'))
  assert.deepEqual(flagGroups[i].map(c=>c.id+'.png').sort(),files.map(f=>path+f).sort())
 }
 for(const {id} of all){
  const png=readFileSync('drawable/'+id+'.png')
  assert.equal(picture(id),'data:image/png;base64,'+png.toString('base64'))
 }
 assert.equal(picture('aeflag'),undefined)
})

test('all languages have unique country names and correctly scored flag prompts',()=>{
 for(const lang of Object.keys(languages)){
  const name=countryNames(lang)
  const byName=new Map(all.map(c=>[name(c),c]))
  assert.equal(byName.size,all.length)
  for(const [difficulty] of tiers.entries()){
   const game=modes.flags({lang,difficulty})
   let lastImage,lastName
   for(let i=0;i<100;i++){
    const {html,valid}=game.next().value
    const [,id,label]=html.match(/src="\.\.\/drawable\/(flags\/[^"]+)\.png"><span dir="auto">([^<]+)<\/span>/)
    const country=byName.get(label)
    assert.ok(country)
    assert.equal(id.split('/')[1],country.id.split('/')[1])
    assert.equal(id===country.id,valid)
    assert.notEqual(id,lastImage)
    assert.notEqual(label,lastName)
    lastImage=id
    lastName=label
   }
  }
 }
})
