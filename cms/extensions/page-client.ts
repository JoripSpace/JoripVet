import type {Context,Hono} from 'hono'
import type {AppEnv} from '../../src/types.ts'
import type {PageContent} from './page-content.ts'

export type {PageContent,PageForm,PagePost} from './page-content.ts'
export type PageClient=ReturnType<typeof createPageClient>
export type PageRequest={boards?:Record<string,number>;form?:string}

const queryOf=({boards={},form=''}:PageRequest)=>new URLSearchParams({
 boards:Object.entries(boards).map(([slug,limit])=>`${slug}:${limit}`).join(','),form,
})

// 같은 워커의 공개 API로 화면에 쓸 글을 읽는다. 방문자 쿠키는 넘기지 않아 공개 글만 받는다.
export function createPageClient(app:Hono<AppEnv>,c:Context<AppEnv>){
 return async(request:PageRequest):Promise<PageContent>=>{
  const res=await app.request(`${new URL(c.req.url).origin}/api/cms/v1/page-content?${queryOf(request)}`,{headers:{Accept:'application/json'}},c.env)
  if(!res.ok)throw new Error(`cms_request_failed:${res.status}`)
  return (await res.json() as {data:PageContent}).data
 }
}
export const imageUrl=(key:string)=>key?'/media/'+key.split('/').map(encodeURIComponent).join('/'):''
