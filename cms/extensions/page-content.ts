import type {Hono} from 'hono'
import {parseEnabledModuleIds} from '../../src/admin/modules.ts'
import {formAvailability} from '../../src/modules/forms/service.ts'
import {boardPostOrder,publicPostClause} from '../../src/modules/posts/boards.ts'
import type {AppEnv} from '../../src/types.ts'

type FormRow=Parameters<typeof formAvailability>[0]
type BoardRow={slug:string;default_sort:string}
type PostRow={id:number;display_order:number;slug:string;category:string|null;title:string;excerpt:string|null;image_key:string|null;image_alt:string|null;fields_json:string}
export type PagePost={id:number;order:number;slug:string;category:string;title:string;excerpt:string;imageKey:string;imageAlt:string;fields:Record<string,string>}
export type PageForm=ReturnType<typeof formContract>
export type PageContent={boards:Record<string,PagePost[]>;form:PageForm|null}

const MAX_BOARDS=20
const DEFAULT_LIMIT=24
const SLUG=/^[a-z0-9][a-z0-9_-]{0,79}$/
// 게시판이름[:개수]
const BOARD_SPEC=/^([a-z0-9][a-z0-9_-]{0,79})(?::([1-9]\d?|100))?$/
const FIELDS=`(SELECT json_group_object(f.field_key,v.value_text) FROM post_field_values v
  JOIN board_fields f ON f.id=v.field_id WHERE v.post_id=posts.id AND f.enabled=1 AND f.show_public=1) fields_json`
const COLUMNS=`id,display_order,slug,category,title,excerpt,image_key,image_alt,${FIELDS}`

const names=(value?:string)=>[...new Set((value||'').split(',').filter(Boolean))]
const postContract=(row:PostRow):PagePost=>({
 id:row.id,order:row.display_order,slug:row.slug,category:row.category||'',title:row.title,excerpt:row.excerpt||'',
 imageKey:row.image_key||'',imageAlt:row.image_alt||'',fields:JSON.parse(row.fields_json),
})
function formContract(row:FormRow){
 return {slug:row.slug,title:row.title,description:row.description,fields:JSON.parse(row.fields_json),consentText:row.consent_text,version:row.updated_at,state:formAvailability(row)}
}
const publicPosts=(board:string)=>{
 const open=publicPostClause(board)
 return {sql:`${open.sql} AND visibility='public'`,values:open.values}
}

// 잘못된 요청이면 null.
function readQuery(boards='',form=''){
 const specs=names(boards).map(spec=>BOARD_SPEC.exec(spec))
 if(specs.includes(null)||specs.length>MAX_BOARDS||(form&&!SLUG.test(form)))return null
 return {boards:(specs as RegExpExecArray[]).map(([,slug,limit])=>({slug,limit:Number(limit||DEFAULT_LIMIT)})),form}
}

// 화면을 서버에서 그릴 때 쓰는 공개 API. 누구나 볼 수 있는 내용만 담고, 한 화면에 필요한 글을 한 번에 준다.
export function registerPageContent(app:Hono<AppEnv>){
 app.get('/api/cms/v1/page-content',async c=>{
  const query=readQuery(c.req.query('boards'),c.req.query('form'))
  if(!query)return c.json({error:'invalid_query'},400)
  const db=c.env.DB
  const [settings,rows,forms]=await db.batch<unknown>([
   db.prepare("SELECT setting_value FROM site_settings WHERE setting_key='enabled_modules'"),
   db.prepare('SELECT slug,default_sort FROM boards WHERE enabled=1 AND member_only=0 AND paid_access_enabled=0 AND slug IN (SELECT value FROM json_each(?))').bind(JSON.stringify(query.boards.map(board=>board.slug))),
   db.prepare('SELECT * FROM forms WHERE slug=? AND enabled=1').bind(query.form),
  ])
  const modules=parseEnabledModuleIds((settings.results[0] as {setting_value:string}|undefined)?.setting_value)
  const open=new Map(modules.has('posts')?(rows.results as BoardRow[]).map(board=>[board.slug,board]):[])
  const boards=query.boards.filter(board=>open.has(board.slug))
  const results=boards.length?await db.batch<PostRow>(boards.map(({slug,limit})=>{
   const posts=publicPosts(slug)
   return db.prepare(`SELECT ${COLUMNS} FROM posts WHERE ${posts.sql} ORDER BY ${boardPostOrder(open.get(slug)!)} LIMIT ?`).bind(...posts.values,limit)
  })):[]
  const form=modules.has('forms')?forms.results[0] as FormRow|undefined:undefined
  const data:PageContent={
   boards:Object.fromEntries(boards.map(({slug},i)=>[slug,results[i].results.map(postContract)])),
   form:form?formContract(form):null,
  }
  return c.json({data,meta:{apiVersion:'v1'}},200,{'Cache-Control':'public, max-age=0, must-revalidate','X-Content-Type-Options':'nosniff'})
 })
}
