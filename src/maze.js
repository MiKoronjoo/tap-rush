import { picture } from './pictures.js'
import { rand, pick } from './random.js'

// Six ports in clockwise order. A crossing never changes the strand being followed.
//    1   2
// 0         3
//    5   4
const tiles=[
 [3,5,4,0,2,1], [3,4,5,0,1,2], [3,2,1,0,5,4],
 [1,0,4,5,2,3], [1,0,3,2,5,4], [1,0,5,4,3,2],
 [2,5,0,4,3,1], [2,4,0,5,1,3], [2,3,0,1,5,4]
]
const flipX=[3,2,1,0,5,4],flipY=[0,5,4,3,2,1]
export function connect({id,x,y},port){
 const flip=p=>x?flipX[p]:y?flipY[p]:p
 return flip(tiles[id][flip(port)])
}
export function trace(grid,row){
 let col=0,port=0
 const height=grid.length,width=grid[0].length
 // Every edge has degree two except at an endpoint, so this walk cannot loop.
 for(let steps=0;steps<height*width*6;steps++){
  const out=connect(grid[row][col],port)
  if(out===0||out===3){
   col+=out===0?-1:1
   if(col<0||col===width)return {right:col===width,row}
   port=3-out
  }else if(row===0&&out<3 || row===height-1&&out>3){
   port=flipX[out] // the m9 cap connects the two ports on this edge
  }else{
   row+=out<3?-1:1
   port=flipY[out]
  }
 }
 throw Error('Invalid maze')
}

export function makeMaze(d,valid){
 const w=d===3?5:4,h=w
 for(let attempt=0;attempt<=32;attempt++){
  const grid=Array.from({length:h},()=>Array.from({length:w},()=>{
   const flip=rand(3)
   return {id:attempt===32?rand(3):rand(9),x:flip===1,y:flip===2}
  }))
  const routes=grid.map((_,mouse)=>({mouse,...trace(grid,mouse)}))
  const candidates=valid?routes.filter(route=>route.right):routes
  if(!candidates.length)continue
  const exit=pick(candidates)
  const cheese=valid?exit.row:pick(routes.map(r=>r.mouse).filter(row=>!exit.right||row!==exit.row))
  return {grid,mouse:exit.mouse,cheese}
 }
}

export function mazeView({grid,mouse,cheese}){
 const w=grid[0].length*60+60,h=grid.length*40+20
 const sprite=(id,x,y,width,height,sx=false,sy=false)=>
  `<image href="${picture('mouse-cheese/m'+id)}" width="${width}" height="${height}" transform="translate(${x+(sx?width:0)} ${y+(sy?height:0)}) scale(${sx?-1:1} ${sy?-1:1})"/>`
 let html=''
 for(const bottom of [false,true]){
  const y=bottom?h-10:0
  html+=sprite(10,0,y,30,10,false,bottom)+sprite(10,w-30,y,30,10,true,bottom)
  for(let x=30;x<w-30;x+=60)html+=sprite(9,x,y,60,10,false,bottom)
 }
 grid.forEach((row,r)=>{
  const y=10+r*40
  html+=sprite(r===mouse?'mouse':'nothing',0,y,30,40)
  row.forEach(({id,x, y:flip},c)=>html+=sprite(id,30+c*60,y,60,40,x,flip))
  html+=sprite(r===cheese?'cheese':'nothing',w-30,y,30,40,r!==cheese)
 })
 return `<svg class="maze" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" rx="15"/>${html}</svg>`
}
