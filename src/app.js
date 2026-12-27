import { languages, number, deviceLanguage } from './i18n.js'
import {languageFlag} from './flags.js'
import { group, icon, level, accents, doodles } from './art.js'
import { keys } from './engine.js'
import { modes } from './modes.js'
import { startMatch } from './play.js'

const app=document.querySelector('#app'), dialog=document.querySelector('#dialog')
const ids=Object.keys(modes)
const scales={points:[1,2,3,4,5,10,20,100],modeCount:[1,2,3,5,10,15,20,0]}
const defaults={lang:deviceLanguage(),theme:'dark',count:2,difficulty:1,sound:true,
 modes:ids,points:2,modeCount:0,fast:false,random:true,adaptive:true,vibration:true,loss:false,skip:true}
let cfg={...defaults},manualLanguage=false
try{
 const stored=JSON.parse(localStorage.getItem('taprush.v1'))
 Object.assign(cfg,stored)
 manualLanguage=Object.hasOwn(languages,stored?.lang)
 cfg.modes=ids.filter(id=>!stored?.excluded?.includes(id))
 if(!scales.points.includes(cfg.points))cfg.points=2
 if(!scales.modeCount.includes(cfg.modeCount))cfg.modeCount=0
}catch{}
if(!Object.hasOwn(languages,cfg.lang))cfg.lang=defaults.lang
const systemScheme=matchMedia('(prefers-color-scheme: dark)')
function applyTheme(){
 const darkSystem=window.TapRushHaptics?.isNightMode?.()??systemScheme.matches
 const dark=cfg.theme==='dark'||(cfg.theme==='system'&&darkSystem)
 document.documentElement.dataset.theme=dark?'dark':'light'
 document.querySelector('meta[name=theme-color]').content=dark?'#15162a':'#fffaf0'
}
window.tapRushSystemTheme=applyTheme
systemScheme.addEventListener('change',applyTheme)
applyTheme()
function save(){
 try{localStorage.setItem('taprush.v1',JSON.stringify({...cfg,lang:manualLanguage?cfg.lang:undefined,excluded:ids.filter(id=>!cfg.modes.includes(id))}))}catch{}
}
let t,match,installPrompt,audio
function tone(kind){
 if(!cfg.sound)return
 try{
  audio??=new AudioContext()
  if(audio.state==='suspended')audio.resume()
  for(const [i,hz] of ({good:[570,855],bad:[195,126],tap:[460]})[kind].entries()){
   const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime+i*.07
   osc.type='sine'
   osc.frequency.value=hz
   gain.gain.setValueAtTime(.12,now)
   gain.gain.exponentialRampToValueAtTime(.0001,now+.14)
   osc.connect(gain).connect(audio.destination)
   osc.start(now)
   osc.stop(now+.15)
  }
 }catch{}
}
const num=n=>number(n,cfg.lang)
const btn=(action,body,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${action}" ${attrs}>${body}</button>`
const label=text=>`aria-label="${text}" title="${text}"`
const keyboard=()=>`<div class="keylist" dir="ltr">${keys[cfg.count].map((key,i)=>`<kbd class="k${i}">${key==='Space'?t.space:key.replace('Key','')}</kbd>`).join('')}</div>`
function choices(kind,items,content){
 return `<section class="${kind}"><h2>${t[kind]}</h2><div class="choices" role="group" aria-label="${t[kind]}">${items.map((n,i)=>{
  const active=n===cfg[kind==='players'?'count':'difficulty']
  return btn(kind,content(n,i)+(active&&kind==='players'?`<span class="tick">${icon('check')}</span>`:''),'choice',`data-n="${n}" aria-pressed="${active}"`)
 }).join('')}</div></section>`
}
function home(){
 match=null
 t=languages[cfg.lang]
 document.title=t.title
 document.documentElement.lang=cfg.lang
 document.documentElement.dir=t.dir
 document.body.className=''
 app.innerHTML=`${doodles}
 <header>
  <div class="tools">${btn('help',icon('help')+'<span>'+t.help+'</span>','tool',label(t.help))}
  ${btn('about',icon('about'),'tool circle',label(t.about))}</div>
  <div class="tools">
  ${btn('theme',icon(cfg.theme),'tool circle',label(t.theme)+' aria-haspopup="dialog"')}
  ${btn('sound',icon(cfg.sound?'sound':'mute'),'tool circle',label(t.sound)+' aria-pressed="'+cfg.sound+'"')}
  ${btn('language',languageFlag(cfg.lang)+'<span>'+t.name+'</span>'+icon('down'),'tool',label(t.language))}</div>
 </header>
 <div class="home">
  <h1>${accents}<img src="${t.logo}" alt="${t.title}" draggable="false"></h1>
  ${choices('players',[1,2,3,4],n=>group(n)+`<span>${t.seats?.[n-1]??(num(n)+' '+(n===1||cfg.lang==='fa'?t.player:t.players))}</span>`)}
  ${choices('difficulty',[0,1,2,3],n=>level(n)+`<span>${t.levels[n]}</span>`)}
  <div class="actions">
   ${btn('quick',icon('bolt')+t.quick,'cta primary')}
   ${btn('custom',icon('sliders')+t.custom,'cta')}
  </div>
  ${btn('help',icon('keys')+t.keys+keyboard(),'hint')}
  ${installPrompt?btn('install',icon('install')+t.install,'hint install'):''}
 </div>`
}
function modal(title,body,closable=true){
 dialog.innerHTML=`<div class="modalTitle"><h2>${title}</h2>${closable?btn('close',icon('close'),'circle tool',label(t.close)):''}</div>${body}`
 if(!dialog.open)dialog.showModal()
}
function help(){
 modal(t.help,`<ol>${t.guide.map(x=>`<li>${x}</li>`).join('')}</ol>
 <div class="binding">${keys[cfg.count].map((key,i)=>`<span>${t.player} ${num(i+1)} <kbd class="k${i}">${key==='Space'?t.space:key.replace('Key','')}</kbd></span>`).join('')}</div>
 ${[2,3].includes(cfg.count)?`<p>${t.adaptiveInfo}</p>`:''}`)
}
function about(){
 modal(t.about,`<div class="scroll about">
  <img src="${t.logo}" alt="${t.title}">
  <div class="between"><span>${t.version}</span><bdi dir="ltr">1.4.3</bdi></div>
  <div class="between"><span>${t.developer}</span><bdi>${t.author}</bdi></div>
  <a class="repository" dir="ltr" href="https://github.com/MiKoronjoo/tap-rush" target="_blank" rel="noopener noreferrer">github.com/MiKoronjoo/tap-rush <span aria-hidden="true">↗</span></a>
  <p>${t.story}</p><p>${t.thanks}</p>
 </div>`)
}
function slider(id){
 const values=scales[id]
 return `<section class="scale">
  <div class="between"><label for="${id}">${t[id]}</label><output for="${id}"></output></div>
  <input id="${id}" type="range" min="0" max="${values.length-1}" step="1" value="${values.indexOf(cfg[id])}">
  <div class="steps">${values.map((n,i)=>btn('step',n?num(n):t.entire,'',`data-id="${id}" data-n="${i}" tabindex="-1"`)).join('')}</div>
  <small>${id==='points'?t.pointInfo:t.countInfo}</small>
 </section>`
}
function updateScales(){
 for(const [id,values] of Object.entries(scales)){
  const range=dialog.querySelector('#'+id)
  const value=cfg[id]
  const text=id==='points'?num(value):num(Math.min(value||ids.length,cfg.modes.length))
  const box=range.closest('.scale')
  range.setAttribute('aria-valuetext',value?num(value):t.entire)
  box.querySelector('output').textContent=text
  box.querySelectorAll('button').forEach((el,i)=>el.classList.toggle('selected',values[i]===value))
 }
}
function toggle(id,checked,name,detail='',type='setting'){
 return `<label class="row"><input type="checkbox" data-type="${type}" value="${id}" ${checked?'checked':''}><span>${name}${detail?`<small>${detail}</small>`:''}</span></label>`
}
function custom(){
 modal(t.custom,`<div class="scroll">
 <details class="modeList"><summary>${t.modes} <span id="total"></span></summary>
 ${btn('selectAll','','link')}
 ${ids.map(id=>toggle(id,cfg.modes.includes(id),...t.games[id],'mode')).join('')}
 </details>
 ${slider('points')}${slider('modeCount')}
 <details><summary>${t.more}</summary>
 ${['fast','random','adaptive','loss','vibration','skip'].map(id=>toggle(id,cfg[id],t[id],id==='adaptive'?t.adaptiveInfo:'')).join('')}
 </details></div>
 ${btn('play',icon('play')+t.play,'primary cta')}`)
 updateSelection()
}
function updateSelection(){
 const n=cfg.modes.length
 dialog.querySelector('#total').textContent=`(${num(n)}/${num(ids.length)})`
 dialog.querySelector('[data-action=selectAll]').textContent=n===ids.length?t.none:t.all
 dialog.querySelector('[data-action=play]').disabled=!n
 updateScales()
}
function close(){
 if(dialog.open)dialog.close()
 match?.resume()
}
function start(quick){
 dialog.close()
 document.body.className='playing'
 const options=quick?{...cfg,points:2,modeCount:10,modes:ids,random:true,loss:false,adaptive:true}:cfg
 const replay=()=>{match=startMatch({...options},{app,modal,dialog,btn,t,num,tone,label,home,replay})}
 replay()
}
dialog.addEventListener('input',e=>{
 const item=e.target
 if(item.type!=='range')return
 cfg[item.id]=scales[item.id][Number(item.value)]
 updateScales()
 save()
})
dialog.addEventListener('change',e=>{
 const item=e.target
 if(item.dataset.type==='setting')cfg[item.value]=item.checked
 if(item.dataset.type==='mode'){
  cfg.modes=ids.filter(id=>dialog.querySelector(`input[value="${id}"]`).checked)
  updateSelection()
 }
 save()
})
dialog.addEventListener('cancel',e=>{e.preventDefault();close()})
document.addEventListener('click',async e=>{
 const el=e.target.closest('button[data-action]')
 if(!el)return
 const {action,n}=el.dataset
 if(action==='sound')cfg.sound=!cfg.sound
 tone('tap')
 switch(action){
  case 'players':cfg.count=Number(n);break
  case 'difficulty':cfg.difficulty=Number(n);break
  case 'sound':break
  case 'help':return help()
  case 'about':return about()
  case 'step':{
   const range=dialog.querySelector('#'+el.dataset.id)
   range.value=n
   range.dispatchEvent(new Event('input',{bubbles:true}))
   return
  }
  case 'theme':return modal(t.theme,Object.entries(t.themes).map(([id,name])=>
   btn('scheme',icon(id)+name+(cfg.theme===id?icon('check'):''),'row scheme',`data-n="${id}" aria-pressed="${cfg.theme===id}"`)).join(''))
  case 'scheme':cfg.theme=n;applyTheme();dialog.close();break
  case 'language':return modal(t.language,`<div class="scroll languageGrid">${Object.entries(languages).map(([id,l])=>
   btn('locale',languageFlag(id)+`<bdi lang="${id}">${l.name}</bdi>`+(id===cfg.lang?icon('check'):''),'lang',`data-n="${id}" aria-pressed="${id===cfg.lang}"`)
  ).join('')}</div>`)
  case 'locale':cfg.lang=n;manualLanguage=true;dialog.close();break
  case 'quick':return start(true)
  case 'custom':return custom()
  case 'play':return start(false)
  case 'selectAll':
   cfg.modes=cfg.modes.length===ids.length?[]:ids
   dialog.querySelectorAll('input[data-type=mode]').forEach(x=>x.checked=cfg.modes.includes(x.value))
   save()
   return updateSelection()
  case 'close':return close()
  case 'install':await installPrompt?.prompt();installPrompt=null;break
  default:return match?.command(action)
 }
 save()
 home()
 if(e.detail===0)app.querySelector(`[data-action="${action}"]${n?'[data-n="'+n+'"]':''}`)?.focus()
})
function back(){
 if(dialog.open)close()
 else if(match)match.command('pause')
 else return false
 return true
}
window.tapRushBack=back
document.addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||dialog.open)return
 if(e.repeat){if(match)e.preventDefault();return}
 if(e.key==='Escape'&&back())e.preventDefault()
 else if(match?.key(e.code))e.preventDefault()
})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&match&&!dialog.open)match.command('pause')
})
window.addEventListener('beforeinstallprompt',e=>{
 e.preventDefault()
 installPrompt=e
 if(!match)home()
})
home()
if(location.protocol!=='file:'&&location.hostname!=='taprush.invalid'&&'serviceWorker' in navigator){
 navigator.serviceWorker.register('./sw.js').catch(console.error)
}
