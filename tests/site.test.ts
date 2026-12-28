import test from 'node:test'
import assert from 'node:assert/strict'
import worker from '../src/index.ts'
import {ASSETS} from '../frontend/generated.ts'
import {memoryD1} from './support/sqlite.ts'

const origin='https://site.example.test'
type Post={title:string,excerpt:string,fields:Record<string,string>}
function setup(){
 const {db,sqlite,close}=memoryD1(true)
 const env={DB:db,SESSION_HASH_SALT:crypto.randomUUID(),DATA_ENCRYPTION_KEY:crypto.randomUUID()}
 const call=(path:string,init:RequestInit={})=>worker.request(origin+path,{...init,headers:{Origin:origin,'CF-Connecting-IP':'198.51.100.4','Content-Type':'application/json',...(init.headers as Record<string,string>??{})}},env)
 const posts=async(board:string)=>(await (await call('/api/cms/v1/boards/'+board+'/posts?pageSize=24')).json()).data as Post[]
 return {sqlite,close,call,posts}
}

test('홈페이지와 화면에 쓰는 파일이 모두 열린다',async()=>{
 const {close,call}=setup()
 try{
  const page=await call('/')
  assert.equal(page.status,200)
  const html=await page.text()
  assert.match(html,/<h1/)
  assert.match(html,/<script type="module" src="\/scene\.js\?v=/)
  assert.match(html,/<svg id="pet"/)
  assert.match(html,/<link rel="canonical" href="https:\/\/site\.example\.test\/">/)
  assert.match(html,/<meta property="og:image" content="https:\/\/site\.example\.test\/hero\.webp/)
  assert.match(html,/"@type":"VeterinaryCare"/)
  assert.match(html,/openingHoursSpecification/)
  assert.match(html,/종합백신/)
  const sitemap=await call('/sitemap.xml')
  assert.equal(sitemap.status,200)
  assert.match(await sitemap.text(),/https:\/\/site\.example\.test\//)
  const robots=await call('/robots.txt')
  assert.equal(robots.status,200)
  assert.match(await robots.text(),/Sitemap: https:\/\/site\.example\.test\/sitemap\.xml/)
  for(const path of Object.keys(ASSETS)){
   const res=await call(path)
   assert.equal(res.status,200,path)
   assert.equal((await call(path,{headers:{'If-None-Match':res.headers.get('ETag')!}})).status,304,path)
  }
 }finally{close()}
})

test('화면의 각 구역이 읽는 게시판에 글과 입력 항목이 있다',async()=>{
 const {close,posts}=setup()
 try{
  const counts={"info":1,"signs":6,"hours":7,"steps":4,"costs":5}
  for(const [board,count] of Object.entries(counts))assert.equal((await posts(board)).length,count,board)
  const [info]=await posts('info')
  assert.equal(info.fields.phone,'02-000-0000')
  const hours=await posts('hours')
  assert.deepEqual(hours.map(item=>item.title[0]).join(''),'월화수목금토일')
  assert.equal(hours[0].fields.open,'9:30')
  assert.ok(!hours[6].fields.open)
  assert.equal((await posts('signs')).filter(item=>item.fields.urgent==='응급').length,2)
 }finally{close()}
})

test('신청 내용은 동의한 경우에만 접수되고 암호화되어 저장된다',async()=>{
 const {sqlite,close,call}=setup()
 try{
  const page=await (await call('/')).text() // 화면이 실제로 보내는 양식 버전으로 접수를 확인한다
  const data=JSON.parse(page.match(/<script id="__INITIAL_DATA__" type="application\/json">([\s\S]*?)<\/script>/)![1]).form
  assert.equal(data.state,'open')
  const sample:Record<string,string>={tel:'010-1234-5678'}
  const values=Object.fromEntries(data.fields.map((f:{key:string,type:string,options:string[]})=>[f.key,f.type==='select'?f.options[0]:sample[f.type]??'홍길동']))
  const send=(consent:boolean)=>call('/api/cms/v1/forms/consultation/submissions',{method:'POST',headers:{'Idempotency-Key':crypto.randomUUID()},body:JSON.stringify({version:data.version,consent,values})})
  assert.notEqual((await send(false)).status,201)
  assert.equal((await send(true)).status,201)
  const rows=sqlite.prepare("SELECT payload_cipher FROM form_submissions WHERE form_id='consultation'").all() as {payload_cipher:string}[]
  assert.equal(rows.length,1)
  for(const value of Object.values(values) as string[])assert.ok(!rows[0].payload_cipher.includes(value))
 }finally{close()}
})
