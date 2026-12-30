import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import test from 'node:test'
import {Hono} from 'hono'
import {createPageClient} from '../cms/extensions/page-client.ts'
import {registerPageContent,type PageContent} from '../cms/extensions/page-content.ts'
import worker from '../src/index.ts'
import type {AppEnv} from '../src/types.ts'
import {memoryD1} from './support/sqlite.ts'

const DAY=86_400_000,origin='https://site.example.test'
const HIDDEN=/pc-(draft|scheduled|future|hidden|waiting|gone|inside)/
function setup(includeSite=false){
 const {db,sqlite,close}=memoryD1(includeSite),now=Date.now(),env={DB:db,SESSION_HASH_SALT:crypto.randomUUID(),DATA_ENCRYPTION_KEY:crypto.randomUUID()}
 const board=(slug:string,sort:string,member=0)=>sqlite.prepare('INSERT INTO boards(slug,name,board_type,enabled,member_only,default_sort,created_at,updated_at) VALUES(?,?,?,1,?,?,?,?)').run(slug,slug,'general',member,sort,now,now)
 const post=(boardSlug:string,slug:string,over:Record<string,string|number|null>={})=>{
  const row={board:boardSlug,type:'post',slug,title:slug,excerpt:'요약',body:'<p>본문</p><script>x</script>',status:'published',visibility:'public',approval_status:'approved',display_order:0,published_at:now-DAY,created_at:now-DAY,updated_at:now,...over}
  return Number(sqlite.prepare(`INSERT INTO posts(${Object.keys(row).join(',')}) VALUES(${Object.keys(row).map(()=>'?').join(',')})`).run(...Object.values(row)).lastInsertRowid)
 }
 const hide=(boardSlug:string)=>{
  post(boardSlug,'pc-draft',{status:'draft'});post(boardSlug,'pc-scheduled',{status:'scheduled',scheduled_at:now+DAY});post(boardSlug,'pc-future',{published_at:now+DAY})
  post(boardSlug,'pc-hidden',{visibility:'members'});post(boardSlug,'pc-waiting',{approval_status:'pending'});post(boardSlug,'pc-gone',{deleted_at:now})
 }
 const call=(path:string)=>worker.request(origin+path,{},env)
 const data=async(query:string)=>(await (await call('/api/cms/v1/page-content?'+query)).json() as {data:PageContent}).data
 return {sqlite,close,now,board,post,hide,call,data,env}
}
function boards(){
 const site=setup(),{board,post,hide,sqlite,now}=site
 board('pc-open','display_asc');board('pc-news','display_asc');board('pc-empty','display_asc');board('pc-members','display_asc',1)
 const first=post('pc-open','pc-first',{display_order:1});post('pc-open','pc-second',{display_order:2});hide('pc-open')
 post('pc-members','pc-inside');post('pc-empty','pc-draft-only',{status:'draft'})
 for(let i=1;i<=5;i++)post('pc-news','pc-news-'+i)
 const field=(key:string,shown:number)=>{
  sqlite.prepare("INSERT INTO board_fields(id,board_slug,field_key,field_label,field_type,enabled,show_public,created_at,updated_at) VALUES(?,?,?,?,'text',1,?,?,?)").run('pc-'+key,'pc-open',key,key,shown,now,now)
  sqlite.prepare('INSERT INTO post_field_values(post_id,field_id,value_text,updated_at) VALUES(?,?,?,?)').run(first,'pc-'+key,key+' 값',now)
 }
 field('price',1);field('memo',0)
 return site
}
const slugs=(items:{slug:string}[])=>items.map(item=>item.slug)

test('여러 게시판을 한 번에 주고 공개한 글과 항목만 담는다',async()=>{
 const {data,close}=boards()
 try{
  const content=await data('boards=pc-open:10,pc-news:3,pc-members,pc-none')
  assert.deepEqual(slugs(content.boards['pc-open']),['pc-first','pc-second'])
  assert.deepEqual(slugs(content.boards['pc-news']),['pc-news-1','pc-news-2','pc-news-3'])
  assert.deepEqual(Object.keys(content.boards),['pc-open','pc-news'])
  assert.deepEqual(content.boards['pc-open'][0].fields,{price:'price 값'})
  assert.doesNotMatch(JSON.stringify(content),HIDDEN)
 }finally{close()}
})
test('꺼진 기능의 내용은 주지 않는다',async()=>{
 const {sqlite,data,close}=boards()
 try{
  sqlite.prepare("INSERT OR REPLACE INTO site_settings(setting_key,setting_value,updated_at) VALUES('enabled_modules','[]',0)").run()
  assert.deepEqual(await data('boards=pc-open&form=consultation'),{boards:{},form:null})
 }finally{close()}
})
test('잘못된 요청은 거절한다',async()=>{
 const {call,close}=boards()
 try{
  for(const query of ["boards=a'b",'boards=a:0','boards=a:101','form=../x','boards='+Array.from({length:21},(_,i)=>'b'+i).join(','),'boards=A'])
   assert.equal((await call('/api/cms/v1/page-content?'+query)).status,400,query)
 }finally{close()}
})
test('모든 화면의 글을 게시판 순서 인덱스로 읽는다',async()=>{
 const {sqlite,env,call,close}=setup(true),plans=new Set<string>()
 try{
  const pages=(await (await call('/sitemap.xml')).text()).match(/(?<=<loc>https:\/\/site\.example\.test)[^<]*/g)!
  const prepare=env.DB.prepare.bind(env.DB)
  env.DB.prepare=((sql:string)=>{
   if(/(FROM|JOIN) posts/.test(sql))plans.add((sqlite.prepare('EXPLAIN QUERY PLAN '+sql).all() as {detail:string}[]).map(row=>row.detail).join(' | '))
   return prepare(sql)
  }) as typeof env.DB.prepare
  for(const path of [...pages,'/sitemap.xml'])await call(path)
  assert.ok(plans.size)
  for(const plan of plans)assert.doesNotMatch(plan,/SCAN (posts|post_field_values|board_fields)|TEMP B-TREE/,plan)
 }finally{close()}
})
test('방문자 쿠키를 공개 API에 넘기지 않는다',async()=>{
 const {env,close}=boards(),app=new Hono<AppEnv>(),cookies:Array<string|undefined>=[]
 try{
  app.use('/api/*',async(c,next)=>{cookies.push(c.req.header('cookie'));await next()})
  registerPageContent(app)
  app.get('/',async c=>c.json(await createPageClient(app,c)({boards:{'pc-open':5}})))
  assert.equal((await app.request('/',{headers:{Cookie:'session=1'}},env)).status,200)
  assert.deepEqual(cookies,[undefined])
 }finally{close()}
})
test('공개하지 않은 글은 홈페이지에 나오지 않는다',async()=>{
 const {sqlite,call,hide,close}=setup(true)
 try{
  const shown=(sqlite.prepare("SELECT DISTINCT board FROM posts WHERE board<>'info'").all() as {board:string}[]).map(row=>row.board)
  const pages=(await (await call('/sitemap.xml')).text()).match(/(?<=<loc>https:\/\/site\.example\.test)[^<]*/g)!
  assert.ok(shown.length&&pages.length)
  for(const board of shown){
   hide(board)
   for(const path of pages)assert.doesNotMatch(await (await call(path)).text(),HIDDEN,`${board} ${path}`)
   sqlite.prepare("DELETE FROM posts WHERE slug LIKE 'pc-%'").run()
  }
  const board=shown.find(slug=>slug!=='faq')!
  sqlite.prepare("UPDATE posts SET title='pc-title' WHERE board=?").run(board)
  const seen=async()=>{
   for(const path of pages)if((await (await call(path)).text()).includes('pc-title'))return true
   return false
  }
  assert.equal(await seen(),true,board)
  sqlite.prepare('UPDATE boards SET member_only=1 WHERE slug=?').run(board)
  assert.equal(await seen(),false,'회원 전용 게시판')
 }finally{close()}
})
test('화면 코드는 CMS DB와 내부 모듈을 직접 쓰지 않는다',()=>{
 for(const file of readdirSync('frontend').filter(name=>name.endsWith('.ts')&&name!=='generated.ts')){
  const code=readFileSync('frontend/'+file,'utf8')
  assert.doesNotMatch(code,/\.DB\b|\.prepare\(|\bSELECT\s.+\sFROM\b|from '\.\.\/src\/(?!types\.ts|cms\/client\.ts)/,file)
 }
})
