import { rand, pick } from './random.js'
import { shuffled } from './engine.js'
import { picture } from './pictures.js'

export function* pairs({difficulty:d}){
 while(true){
  const step=[1080,860,690,540][d]*(.9+Math.random()*.2)
  const deck=shuffled(Array.from({length:18},(_,i)=>'b'+i))
  const upper=deck.slice(0,9),lower=deck.slice(9)
  // Two shared icons enter from opposite edges with a small stagger.
  for(const start of [rand(2),4]){
   const offset=rand(2)
   lower[start+offset]=upper[start+1-offset]
  }
  const icons=[...upper,...lower].map((id,i)=>({
   id,top:i<9,offset:i%9,angle:rand(360),spin:(rand(2)?1:-1)*(.02+Math.random()*.04)
  }))
  const html=`<svg class="scene pairs" viewBox="0 0 600 400">${icons.map(icon=>
   `<image href="${picture('pairs/'+icon.id)}" x="-71" y="-71" width="142" height="142"/>`).join('')}</svg>`
  let nodes,matched
  yield {html,duration:step*9,
   tick(ms,stage){
    nodes??=stage.querySelectorAll('image')
    const visible=new Map()
    matched=[]
    icons.forEach(({id,top,offset,angle,spin},i)=>{
     const pos=((ms/step-offset+9)%9)*150-75
     const x=top?pos:600-pos
     nodes[i].setAttribute('transform',`translate(${x} ${top?106:294}) rotate(${angle+ms*spin})`)
     if(x<0||x>600)return
     if(top)visible.set(id,i)
     else if(visible.has(id))matched.push(visible.get(id),i)
    })
    return matched.length>0
   },
   reveal(ms,stage,ctx,good){
    if(good)nodes.forEach((node,i)=>node.classList.add(matched.includes(i)?'paired':'dim'))
   }}
 }
}

const vehicles=Array.from({length:12},(_,i)=>'car0'+i)
const sprite=id=>`--sprite:url('${picture('cars/'+id)}')`
export function* cars({difficulty:d}){
 const target=pick(vehicles),others=vehicles.filter(id=>id!==target)
 const crossing=2400
 const traffic=Array.from({length:[9,15,21,28][d]},()=>({
  id:pick(others),size:11+rand(27),y:11+rand(78),speed:.45+Math.random()*.8,
  start:Math.random(),hue:rand(360)
 }))
 // Keep the wanted vehicle in the foreground and make it fully recognizable.
 const wanted={id:target,size:35+rand(11),y:22+rand(57),hue:rand(360)}
 const all=[...traffic,wanted]
 const html=`<div class="traffic"><div class="road">${all.map(v=>
  `<i class="car" style="${sprite(v.id)};width:${v.size}%;height:${v.size*.67}%;top:${v.y}%;background:hsl(${v.hue} 72% 54%)"></i>`).join('')}</div>
  <div class="wanted"><i style="${sprite(target)}"></i></div></div>`
 let elapsed=0
 while(true){
  const delay=1450+rand(3200)
  const duration=delay+crossing*1.6
  let nodes
  yield {html,duration,
   tick(ms,stage){
    nodes??=stage.querySelectorAll('.car')
    let visible=false
    all.forEach((v,i)=>{
     const phase=v===wanted?(ms-delay)/crossing:(v.start+(elapsed+ms)*v.speed/crossing)%1
     const x=100+v.size/2-phase*(100+v.size)
     nodes[i].style.left=x+'%'
     if(v===wanted)visible=x>=0&&x<=100
    })
    return visible
   },
   reveal(ms,stage,ctx,good){
    if(good)stage.classList.add('carFound')
   }}
  elapsed+=duration
 }
}

export function* fitting({difficulty:d}){
 // This mode has no timed bar. Keep its original gap distribution.
 let misses=0
 while(true){
  const fits=misses>=4||Math.random()<.36
  misses=fits?0:misses+1
  const gap=82+rand(110)
  const center=122+rand(157)
  const margin=[32,23,14,7][d]+rand(18)
  const radius=(gap+(fits?-margin:margin))/2
  const top=center-gap/2,bottom=center+gap/2
  const valid=center-radius>top&&center+radius<bottom
  const speed=3*[.17,.23,.31,.405][d]*(.8+Math.random()*.4)
  const phase=Math.random()*2*Math.PI
  const duration=600/speed
  const html=`<svg class="scene fitting" viewBox="0 0 600 400">
   <circle cy="${center}" r="${radius}" fill="hsl(${rand(360)} 75% 47%)"/>
   <path d="M12 0H70V${top}H12ZM12 ${bottom}H70V400H12Z" fill="currentColor" opacity=".8"/>
  </svg>`
  yield {html,duration,valid,
   tick(ms,stage){
    const t=Math.min(1,ms/duration)
    const distance=t+.04*(Math.sin(phase+t*2*Math.PI)-Math.sin(phase))
    const x=600-radius-600*distance
    stage.querySelector('circle').setAttribute('cx',x)
    const dx=Math.max(0,x-70,12-x)
    stage.querySelector('path').classList.toggle('contact',Math.hypot(dx,gap/2)<=radius)
    return valid&&t<1
   }}
 }
}
