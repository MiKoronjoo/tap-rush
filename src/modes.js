import { rand, pick, chances } from './random.js'
import { timing } from './timing.js'
import { equation, ink, itemFrames, itemView } from './cards.js'
import { illusion } from './illusions.js'
import { geography, alphabet } from './quizzes.js'
import { lineGame } from './lines.js'
import { positive } from './positive.js'
import { dice, silhouettes } from './tiles.js'
import { pairs, cars, fitting } from './traffic.js'
import { mazeView, makeMaze } from './maze.js'
import { capitalPrompt, places } from './world.js'
import { flags } from './flag-game.js'
import { gift } from './holiday.js'
import { countdown } from './clock.js'
import { findCircle, sadSmiley, countShapes, collision } from './motion.js'

// Each generator is one continuous challenge. Its frames expire even when nobody taps.
function* items(five,d){
 for(const frame of itemFrames(five,d)){
  yield {html:itemView(frame,five),valid:frame.valid,bar:true,duration:timing[five?'five':'items'][d]}
 }
}
function* capitals({difficulty:d,lang}){
 const pool=places.slice(0,[16,30,44,places.length][d])
 let previous
 for(const valid of chances(d)){
  const {country,html}=capitalPrompt(pool,valid,lang,previous)
  previous=country
  yield {html,valid,bar:true,mirror:true,duration:timing.capitals[d]}
 }
}
export const modes={
 *flash({difficulty:d}){
  while(true){
   yield {html:'',valid:false,duration:850+rand(2800)}
   yield {html:'',valid:true,white:true,bar:true,duration:timing.flash[d]}
  }
 },
 *colors({difficulty:d,t}){
  const palette=ink.slice(0,[4,5,6,8][d])
  let lastWord,lastColor
  for(const valid of chances(d)){
   const pairs=[]
   for(let i=0;i<palette.length;i++)for(let j=0;j<palette.length;j++){
    if(i!==lastWord&&j!==lastColor&&(i===j)===valid)pairs.push([i,j])
   }
   const [word,color]=pick(pairs)
   lastWord=word
   lastColor=color
   yield {html:`<strong style="color:${palette[color]}">${t.colors[word]}</strong>`,valid,bar:true,mirror:true,duration:timing.colors[d]}
  }
 },
 items:ctx=>items(false,ctx.difficulty),
 *math({difficulty:d,lang,t}){
  for(const valid of chances(d))yield {...equation(valid,d,lang,t),bar:true,mirror:true,duration:timing.math[d]}
 },
 five:ctx=>items(true,ctx.difficulty),
 *mouse({difficulty:d}){
  for(const valid of chances(d))yield {html:mazeView(makeMaze(d,valid)),valid,bar:true,duration:[5600,4600,3650,2800][d]}
 },
 capitals,flags,
 *countdown({difficulty:d}){while(true)yield countdown(d)},
 *circle({difficulty:d}){while(true)yield findCircle(d)},
 *sad({difficulty:d}){while(true)yield sadSmiley(d)},
 count:countShapes,
 *collision({difficulty:d}){while(true)yield collision(d)},
 arrow:ctx=>illusion('arrow',ctx),
 tee:ctx=>illusion('tee',ctx),
 tracks:ctx=>illusion('tracks',ctx),
 pairs,
 population:ctx=>geography(false,ctx),
 area:ctx=>geography(true,ctx),
 four:ctx=>lineGame(true,ctx),
 abc:alphabet,
 line:ctx=>lineGame(false,ctx),
 positive,
 animals:ctx=>silhouettes('animals',ctx),
 flying:ctx=>silhouettes('flying',ctx),
 manmade:ctx=>silhouettes('manmade',ctx),
 dice,cars,fitting,gift
}
