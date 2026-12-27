import { chances, rand, pick } from './random.js'
import { timing } from './timing.js'

function arrow(a,b){
 const [left,right]=rand(2)?['#ff6268','#67ff74']:['currentColor','currentColor']
 const head=(x,r)=>`<path d="M${x-r} -26L${x} 0L${x-r} 26"/>`
 return `<g transform="translate(${-(a+b)/2} 0)">
  <g class="guides" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round">
   ${head(0,22)}${head(a,-22)}${head(a+b,22)}
  </g>
  <rect y="-4" width="${a}" height="8" fill="${left}"/>
  <rect class="align" style="transform:translate(${a}px,0)" y="-4" width="${b}" height="8" fill="${right}"/>
 </g>`
}
function tee(a,b){
 return `<g transform="translate(${-a/2} ${-b/2})">
  <rect y="-7" width="${a}" height="14"/>
  <rect class="align" style="transform:translate(${a/2}px,8px) rotate(90deg)" y="-7" width="${b}" height="14"/>
 </g>`
}
function rails(){
 let rungs=''
 for(let i=0;i<13;i++){
  const scale=1/(1+i*.39),y=154-310*scale
  rungs+=`<path d="M${-159*scale} ${y}h${318*scale}" stroke-width="${17*scale}"/>`
 }
 return `<g class="guides" stroke="currentColor" stroke-width="6" fill="none">
  <path d="M-142 -180L-23 100M142 -180L23 100"/>${rungs}
 </g>`
}
function tracks(a,b){
 return `<g class="bars" transform="translate(${-a/2} 64)">
  <rect y="-4" width="${a}" height="8"/>
  <rect class="align" style="transform:translate(${(a-b)/2}px,-178px)" y="-8" width="${b}" height="16"/>
 </g>`
}
export function* illusion(kind,{difficulty:d}){
 const draw={arrow,tee,tracks}[kind]
 const duration=timing[kind][d]
 const rail=kind==='tracks'?rails():''
 const start=rand(360),rotation=rand(2)?-.012:.012
 let elapsed=0,first=true
 for(const equal of chances(d)){
  const a=kind==='arrow'?76+rand(90):kind==='tee'?148+rand(56):95+rand(70)
  const diff=[.36,.25,.16,.09][d]+Math.random()*.09
  const b=equal?a:Math.round(a*(1+(rand(2)?1:-1)*diff))
  const color=pick(['#36db66','#e4d843','#ffad35','#61d1f6','#e989ee'])
  const angle=rail?start+elapsed*rotation:rand(360)
  const spin=rail?rotation:(rand(2)?1:-1)*(.012+.003*d)
  const bars=draw(a,b)
  const played=yield {
   html:`<svg class="scene illusion ${kind}" viewBox="-300 -200 600 400"><g fill="${color}"><g transform="scale(${kind==='arrow'?1:.8})">${rail}${bars}</g></g></svg>`,
   refresh:rail&&!first?stage=>{
    stage.querySelector('.illusion').classList.remove('aligned')
    stage.querySelector('.bars').outerHTML=bars
    stage.querySelector('.illusion>g').setAttribute('fill',color)
   }:null,
   valid:a===b,bar:true,duration,
   tick:kind==='arrow'?null:(ms,stage)=>{
    stage.querySelector('.illusion>g').setAttribute('transform',`rotate(${angle+ms*spin})`)
    return a===b
   },
   reveal(ms,stage){stage.querySelector('.illusion').classList.add('aligned')}
  }
  first=false
  elapsed+=played??duration
 }
}
