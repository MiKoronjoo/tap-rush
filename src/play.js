import {Match, handicap, seats, keys, wander, shuffled} from './engine.js'
import {pick} from './random.js'
import {modes} from './modes.js'
import {icon, avatar, hues} from './art.js'

export const feedbackMs={normal:1700,fast:1150}
// Restart timed attempts, resume live boards and advance independent prompts.
const restartOnMiss=new Set(['countdown','collision','positive','fitting'])
const continueOnHit=new Set(['tracks','gift'])
const keepOnMiss=new Set([
 'flash','items','five','circle','sad','pairs',
 'four','line','animals','flying','manmade','dice','cars'
])

export function startMatch(options,ui){
 const {app,modal,dialog,btn,t,num,tone,label,home}=ui
 const {count,difficulty,lang,fast}=options
 const match=new Match(options)
 const [top,bottom]=seats[count]
 const binding=keys[count]
 const player=i=>t.player+' '+num(i+1)
 const pad=i=>`<div class="lane" style="--hue:${hues[i]}"><button class="pad" data-index="${i}" aria-label="${player(i)}">
 ${avatar(i)}<span dir="${t.dir}">${player(i)} <kbd dir="ltr">${binding[i].replace('Key','')}</kbd></span><b dir="ltr">0</b></button></div>`
 app.innerHTML=`<div class="arena ${count===1?'solo':''}" dir="ltr">
 ${top.length?`<div class="pads upper">${top.map(pad).join('')}</div>`:''}
 <section class="board">
 <div class="rule flip" dir="${t.dir}"></div>
 <div class="stage"></div>
 <div class="timeBar" hidden></div>
 <div class="rule" dir="${t.dir}"></div>
 ${btn('pause',icon('pause'),'pauseBtn',label(t.pause))}
 <div class="progress"></div>
 </section>
 <div class="pads">${bottom.map(pad).join('')}</div></div>`
 const arena=app.querySelector('.arena'), stage=app.querySelector('.stage')
 const rules=app.querySelectorAll('.rule'),progress=app.querySelector('.progress')
 const pads=Array.from({length:count},(_,i)=>arena.querySelector(`[data-index="${i}"]`))
 const board=arena.querySelector('.board'),bar=arena.querySelector('.timeBar')
 const ctx={t,num,lang,difficulty,count}
 let timer,animation,paused=false,pausedAt,deadline,pending
 let frames,frame,started,drift,missed,reviewStart,played
 const resize=new ResizeObserver(()=>frame?.layout?.(stage))
 function stop(){
  clearTimeout(timer)
  cancelAnimationFrame(animation)
 }
 function wait(fn,time){
  clearTimeout(timer)
  pending=fn
  deadline=performance.now()+time
  timer=setTimeout(fn,time)
 }
 function resetBoard(){
  resize.disconnect()
  board.dataset.mode=match.mode
  board.classList.remove('white','review')
  bar.hidden=true
  rules.forEach(x=>x.textContent=t.games[match.mode][1])
 }
 function updateProgress(){
  progress.innerHTML=`${num(match.round+1)}/${num(match.order.length)}<span>${icon('bolt')}${num(match.progress)}/${num(options.points)}</span>`
 }
 function intro(){
  updateProgress()
  resetBoard()
  const [name]=t.games[match.mode]
  const body=`<small>${t.round} ${num(match.round+1)} / ${num(match.order.length)}</small>${name}`
  stage.className='stage messages'
  stage.innerHTML=`${count>1?`<div class="message flip" dir="${t.dir}">${body}</div>`:''}<div class="message" dir="${t.dir}">${body}</div>`
  wait(begin,fast?1100:2300)
 }
 function preparePads(){
  drift=null
  for(const [i,pad] of pads.entries()){
   pad.classList.remove('good','bad')
   const adjustment=handicap(match.scores,i,options.adaptive)
   pad.style.width=adjustment?adjustment.width+'%':'100%'
   pad.style.transform=''
   if(adjustment){
    const shift=(100-adjustment.width)/adjustment.width*100
    drift={pad,shift,position:wander(adjustment.seconds),start:performance.now()}
   }
   pad.classList.toggle('moving',!!adjustment)
  }
 }
 function begin(){
  preparePads()
  resetBoard()
  frames=modes[match.mode](ctx)
  present()
 }
 // The animation, bar and input use one monotonic clock. Moving targets are
 // evaluated again on input, so the frozen geometry is exactly what was scored.
 function sample(now){
  const elapsed=Math.max(0,now-started)
  if(drift){
   const offset=drift.position(now-drift.start)*drift.shift
   drift.pad.style.transform=`translateX(${offset}%)`
  }
  if(frame.bar)bar.style.transform='scaleY('+Math.max(0,1-elapsed/frame.duration)+')'
  if(frame.tick){
   const valid=frame.tick(elapsed,stage,ctx)
   if(valid!==match.valid){
    match.valid=valid
    if(valid)match.shownAt=frame.onset===undefined?now:started+frame.onset
   }
  }
  return elapsed
 }
 function animate(){
  if(paused||match.phase!=='live')return
  sample(performance.now())
  animation=requestAnimationFrame(animate)
 }
 function present(previousTime){
  stop()
  frame=frames.next(previousTime).value
  const body=frame.html
  board.classList.toggle('white',!!frame.white)
  bar.hidden=!frame.bar
  stage.className='stage'+(frame.mirror?' mirrored':'')
  if(frame.refresh)frame.refresh(stage)
  else stage.innerHTML=frame.mirror&&count>1?`<div class="flip">${body}</div><div>${body}</div>`:body
  if(frame.layout){
   frame.layout(stage)
   resize.observe(stage)
  }
  started=performance.now()
  match.present(!!frame.valid,started)
  if(frame.tick||frame.bar||drift)animate()
  wait(present,frame.duration)
 }
 function reactions(hitter,good,ms){
  const replies=good&&count>1?shuffled(t.outpaced):[]
  const delta=`<bdi dir="ltr">${good?'+':'−'}${num(1)}</bdi>`
  const timing=good&&match.mode!=='countdown'?' · '+num(ms)+' '+t.ms:''
  for(const [index,pad] of pads.entries()){
   if(index!==hitter&&!good)continue
   const won=good&&index===hitter
   const line=won?pick(t.positive):good?replies.pop():pick(t.negative)
   const lane=pad.parentElement
   lane.classList.add('reacting')
   const detail=index===hitter?`<small>${delta}${timing}</small>`:''
   lane.insertAdjacentHTML('beforeend',`<div class="quip" dir="${t.dir}"><strong class="${won?'plus':'minus'}">${line}${detail}</strong></div>`)
  }
 }
 function review(){
  if(paused||match.phase!=='feedback'||!frame.review)return
  if(frame.review(performance.now()-reviewStart,stage))animation=requestAnimationFrame(review)
 }
 function hit(i){
  if(paused||match.phase!=='live')return
  const now=performance.now()
  // A delayed timeout must not turn an expired prompt into a scored tap.
  if(frame.acceptUntil!==undefined&&now-started>frame.acceptUntil){
   present()
   return
  }
  // Keep the frame on screen until its scheduled replacement actually runs.
  const elapsed=sample(Math.min(now,started+frame.duration))
  played=elapsed
  const result=match.hit(i,now)
  if(!result)return
  stop()
  board.classList.add('review')
  const {delta,ms}=result, good=delta>0
  missed=!good
  const pad=pads[i]
  pad.querySelector('b').textContent=num(match.scores[i])
  pad.classList.add(good?'good':'bad')
  reactions(i,good,ms)
  const explanation=frame.reveal?.(elapsed,stage,ctx,good)
  reviewStart=now
  review()
  if(explanation)rules.forEach(node=>node.innerHTML=explanation)
  updateProgress()
  tone(good?'good':'bad')
  wait(advance,fast?feedbackMs.fast:feedbackMs.normal)
  if(options.vibration){
   if(window.TapRushHaptics)window.TapRushHaptics.pulse(good)
   else navigator.vibrate?.(good?25:65)
  }
 }
 function advance(skip=false){
  match.advance(skip)
  for(const pad of pads){
   pad.classList.remove('good','bad')
   pad.parentElement.classList.remove('reacting')
   pad.parentElement.querySelector('.quip')?.remove()
  }
  if(match.phase==='done')return finish()
  if(match.phase==='ready')return intro()
  if(missed?restartOnMiss.has(match.mode):!continueOnHit.has(match.mode))return begin()
  preparePads()
  resetBoard()
  if(!(frame.resumeOnMiss||keepOnMiss.has(match.mode))||played>=frame.duration)return present(played)
  bar.hidden=!frame.bar
  started=performance.now()-played
  match.present(false,started)
  animate()
  wait(present,frame.duration-played)
 }
 function finish(){
  resize.disconnect()
  const max=Math.max(...match.scores)
  const winners=match.scores.map((s,i)=>s===max?i:-1).filter(i=>i>=0)
  const title=count===1?t.practice:winners.length>1?t.tie:player(winners[0])+' '+t.wins
  app.innerHTML=`<div class="results">
  ${icon('trophy')}<h2>${title}</h2>
  ${match.scores.map((score,i)=>`<div class="result ${score===max?'winner':''}">${avatar(i)}${player(i)}<b dir="ltr">${num(score)}</b></div>`).join('')}
  ${match.best!==null?`<p>${t.best} · ${num(match.best)} ${t.ms}</p>`:''}
  ${btn('replay',icon('play')+t.replay,'cta primary')}
  ${btn('home',t.home,'cta')}</div>`
 }
 function resume(){
  if(!paused)return
  paused=false
  arena.classList.remove('paused')
  const duration=performance.now()-pausedAt
  if(match.phase==='live'){
   started+=duration
   match.shownAt+=duration
   if(drift)drift.start+=duration
   if(frame.tick||frame.bar||drift)animate()
  }
  if(match.phase==='feedback'){
   reviewStart+=duration
   review()
  }
  wait(pending,Math.max(0,deadline-pausedAt))
 }
 function command(action){
  if(action==='pause'){
   if(match.phase==='done')return home()
   if(paused)return
   paused=true
   pausedAt=performance.now()
   stop()
   arena.classList.add('paused')
   modal(t.paused,`${btn('resume',icon('play')+t.resume,'cta primary')}
    ${options.skip?btn('skip',icon('next')+t.next,'cta'):''}
    ${btn('home',t.home,'cta')}`)
   return
  }
  dialog.close()
  if(action==='resume')resume()
  if(action==='skip'){
   paused=false
   arena.classList.remove('paused')
   advance(true)
  }
  if(action==='home'){
   resize.disconnect()
   home()
  }
  if(action==='replay')ui.replay()
 }
 function key(code){
  const i=binding.indexOf(code)
  if(i<0||match.phase==='done')return false
  hit(i)
  return true
 }
 arena.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  const pad=e.target.closest('.pad')
  if(pad)hit(Number(pad.dataset.index))
  else if(e.target.matches('.lane')){
   const lane=e.target
   lane.classList.add('miss')
   setTimeout(()=>lane.classList.remove('miss'),180)
  }
 })
 arena.addEventListener('click',e=>{
  const pad=e.target.closest('.pad')
  if(pad&&e.detail===0)hit(Number(pad.dataset.index))
 })
 intro()
 return {command,key,resume}
}
