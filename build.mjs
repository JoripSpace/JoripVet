import {build} from 'esbuild'
import {readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const types={webp:'image/webp',svg:'image/svg+xml; charset=utf-8'}
const assets={}
let page=readFileSync('frontend/index.html','utf8')
function add(name,bytes,type){
 const version=createHash('sha1').update(bytes).digest('hex').slice(0,10)
 assets['/'+name]={type,version,data:Buffer.from(bytes).toString('base64')}
 page=page.replaceAll('"/'+name+'"','"/'+name+'?v='+version+'"')
}
for(const name of readdirSync('frontend/assets').sort())add(name,readFileSync('frontend/assets/'+name),types[name.split('.').pop()])
add('site.css',readFileSync('frontend/site.css'),'text/css; charset=utf-8')
add('app.js',readFileSync('frontend/app.js'),'text/javascript; charset=utf-8')
const scene=await build({entryPoints:['frontend/scene.js'],bundle:true,minify:true,format:'esm',target:'es2022',write:false,legalComments:'eof'})
add('scene.js',scene.outputFiles[0].contents,'text/javascript; charset=utf-8')
writeFileSync('frontend/generated.ts','export const PAGE='+JSON.stringify(page)+';\nexport const ASSETS:Record<string,{version:string,type:string,data:string}>='+JSON.stringify(assets)+';\n')
if(!process.argv.includes('--assets')) await build({entryPoints:['cms/extensions/preview.ts'],bundle:true,minify:true,external:['cloudflare:*'],format:'esm',outfile:'dist/worker.js'})
