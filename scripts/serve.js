import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {extname} from 'node:path'
const types={'.html':'text/html','.js':'text/javascript','.webmanifest':'application/manifest+json','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png'}
const port=Number(process.env.PORT||4173)
export const server=createServer(async(req,res)=>{
 const file=req.url.split('?')[0].slice(1)||'index.html'
 try{
  if(!/^[a-zA-Z0-9._-]+$/.test(file))throw Error()
  const data=await readFile('dist/'+file)
  res.writeHead(200,{'Content-Type':types[extname(file)]||'text/plain','Cache-Control':'no-cache'})
  res.end(data)
 }catch{res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port))
