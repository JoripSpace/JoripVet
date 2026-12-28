// 동물병원 메인 화면: 허스키가 공과 손끝을 눈으로 따라온다. 공을 던지면 물어 오고, 쓰다듬으면 눈을 감는다.
// 모두 SVG라서 가볍고, 강아지가 쉬는 동안에는 계산도 멈춘다.
const $=s=>document.querySelector(s)
const NS='http://www.w3.org/2000/svg'
const hero=$('.hero'),stage=$('#pet'),pause=$('#rest')
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,k)=>a+(b-a)*k
const HEAD=[360,300],GROUND=742,BALL=44,BOUNDS=[-560,760]
const INK='#123a30',COAT='#5d6f78',DEEP='#45555e',FUR='#ffffff',SHADE='#e3ebee',PINK='#f29a9a'

const ART=`
<defs>
 <clipPath id="eyeL"><ellipse cx="-62" cy="-14" rx="25" ry="23"/></clipPath>
 <clipPath id="eyeR"><ellipse cx="62" cy="-14" rx="25" ry="23"/></clipPath>
</defs>
<ellipse class="shadow" cx="360" cy="748" rx="250" ry="20"/>
<g data-part="tail"><path fill="${COAT}" d="M520 690C610 706 676 650 668 566C664 520 630 492 600 506C574 518 590 548 602 566C622 598 590 630 530 624Z"/><path fill="${FUR}" d="M668 566C664 520 630 492 600 506C574 518 590 548 602 566C606 573 608 580 607 587C628 590 650 582 668 566Z"/></g>
<g data-part="body">
 <path fill="${COAT}" d="M232 420C196 500 168 600 176 690C178 726 196 742 230 742H500C536 742 552 724 552 690C554 596 524 494 488 420C468 350 252 350 232 420Z"/>
 <path fill="${DEEP}" d="M176 690C170 620 206 584 246 592C286 602 300 652 290 742H230C196 742 178 726 176 690ZM552 690C556 620 518 584 478 592C438 602 424 652 434 742H500C536 742 552 724 552 690Z"/>
 <path fill="${FUR}" d="M262 420C252 500 262 560 288 600C296 650 292 700 290 742H434C430 700 428 650 436 600C462 560 470 500 460 420Z"/>
 <path fill="none" stroke="${SHADE}" stroke-width="7" stroke-linecap="round" d="M362 610V742M318 520L336 548L352 524L364 552L378 524L394 548L410 518"/>
 <path fill="${FUR}" d="M274 742C262 742 256 732 260 720C266 704 286 698 308 698C338 698 354 712 354 728C354 738 348 742 338 742ZM450 742C462 742 468 732 464 720C458 704 438 698 416 698C386 698 370 712 370 728C370 738 376 742 386 742Z"/>
 <path fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" d="M294 724V738M320 724V738M402 724V738M428 724V738"/>
 <path fill="#c8321f" d="M250 440C300 486 424 486 472 440L478 466C424 518 298 518 244 466Z"/>
 <g data-part="tag"><circle cx="361" cy="516" r="24" fill="#dcea45" stroke="${INK}" stroke-width="5"/><path fill="${INK}" d="M349 512h8v-8h8v8h8v8h-8v8h-8v-8h-8z"/></g>
</g>
<g data-part="head">
 <g data-part="earL"><path fill="${COAT}" d="M-128-58C-150-140-142-214-120-232C-92-226-48-176-26-116Z"/><path fill="#f6c3bd" d="M-112-84C-124-138-122-184-112-200C-92-188-66-152-52-118Z"/></g>
 <g data-part="earR"><path fill="${COAT}" d="M128-58C150-140 142-214 120-232C92-226 48-176 26-116Z"/><path fill="#f6c3bd" d="M112-84C124-138 122-184 112-200C92-188 66-152 52-118Z"/></g>
 <path fill="${COAT}" d="M0-146C76-146 142-98 150-22C156 34 178 66 152 92C134 142 66 170 0 170C-66 170-134 142-152 92C-178 66-156 34-150-22C-142-98-76-146 0-146Z"/>
 <g data-part="mask"><path fill="${FUR}" d="M0-34C14-70 44-92 74-82C116-68 128-22 134 20C140 62 156 74 140 94C118 138 62 162 0 162C-62 162-118 138-140 94C-156 74-140 62-134 20C-128-22-116-68-74-82C-44-92-14-70 0-34Z"/><path fill="${FUR}" d="M0-134C10-116 12-92 0-66C-12-92-10-116 0-134Z"/></g>
 <g data-part="eyes">
  <g clip-path="url(#eyeL)"><rect x="-90" y="-40" width="56" height="54" fill="#fff"/><g class="iris"><circle cx="-62" cy="-14" r="19" fill="#4aa8d8"/><circle cx="-62" cy="-14" r="10" fill="#10201c"/><circle cx="-55" cy="-21" r="5" fill="#fff"/></g><rect class="lid" x="-92" y="-92" width="60" height="54" fill="${COAT}"/></g>
  <g clip-path="url(#eyeR)"><rect x="34" y="-40" width="56" height="54" fill="#fff"/><g class="iris"><circle cx="62" cy="-14" r="19" fill="#4aa8d8"/><circle cx="62" cy="-14" r="10" fill="#10201c"/><circle cx="69" cy="-21" r="5" fill="#fff"/></g><rect class="lid" x="32" y="-92" width="60" height="54" fill="${COAT}"/></g>
  <g class="open" fill="none" stroke="${INK}" stroke-width="6"><ellipse cx="-62" cy="-14" rx="25" ry="23"/><ellipse cx="62" cy="-14" rx="25" ry="23"/></g>
  <path class="happy" fill="none" stroke="${INK}" stroke-width="8" stroke-linecap="round" d="M-88-8C-78-28-46-28-36-8M36-8C46-28 78-28 88-8"/>
  <path class="brow" fill="none" stroke="${DEEP}" stroke-width="9" stroke-linecap="round" d="M-92-58C-80-68-62-70-48-62M92-58C80-68 62-70 48-62"/>
 </g>
 <g data-part="muzzle">
  <path class="tongue" fill="${PINK}" stroke="${INK}" stroke-width="5" d="M-26 98C-30 150-20 176 0 176C20 176 30 150 26 98Z"/>
  <path fill="${SHADE}" d="M-74 66C-74 30-36 16 0 16C36 16 74 30 74 66C74 100 42 116 0 108C-42 116-74 100-74 66Z"/>
  <path fill="${FUR}" d="M-68 60C-68 28-34 14 0 14C34 14 68 28 68 60C68 90 38 104 0 98C-38 104-68 90-68 60Z"/>
  <path fill="${INK}" d="M-30 28C-30 14-14 10 0 10C14 10 30 14 30 28C30 44 12 58 0 58C-12 58-30 44-30 28Z"/>
  <path fill="#8aa39b" d="M-16 20C-8 15 6 15 12 19C6 24-10 25-16 20Z"/>
  <path fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" d="M0 58V76C-6 96-40 98-50 82M0 76C6 96 40 98 50 82"/>
 </g>
</g>
<ellipse class="ball-shadow" rx="40" ry="8" cy="750"/>
<g data-part="ball" tabindex="0" role="button" aria-label="공 던지기"><circle r="70" fill="transparent"/><g class="spin"><circle r="${BALL}" fill="#fff" stroke="${INK}" stroke-width="5"/><path fill="none" stroke="#c8321f" stroke-width="7" stroke-linecap="round" d="M-34-26C-10-14-10 14-34 26M34-26C10-14 10 14 34 26"/></g></g>`

function start(){
 stage.innerHTML=ART
 const part=Object.fromEntries([...stage.querySelectorAll('[data-part]')].map(node=>[node.dataset.part,node]))
 const [irisL,irisR]=stage.querySelectorAll('.iris'),lids=stage.querySelectorAll('.lid'),spinner=stage.querySelector('.spin'),ground=stage.querySelector('.ball-shadow')
 let ball={x:-170,y:-240,vx:140,vy:0,turn:0},grip=null,mode='free',look={x:0,y:0},pointer=null,pose={x:0,y:0,tilt:0,drop:0},joy=0,pet=0,clock=0,last=0,running=false,seen=true,halted=false,blink=2,idle=0,trail=[]
 const toStage=event=>{const p=new DOMPoint(event.clientX,event.clientY).matrixTransform(stage.getScreenCTM().inverse());return {x:p.x,y:p.y}}
 const move=(node,text)=>node.setAttribute('transform',text)
 const limits=()=>{const m=stage.getScreenCTM().inverse(),box=hero.getBoundingClientRect();return [Math.max(BOUNDS[0],new DOMPoint(box.left,0).matrixTransform(m).x+BALL),Math.min(BOUNDS[1],new DOMPoint(box.right,0).matrixTransform(m).x-BALL)]}

 function physics(dt){
  if(mode==='held'){ball={...ball,...grip};return}
  if(mode==='mouth'){ball={...ball,x:HEAD[0]+pose.x*30,y:HEAD[1]+pose.drop+92+pose.y*16,vx:0,vy:0};if(clock>idle){mode='free';idle=clock+1.2;ball={...ball,vx:-330-Math.random()*160,vy:-260}}return}
  const [left,right]=limits()
  let {x,y,vx,vy,turn}=ball
  vy+=1900*dt;x+=vx*dt;y+=vy*dt
  const floor=GROUND-BALL+4
  if(y>floor){y=floor;vy=Math.abs(vy)<90?0:-vy*.64;vx*=Math.exp(-dt*1.1)*(vy?0.94:1)}
  if(x<left||x>right){x=clamp(x,left,right);vx*=-.7}
  if(Math.abs(vx)<6&&!vy)vx=0
  ball={x,y,vx,vy,turn:turn+vx*dt/BALL*57}
  // 입 근처로 날아온 공은 덥석 문다.
  if(clock>idle&&Math.hypot(x-HEAD[0],y-HEAD[1]-80)<86&&Math.hypot(vx,vy)>240){mode='mouth';idle=clock+1.5;joy=1}
 }
 function draw(dt){
  const moving=mode==='held'||mode==='free'&&(ball.vx||ball.vy)
  const target=moving?ball:pointer??ball
  const gaze={x:clamp((target.x-HEAD[0])/420,-1,1),y:clamp((target.y-HEAD[1])/360,-1,1)}
  const ease=1-Math.exp(-dt*7),quick=1-Math.exp(-dt*16)
  look={x:mix(look.x,gaze.x,quick),y:mix(look.y,gaze.y,quick)}
  pose={x:mix(pose.x,gaze.x,ease),y:mix(pose.y,gaze.y,ease),tilt:mix(pose.tilt,pet>.4?-9:gaze.x*7,ease),drop:mix(pose.drop,pet>.4?14:0,ease)}
  joy=Math.max(moving?.55:0,joy-dt*.35);pet=Math.max(0,pet-dt*.9)
  const breath=Math.sin(clock*2.6),{x,y}=pose
  move(part.head,`translate(${HEAD[0]+x*20} ${HEAD[1]+y*12+pose.drop+breath*2}) rotate(${pose.tilt})`)
  move(part.mask,`translate(${x*10} ${y*7})`)
  move(part.eyes,`translate(${x*17} ${y*11})`)
  move(part.muzzle,`translate(${x*34} ${y*20})`)
  const perk=mode==='held'?1:0,flick=pet>.4?.35:0
  move(part.earL,`translate(${-x*9} ${-y*6+flick*30}) rotate(${-perk*5-flick*26} -80 -80)`)
  move(part.earR,`translate(${-x*9} ${-y*6+flick*30}) rotate(${perk*5+flick*26} 80 -80)`)
  for(const node of [irisL,irisR])move(node,`translate(${look.x*8} ${look.y*7})`)
  blink-=dt;if(blink<-.16)blink=2.2+Math.random()*3
  const shut=blink<0?Math.sin(clamp(-blink/.16,0,1)*Math.PI):0
  lids.forEach(node=>move(node,`translate(0 ${shut*54})`))
  stage.classList.toggle('pleased',pet>.4||mode==='mouth')
  stage.classList.toggle('pant',joy>.3&&mode!=='mouth')
  move(part.body,`translate(360 742) scale(${1-breath*.004} ${1+breath*.006}) translate(-360 -742)`)
  move(part.tag,`rotate(${x*8} 361 480)`)
  move(part.tail,`rotate(${Math.sin(clock*(8+Math.max(joy,pet)*11))*(3+Math.max(joy,pet)*17)} 540 680)`)
  move(part.ball,`translate(${ball.x} ${ball.y})`);move(spinner,`rotate(${ball.turn})`)
  const high=clamp((GROUND-ball.y)/700,0,1)
  move(ground,`translate(${ball.x} 0) scale(${1-high*.6} 1)`);ground.style.opacity=.3*(1-high)
  return moving||mode==='mouth'||joy>0||pet>0
 }
 function frame(now){
  running=false
  if(!seen)return
  const dt=Math.min(.033,(now-last)/1000||.016);last=now;clock+=dt
  physics(dt)
  if(draw(dt))calm=clock+8
  if(!halted&&clock<calm||mode!=='free'||halted&&clock<calm-7.4)wake()
 }
 let calm=8
 function wake(){if(!running&&seen){running=true;requestAnimationFrame(frame)}}
 function rouse(){if(clock>=calm-7.4&&!running)last=performance.now();calm=clock+8;wake()}

 part.ball.addEventListener('pointerdown',event=>{
  if(event.button)return
  event.preventDefault();stage.setPointerCapture(event.pointerId)
  grip=toStage(event);trail=[{...grip,at:event.timeStamp}];mode='held';rouse()
 })
 hero.addEventListener('pointermove',event=>{
  pointer=toStage(event)
  if(mode==='held'){grip=pointer;trail=[...trail,{...grip,at:event.timeStamp}].filter(p=>event.timeStamp-p.at<90)}
  else if(event.target.closest?.('[data-part=head]'))pet=Math.min(1.4,pet+.09)
  rouse()
 })
 hero.addEventListener('pointerleave',()=>{pointer=null})
 function release(event){
  if(mode!=='held')return
  const first=trail[0],end=trail.at(-1),ms=Math.max(16,event.timeStamp-first.at)
  mode='free';idle=clock+.12
  ball={...ball,vx:clamp((end.x-first.x)/ms*1000,-2200,2200),vy:clamp((end.y-first.y)/ms*1000,-2200,1500)}
  if(trail.length<3&&Math.hypot(end.x-first.x,end.y-first.y)<6)toss()
  rouse()
 }
 stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release)
 // 누르기만 하면 강아지 쪽으로 던진다.
 function toss(){
  const time=.8,dx=HEAD[0]-ball.x,dy=HEAD[1]+80-ball.y
  mode='free';idle=clock+.25;ball={...ball,vx:dx/time,vy:dy/time-950*time};rouse()
 }
 part.ball.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();toss()}})
 part.head.addEventListener('pointerdown',()=>{pet=1.4;rouse()})
 pause.addEventListener('click',()=>{halted=!halted;pause.textContent=halted?'다시 놀기':'가만히 있기';if(!halted)rouse()})
 new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;if(seen){last=performance.now();rouse()}}).observe(hero)
 hero.classList.add('ready')
 last=performance.now();wake()
}
if(hero.classList.contains('live')){try{start()}catch(error){console.error(error);hero.classList.remove('live','ready')}}
