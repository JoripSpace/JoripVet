import type {Hono} from 'hono'
import type {AppEnv} from '../src/types.ts'
import {PAGE,ASSETS} from './generated.ts'

export function registerFrontend(app:Hono<AppEnv>){
app.get('/',c=>c.html(PAGE,200,{'Cache-Control':'max-age=0, must-revalidate'}))
app.get('*',(c,next)=>{
 if(!Object.hasOwn(ASSETS,c.req.path))return next()
 const asset=ASSETS[c.req.path]
 const etag='"'+asset.version+'"'
 c.header('Cache-Control',c.req.query('v')===asset.version?'public, max-age=31536000, immutable':'no-cache')
 c.header('ETag',etag)
 if(c.req.header('If-None-Match')===etag)return c.body(null,304)
 c.header('Content-Type',asset.type)
 return c.body(Uint8Array.from(atob(asset.data),ch=>ch.charCodeAt(0)))
})
}
