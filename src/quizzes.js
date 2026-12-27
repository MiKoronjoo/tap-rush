import { chances, rand, pick } from './random.js'
import { places, placeName } from './world.js'
import { stats } from './stats.js'
import { timing } from './timing.js'

// Keep short names at full size on both sides. Fit only names that would
// push the two copies together, including after a screen rotation.
export function fitCountries(stage){
 const limit=stage.clientHeight/stage.childElementCount
 for(const grid of stage.querySelectorAll('.countryQuiz')){
  const names=grid.querySelectorAll('bdi')
  for(const name of names)name.style.removeProperty('font-size')
  for(let size=1.4;size>.79&&grid.offsetHeight>limit-2;size-=.1){
   const tallest=Math.max(...Array.from(names,n=>n.offsetHeight))
   const long=Array.from(names).filter(n=>n.offsetHeight===tallest)
   for(const name of long)name.style.fontSize=size.toFixed(1)+'em'
  }
 }
}

export function* geography(area,{difficulty:d,lang,num,t}){
 const value=place=>stats[place[0]][area?1:0]
 const pool=places.slice(0,[16,30,44,57][d])
 const title=t.games[area?'area':'population'][0]
 let last
 for(const valid of chances(d)){
  const a=pick(pool.filter(p=>p!==last))
  last=a
  const b=pick(pool.filter(p=>value(p)!==value(a)))
  const greater=(value(a)>value(b))===valid
  const name=p=>`<bdi dir="auto">${placeName(p,lang)}</bdi>`
  const amount=p=>`<span dir="ltr">${value(p).toLocaleString(lang)}${area?' km²':''}</span>`
  // Fix the physical order of the columns, including the direction of the sign.
  const html=`<section class="countryQuiz" dir="ltr">
   <small dir="${t.dir}">${title} · ${num(2023)}</small>
   ${name(a)}<strong dir="ltr">${greater?'&gt;':'&lt;'}</strong>${name(b)}
   ${amount(a)}<i></i>${amount(b)}
  </section>`
  yield {html,bar:true,mirror:true,valid,layout:fitCountries,duration:timing[area?'area':'population'][d]}
 }
}

export function* alphabet({difficulty:d}){
 const original='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
 for(const correct of chances(d)){
  const letters=[...original]
  if(!correct){
   const distance=1+rand([7,4,2,1][d])
   const i=rand(letters.length-distance)
   ;[letters[i],letters[i+distance]]=[letters[i+distance],letters[i]]
  }
  const lower=rand(3)
  const cells=letters.map(c=>{
   const char=lower===1||lower===2&&rand(2)?c.toLowerCase():c
   return `<span>${char}</span>`
  })
  const width=9
  const rows=[0,1,2].map(n=>`<div>${cells.slice(n*width,n*width+width).join('')}</div>`)
  yield {html:`<section class="letters" dir="ltr">${rows.join('')}</section>`,
   valid:letters.join('')===original,mirror:true,bar:true,duration:timing.abc[d]}
 }
}
