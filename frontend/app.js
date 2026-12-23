const $=(s,root=document)=>root.querySelector(s)
const $$=(s,root=document)=>[...root.querySelectorAll(s)]
const api='/api/cms/v1/'

function el(tag,props={},...children){
 const node=document.createElement(tag)
 for(const [key,value] of Object.entries(props)){
  if(key in node)node[key]=value
  else node.setAttribute(key,value)
 }
 node.append(...children.filter(child=>child!=null))
 return node
}

async function read(path){
 const res=await fetch(api+path)
 if(!res.ok)throw Error(path+' '+res.status)
 return (await res.json()).data
}

const mediaUrl=key=>'/media/'+key.split('/').map(encodeURIComponent).join('/')

/** 게시판 글을 읽어 그린다. 글이 없으면 구역을 숨기고, 읽지 못하면 안내를 남긴다. */
async function board(key,render){
 const target=$(`[data-board="${key}"]`)
 try{
  const items=await read('boards/'+key+'/posts?pageSize=24')
  if(!items.length){(target.closest('section')||target).hidden=true;return}
  render(items,target)
 }catch(error){
  console.error(error)
  const place=target.dataset.fail?$(target.dataset.fail):target
  place.replaceChildren(el('p',{className:'fail',textContent:'지금은 내용을 불러올 수 없습니다. 잠시 후 새로고침해 주세요.'}))
 }
}

/** 기본 정보 게시판의 첫 글을 전화번호·주소·안내 문구에 반영한다. */
async function info(){
 try{
  const [item]=await read('boards/info/posts?pageSize=1')
  if(!item)return
  const {fields}=item
  if(fields.phone)$$('a[href^="tel:"]').forEach(a=>{a.href='tel:'+fields.phone.replace(/[^\d+]/g,'')})
  $$('[data-info]').forEach(node=>{const value=fields[node.dataset.info];node.textContent=value||'';node.hidden=!value})
  $$('[data-mail]').forEach(a=>{a.textContent=fields.email||'';a.href='mailto:'+(fields.email||'');a.hidden=!fields.email})
  $$('[data-lines]').forEach(list=>list.replaceChildren(...(fields[list.dataset.lines]||'').split('\n').filter(line=>line.trim()).map(line=>el('li',{textContent:line.trim()}))))
 }catch(error){console.error(error)}
}

async function application(){
 const form=$('#form'),notice=$('#notice'),result=$('#result')
 let data
 try{
  data=await read('forms/consultation')
  if(data.state!=='open')throw Error('closed')
 }catch{
  notice.textContent='지금은 온라인 신청을 받지 않습니다. 전화로 문의해 주세요.'
  return
 }
 notice.textContent=data.description
 $('#fields').replaceChildren(...data.fields.map(field=>{
  const input=el(field.type==='select'?'select':field.type==='textarea'?'textarea':'input',{name:field.key,required:field.required})
  if(field.type==='select'){
   input.add(new Option('선택해 주세요',''))
   field.options.forEach(value=>input.add(new Option(value,value)))
  }else if(input.tagName==='INPUT')input.type=field.type
  else input.rows=4
  return el('label',{className:field.type==='textarea'?'wide':''},el('span',{textContent:field.label+(field.required?'':' (선택)')}),input)
 }))
 $('#consent+span').textContent=data.consentText
 form.hidden=false
 let key=crypto.randomUUID()
 form.addEventListener('input',()=>{key=crypto.randomUUID();result.textContent=''})
 form.addEventListener('submit',async event=>{
  event.preventDefault()
  const button=$('button',form)
  button.disabled=true
  result.textContent='보내는 중입니다.'
  try{
   const res=await fetch(api+'forms/consultation/submissions',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key},body:JSON.stringify({version:data.version,consent:$('#consent').checked,values:Object.fromEntries(new FormData(form))})})
   if(!res.ok||!(await res.json()).ok)throw Error('submit '+res.status)
   form.reset()
   key=crypto.randomUUID()
   result.textContent='신청이 접수되었습니다.'
  }catch(error){
   console.error(error)
   result.textContent='접수 여부를 확인하지 못했습니다. 입력한 내용을 확인하고 다시 보내 주세요.'
  }finally{button.disabled=false}
 })
}

info()
application()

board('signs',(items,target)=>{
 const answer=$('#ans')
 const phone=$('a[href^="tel:"]')
 const show=index=>{
  const item=items[index]
  answer.className='ans'+(item.fields.urgent==='응급'?' now':'')+(index===items.length-1?' br':'')
  answer.replaceChildren(
   el('div',{className:'when',textContent:item.fields.when||''}),
   el('p',{textContent:item.excerpt}),
   ...(item.fields.bring?[el('h3',{textContent:'오실 때 챙겨 주세요'}),el('p',{textContent:item.fields.bring})]:[]),
   el('a',{className:'btn',href:phone.href,textContent:'전화하기'}))
  $$('button',target).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)))
 }
 target.replaceChildren(...items.map((item,index)=>el('li',{},el('button',{type:'button',textContent:item.title,onclick:()=>show(index)}))))
 show(0)
})
board('steps',(items,target)=>target.replaceChildren(...items.map(item=>el('li',{},el('h3',{textContent:item.title}),el('p',{textContent:item.excerpt})))))
board('costs',(items,target)=>target.replaceChildren(...items.map(item=>el('tr',{},el('td',{textContent:item.title}),el('td',{textContent:item.fields.dog||'-'}),el('td',{textContent:item.fields.cat||'-'})))))

const DAYS='일월화수목금토'
const minutes=text=>{const found=/^(\d{1,2}):(\d{2})$/.exec((text||'').trim());return found?Number(found[1])*60+Number(found[2]):null}
const clock=m=>`${Math.floor(m/60)}:${String(m%60).padStart(2,'0')}`
/** 하루의 진료 구간. 쉬는 날은 빈 배열이고, 점심시간이 있으면 두 구간으로 나눈다. */
function periods({open,close,rest_start,rest_end}){
 const [from,to,restFrom,restTo]=[open,close,rest_start,rest_end].map(minutes)
 if(from===null||to===null||to<=from)return []
 if(restFrom===null||restTo===null||restFrom<=from||restTo<=restFrom||restTo>=to)return [[from,to]]
 return [[from,restFrom],[restTo,to]]
}
function stateText(week,day,now){
 const today=week[day]
 const current=today.find(([from,to])=>now>=from&&now<to)
 if(current)return `지금 진료 중입니다. 오늘 ${clock(today.at(-1)[1])}까지`
 const next=today.find(([from])=>now<from)
 if(next)return next===today[0]?`오늘 ${clock(next[0])}부터 진료합니다`:`지금은 점심시간입니다. ${clock(next[0])}부터 진료합니다`
 const ahead=[1,2,3,4,5,6,7].find(n=>week[(day+n)%7].length)
 if(!ahead)return ''
 const target=(day+ahead)%7
 return `${today.length?'오늘 진료는 끝났습니다':'오늘은 쉽니다'}. ${ahead===1?'내일':DAYS[target]+'요일'} ${clock(week[target][0][0])}에 엽니다`
}
board('hours',(items,target)=>{
 const week=Array.from(DAYS,name=>periods(items.find(item=>item.title.trim().startsWith(name))?.fields||{}))
 const all=week.flat(2)
 const from=Math.min(...all)-30,span=Math.max(...all)+60-from
 const at=m=>(m-from)/span*100
 const draw=()=>{
  const seoul=new Date(Date.now()+9*36e5),day=seoul.getUTCDay(),now=seoul.getUTCHours()*60+seoul.getUTCMinutes()
  $('#state').textContent=stateText(week,day,now)
  target.replaceChildren(...[1,2,3,4,5,6,0].map(d=>{
   const track=el('div',{className:'track'},...(week[d].length?week[d].map(([a,b])=>el('i',{style:`left:${at(a)}%;width:${at(b)-at(a)}%`,textContent:`${clock(a)}~${clock(b)}`})):[el('em',{textContent:'쉽니다'})]))
   if(d===day&&now>from&&now<from+span)track.append(el('u',{style:`left:${at(now)}%`}))
   const row=el('li',{className:d===day?'today':''},el('span',{textContent:DAYS[d]}),track)
   if(d===day)row.setAttribute('aria-current','date')
   return row
  }))
 }
 draw()
 setInterval(draw,60000)
})
