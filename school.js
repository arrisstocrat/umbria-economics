const groups=[
['Императоры',.138,.31,.418,'#a74a21','5–6 классы','7 900','Первое знакомство с экономикой. Через игры и примеры из жизни разбираемся, как люди делают выбор, и готовимся к первым олимпиадам без сложной математики.','Варвара Корда','Вс 10:00–11:00','M5 7l4 4 3-7 3 7 4-4-2 9H7ZM7 19h10'],
['Короли',.275,.56,.656,'#086667','7–9 классы','12 900','Начинаем с нуля или собираем разрозненные знания в систему. Учимся читать графики, решать задачи по финансам и объяснять каждый шаг решения.','Павел Маляренко','Вт и вс 20:00–21:30','M12 21V5m0 0Q5 9 12 15Q19 9 12 5M7 17h10M12 15Q4 4 4 13Q4 16 7 14M12 15Q20 4 20 13Q20 16 17 14'],
['Герцоги',.5,.277,.432,'#68349c','8–10 классы','12 900','Для тех, кто уже пробовал силы на олимпиадах или готов идти в быстром темпе. Разбираем экономические модели, строим кривые производственных возможностей и тренируемся на задачах регионального этапа.','Владимир Ханов','Ср 19:30–21:00 · Вс 10:00–11:30','M4 20h16V6h-3v4h-3V4h-4v6H7V6H4ZM10 20v-5h4v5'],
['Рыцари',.726,.54,.666,'#9e2834','Продвинутый уровень','','Для тех, кто успешно выступал на регионе или в финалах перечневых олимпиад. Разбираем продвинутые задачи по финансам, сравниваем методы и учимся обосновывать ответ.','Павел Маляренко','Ср и чт 20:00–21:30','M4 3l3 1 13 16M4 3l1 4 10 9m-2 2 5-5M20 3l-3 1-5 6m8-7-1 4-5 5M9 13l-5 7m2-7 5 5'],
['Рыцари+',.878,.245,.353,'#174783','Финалисты ВсОШ','15 900','Для участников и дипломантов заключительного этапа ВсОШ и сильных участников перечневых олимпиад. Готовимся к финалам ВсОШ и олимпиад первого уровня на сложных нестандартных задачах.','','','M12 2l2.7 6.5L22 9l-5.5 5 1.6 7-6.1-3.8L6 21l1.5-7L2 9l7.3-.5Z']
]
function crest(g){return '<svg viewBox="0 0 40 48"><path d="M2 5L20 1 38 5V25Q38 38 20 46Q2 38 2 25Z" fill="'+g[4]+'" stroke="#ffd888" stroke-width="2"/><path d="M5 8L20 4 35 8V25Q35 36 20 43Q5 36 5 25Z" stroke="#ffdc8b88" stroke-width="1"/><path d="'+g[10]+'" transform="translate(8 10)" stroke="#ffe7a4" stroke-width="2"/></svg>'}

const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)],scene=$('#scene'),world=$('#world'),view=$('#view'),places=$('#places'),clamp=(x,l,r)=>Math.max(l,Math.min(r,x))
const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
const glyph={moon:'M21 14A9.6 9.6 0 0 1 10 3 9.3 9.3 0 1 0 21 14ZM18 3v6m-3-3h6',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',pause:'M8 5v14m8-14v14',play:'M6 4l14 8L6 20z',book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',trophy:'M6 4h12v4q0 7-6 8-6-1-6-8ZM6 6H2q0 6 5 6m11-6h4q0 6-5 6m-5 4v4m-4 0h8',map:'M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2ZM9 3v16m6-14v16',back:'M20 12H4m6-7-7 7 7 7',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2'}
const ids=['empire','king','duke','knight','ice'],paths=['imperatory','koroli','gertsogi','rytsari','rytsari-plus']
const towers=[[226,289,232,388],[470,538,291,632],[831,282,372,402],[1211,522,282,614],[1464,225,236,319]]
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
let examining=-1,night=false,still=reduce.matches,free=false,active=-1,route='',cam=[836,470,1],saved=null,W,H,ratio,lo,hi,normal,run=0,flying=false
const mobile=()=>innerWidth<=760
places.innerHTML=groups.map((g,i)=>`<a class="pin" href="${paths[i]}.html" style="--i:${i}">${crest(g)}<span class="name">${g[0]}</span></a>`).join('')
const points=[[493,276,'library','book','Библиотека'],[805,616,'quest','trophy','Квест у моста'],[110,556,'about','book','О школе'],[1566,508,'schedule','clock','Расписание']]
places.innerHTML+=points.map(([x,y,key,icon,title])=>`<a class="mark" aria-label="${title}" title="${title}" href="${key}.html">${svg(glyph[icon])}</a>`).join('')
const pins=all('.pin'),marks=all('.mark')
$('#trail').innerHTML=groups.map((g,i)=>`<button aria-label="К замку группы ${g[0]}" data-castle="${i}"></button>`).join('')
const dots=all('#trail button')
const mini=$('#mini'),box=$('#mini div'),canvas=$('#air'),ctx=canvas.getContext('2d')
function bounds([x,y,k]){
 k=clamp(k,lo,hi)
 return [clamp(x,W/(2*k),1672-W/(2*k)),clamp(y,H/(2*k),941-H/(2*k)),k]
}
const base=()=>bounds([836,clamp(361+75*(H/normal-625)/245,359,436),normal])
function place(i){
 const [x,y,w]=towers[i],narrow=mobile(),left=i>=3,avail=narrow?W:W-Math.min(W*.4,510)
 let k=narrow?Math.min(W/(w*.87),H*.47/(i===2?330:234)):Math.min(avail*.76/w,H*.80/(i===2?380:265))
 k=clamp(k,lo,hi)
 let px=narrow?W*.5:left?W-avail*.49:avail*.49
 return bounds([x+(W/2-px)/k,y+(narrow?H*.27:0)/k,k])
}

const plus=$('#plus'),minus=$('#minus')
let focusDot=-1,follow=null,dragFrame=0
function paint(c){
 cam=bounds(c)
 const [x,y,k]=cam,ox=W/2-x*k,oy=H/2-y*k
 world.style.transform='translate3d('+ox+'px,'+oy+'px,0) scale('+k/3+')'
 canvas.style.transform='translate3d('+ox+'px,'+oy+'px,0) scale('+k+')'
 // Keep the labels locked to the terrain while their opacity changes.
 let near=0
 for(let i=0;i<5;i++){
  const [u,,,v]=towers[i]
  pins[i].style.transform='translate3d('+(ox+u*k)+'px,'+(oy+v*k)+'px,0)'
  if(Math.abs(u-x)<Math.abs(towers[near][0]-x))near=i
 }
 if(focusDot!==near){
  if(focusDot>=0)dots[focusDot].classList.remove('current')
  focusDot=near;dots[near].classList.add('current')
 }
 if(free){
  marks.forEach((el,i)=>el.style.transform='translate3d('+(ox+points[i][0]*k)+'px,'+(oy+points[i][1]*k)+'px,0)')
  box.style.transform='translate('+((x-W/2/k)*100/1672)+'%,'+((y-H/2/k)*100/941)+'%) scale('+(W/k/1672)+','+(H/k/941)+')'
 }
 if(minus.disabled!==(k<=lo+.001))minus.disabled=k<=lo+.001
 if(plus.disabled!==(k>=hi-.001))plus.disabled=k>=hi-.001
}
function stop(){
 run++;flying=false;follow=null
 if(dragFrame){cancelAnimationFrame(dragFrame);dragFrame=0}
}
// Interpolate visible rectangles instead of clamping the camera against
// each boundary partway through a flight. Reciprocal scale is world width.
function blend(a,b,t){
 const k=a[2]+(b[2]-a[2])*t,p=t*b[2]/k
 return [a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p,k]
}
let flightDuration=0
function glide(to,ms=900,arc=0){
 stop()
 const end=bounds(to)
 if(still||ms===0){flightDuration=0;paint(end);return}
 const id=run,old=cam
 // Interpolate the composited map transform directly: its translation and scale
 // never overshoot or reverse on long flights. Keep the viewport inside the map
 // throughout by interpolating between two valid transformed rectangles.
 const x0=W/2-old[0]*old[2],y0=H/2-old[1]*old[2]
 const x1=W/2-end[0]*end[2],y1=H/2-end[1]*end[2]
 const distance=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),
                         Math.abs(end[2]-old[2])*Math.max(W,H)/Math.max(old[2],end[2]))
 const duration=Math.max(ms,Math.min(2400,distance/1.65))
 flightDuration=duration
 let start
 flying=true
 function tick(now){
  if(id!==run)return
  if(start===undefined)start=now
  const f=clamp((now-start)/duration,0,1),p=f*f*(3-2*f)
  if(f===1){paint(end);flying=false;return}
  paint(blend(old,end,p))
  requestAnimationFrame(tick)
 }
 requestAnimationFrame(tick)
}
// Keep one moving destination for an entire wheel or keyboard gesture.
function followTo(goal,tau){
 if(still){glide(goal,0);return}
 if(follow){follow.goal=bounds(goal);follow.tau=tau;return}
 stop()
 const id=run
 follow={goal:bounds(goal),tau}
 let last=performance.now()-8
 function step(now){
  if(id!==run)return
  const {goal:b,tau}=follow
  const amount=1-Math.exp(-clamp(now-last,1,42)/tau)
  last=now
  const error=Math.hypot((cam[0]-b[0])*b[2],(cam[1]-b[1])*b[2],W*(cam[2]/b[2]-1))
  if(error<.08){paint(b);follow=null;return}
  paint(blend(cam,b,amount))
  requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
function size(){
 if(W===scene.clientWidth&&H===scene.clientHeight)return
 W=scene.clientWidth;H=scene.clientHeight
 lo=Math.max(W/1672,H/941)
 hi=Math.max(3.05,lo*1.95)
 normal=Math.max(lo,Math.min(W/1515,H/785),H/866)
 ratio=1.25;canvas.width=Math.round(1672*ratio);canvas.height=Math.round(941*ratio)
 stop();paint(active>=0?place(active):free?cam:base())
}
function mode(next){
 if(free===next&&$('#explore').dataset.inspect===String(examining))return
 $('#explore').dataset.inspect=examining;free=next;scene.classList.toggle('free',free)
 $('#explore').innerHTML=svg(free?glyph.back:glyph.map)+'<span>'+(examining>=0?'К группе':free?'К обзору':'Исследовать')+'</span>'
 $('#explore').title=examining>=0?'К группе':free?'К обзору':'Исследовать карту'
 $('#explore').ariaLabel=$('#explore').title
}
function home(){
 if(examining>=0)history.replaceState({},'',local?'#index':'index.html')
 examining=-1;scene.classList.remove('inspect');mode(false);glide(base(),820)
}
function explore(){if(examining>=0){go(paths[examining]);return}if(free)home();else{mode(true);glide([cam[0],cam[1],cam[2]*1.42],770)}}
function zoomTo(k,u=W/2,v=H/2,tau=72){
 const [x,y,old]=follow?.goal||cam
 k=clamp(k,lo,hi)
 if(k===old)return
 mode(true);followTo([x+(u-W/2)*(1/old-1/k),y+(v-H/2)*(1/old-1/k),k],tau)
}
function zoomBy(mult){zoomTo((follow?.goal||cam)[2]*mult)}
$('#explore').onclick=explore;$('#home').onclick=home
plus.onclick=()=>zoomBy(1.32);minus.onclick=()=>zoomBy(1/1.32)
dots.forEach((el,i)=>el.onclick=()=>{mode(true);glide([towers[i][0],towers[i][1]+50,Math.max(normal,W/(towers[i][2]*1.65))],740,.12)})
pins.forEach((el,i)=>el.onfocus=()=>{if(el.matches(':focus-visible')&&route==='index'){let r=el.getBoundingClientRect();if(r.left<0||r.right>W||r.top<80||r.bottom>innerHeight)glide([towers[i][0],towers[i][1],cam[2]],430)}})
mini.onpointerdown=e=>{let r=mini.getBoundingClientRect();glide([(e.clientX-r.left)/r.width*1672,(e.clientY-r.top)/r.height*941,cam[2]],630)}
let pinching=false,pointers=new Map(),gesture,moved=false,velocity=[0,0],until=0
function geometry(){
 const [[x,y],[a,b]=[x,y]]=[...pointers.values()]
 return [(x+a)/2,(y+b)/2,Math.max(1,Math.hypot(a-x,b-y))]
}
function anchor(){gesture=[...geometry(),...cam,performance.now()];velocity=[0,0]}
const coords=e=>[e.clientX,e.clientY-scene.getBoundingClientRect().top]
scene.onpointerdown=e=>{
 if(route!=='index'||e.button!==0||e.target.closest('button,#mini,.finder,.mark')||pointers.size>1)return
 stop()
 if(!pointers.size){moved=false;until=0;pinching=false}else pinching=true
 pointers.set(e.pointerId,coords(e));anchor();if(e.pointerType==='mouse')scene.setPointerCapture(e.pointerId);if(e.target.closest('.pin')&&e.pointerType==='mouse')e.target.closest('.pin').setPointerCapture(e.pointerId)
}
function drag(){
 dragFrame=0
 if(!pointers.size||route!=='index')return
 const [u,v,d]=geometry(),[a,b,dist,x,y,k,t]=gesture
 if(!moved&&Math.hypot(u-a,v-b)<4&&pointers.size===1)return
 if(!moved){moved=true;mode(true);scene.classList.add('grab')}
 const z=clamp(k*d/dist,lo,hi),now=performance.now(),dt=Math.max(6,now-t),mix=1-Math.exp(-dt/38)
 const old=cam
 paint([x+(a-W/2)/k-(u-W/2)/z,y+(b-H/2)/k-(v-H/2)/z,z])
 velocity=[0,1].map(i=>(1-mix)*velocity[i]+mix*(cam[i]-old[i])/dt)
 gesture=[u,v,d,...cam,now]
}
scene.ondragstart=e=>e.preventDefault()
scene.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 pointers.set(e.pointerId,coords(e))
 if(moved&&!scene.hasPointerCapture(e.pointerId))scene.setPointerCapture(e.pointerId)
 if(!dragFrame)dragFrame=requestAnimationFrame(drag)
}
function release(e){
 if(!pointers.has(e.pointerId))return
 if(dragFrame){cancelAnimationFrame(dragFrame);drag()}
 pointers.delete(e.pointerId)
 if(pointers.size){anchor();return}
 scene.classList.remove('grab')
 if(!moved)return
 until=performance.now()+240
 // Never carry zoom velocity into a pan when the fingers leave the screen.
 if(still||pinching||performance.now()-gesture[6]>48||e.type!=='pointerup')return
 const id=run,initial=cam,t0=performance.now(),v=velocity
 const speed=Math.hypot(...v)*cam[2]
 if(speed<.08)return
 const factor=Math.min(1,1.7/speed)
 function coast(now){
  if(id!==run)return
  let f=Math.max(0,now-t0)/112,s=112*factor*(1-Math.exp(-f))
  paint([initial[0]+s*v[0],initial[1]+s*v[1],initial[2]])
  if(f<5)requestAnimationFrame(coast)
 }
 requestAnimationFrame(coast)
}
window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release)
scene.addEventListener('click',e=>{
 if(performance.now()<until&&e.detail){e.preventDefault();e.stopImmediatePropagation();return}
 if(route!=='index'||examining>=0||e.target.closest('a,button,#mini'))return
 let [u,v]=coords(e),[x,y,k]=cam
 const i=towers.findIndex(([a,b,w])=>Math.hypot((x+(u-W/2)/k-a)/(w*.48),(y+(v-H/2)/k-b)/(w*.4))<1)
 if(i>=0)go(paths[i])
},true)
// A trackpad swipe can contain large integer deltas halfway through.
// Classify once, even through the inertial tail, until a fresh gesture starts.
let wheelMode='',wheelAt=-Infinity
scene.addEventListener('wheel',e=>{
 if(route!=='index')return
 e.preventDefault()
 if(pointers.size)return
 const now=performance.now(),pinch=e.ctrlKey||e.metaKey
 if(now-wheelAt>190||pinch!==(wheelMode==='pinch')){
  const notch=e.deltaMode!==0
  wheelMode=pinch?'pinch':notch?'step':'pan'
 }
 wheelAt=now
 const [u,v]=coords(e),[x,y,z]=follow?.goal||cam
 if(wheelMode==='pan'){
  mode(true);followTo([x+e.deltaX/z,y+e.deltaY/z,z],39)
 }else{
  const logDelta=pinch?clamp(e.deltaY*.009,-.15,.15):Math.sign(e.deltaY)*.18
  zoomTo(z*Math.exp(-logDelta),u,v,pinch?31:73)
 }
},{passive:false})
let previousScale=1
scene.addEventListener('gesturestart',e=>{if(route==='index'){e.preventDefault();previousScale=1}})
scene.addEventListener('gesturechange',e=>{
 if(route!=='index'||pointers.size)return
 e.preventDefault()
 if(e.scale>0){zoomTo((follow?.goal||cam)[2]*e.scale/previousScale,...coords(e),31);previousScale=e.scale}
})
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if($('.menu').ariaExpanded==='true')toggleMenu(false);else if(route!=='index')go('index');else home();return}
 if(route!=='index'||e.ctrlKey||e.metaKey||e.altKey)return
 let dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]
 if(dir){e.preventDefault();let [x,y,z]=follow?.goal||cam;mode(true);z=Math.max(z,lo*1.18);let step=e.repeat?.05:.17;followTo([x+dir[0]*W*step/z,y+dir[1]*H*step/z,z],68)}
 if(e.key==='+'||e.key==='=')zoomBy(1.32)
 if(e.key==='-')zoomBy(1/1.32)
})
window.addEventListener('resize',size)


const pi=Math.PI,sin=Math.sin,cos=Math.cos
const drawings=new Map()
function path(d,fill,stroke,width=1){
 if(!drawings.has(d))drawings.set(d,new Path2D(d))
 const shape=drawings.get(d)
 if(fill){ctx.fillStyle=fill;ctx.fill(shape)}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(shape)}
}
function circle(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,2*pi);ctx.fill()}
function halo(x,y,r,rgb,a){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(1,'rgba('+rgb+',0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function mill(t){
 ctx.save();ctx.translate(104.2,364);ctx.scale(.96,1);ctx.rotate(t*.47+.72)
 for(let i=0;i<4;i++){
 ctx.rotate(pi/2)
 path('M-1 0V-41H1V0Z','#683923','#341c13',.65)
 path('M1-40H9L7-10H1Z','#fff0cc','#764027',1.3)
 path('M1-34H8M1-28H8M1-22H8M1-16H7M4-40V-10',null,'#be8e54',.65)
 }
 circle(0,0,4.1,'#563620');circle(-.4,-.5,2.7,'#e2ac6b');circle(0,0,1.6,'#58371f')
 ctx.restore()
}
function ship(x,y,r,t){
 ctx.save();ctx.translate(x,y+1.4*sin(t*2));ctx.scale(r,r);ctx.rotate(.024*sin(t*1.3))
 path('M-27 0Q-49 1-65 6L-13 3 20 4 39 0Z','#e6fbff88')
 path('M-33-9Q-13-5 34-11L24 0Q-2 4-27 0Z','#6a321e','#442328')
 path('M-32-7Q-5-3 32-9M-27-1Q-8 2 24-2',null,'#f9ce82',1.7)
 path('M1-7V-66M-26-14L2-60 27-12M-10-7V-54',null,'#603d22',1.4)
 path('M3-59Q12-28 30-17L4-13Z','#fff6d9','#b47834',.9)
 path('M0-55Q-7-30-25-15L0-12Z','#fff5d2','#b47735',.8)
 path('M0-55Q-7-19-25-15L0-12Z','#edc58c')
 path('M2-65Q9-70 19-63L2-60Z','#c74022')
 ctx.restore()
}
const lit=[[157,281],[220,268],[233,318],[255,353],[451,554],[421,519],[469,523],[512,514],[494,471],[816,356],[816,288],[768,267],[873,266],[841,211],[700,293],[918,278],[1205,581],[1172,493],[1245,538],[1453,281],[1454,217],[1516,249],[875,539],[834,533],[749,699],[1550,503],[1596,510],[104,559],[482,275]]
let last=0,waterClock=0,darkness=0
function renderAir(now){
 if(!W||document.body.classList.contains('reading'))return
 if(!still)waterClock+=clamp((now-last)/1000,0,.10)
 last=now
 let t=waterClock
 ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height)
 ctx.setTransform(ratio,0,0,ratio,0,0)
 darkness=still?Number(night):darkness+(Number(night)-darkness)*.11
 ctx.globalAlpha=1-darkness*.5
 mill(t)
 ship(215+94*sin(t*.063),790+11*sin(t*.063),1,t)
 ship(62+36*sin(t*.109),694,.57,t+1)
 for(let i=0;i<63;i++){
 const a=(1+sin(t*2.3+i*96))**5*.018
 ctx.fillStyle='rgba(235,252,255,'+a+')'
 let px=10+i*293%570
 ctx.fillRect(px+9*sin(t*.67+i),668+px*.32+i*19%79,2+i%7,.85)
 }
 // Each waterfall accelerates down its own cliff.
 for(let [u,v,dx,dy] of [[611,407,-17,43],[670,412,-19,55],[786,412,-19,85],[771,413,-23,77],[997,335,-2,52]]){
 for(let i=0;i<22;i++){
 let f=(t*1.08+i*.618)%1
 ctx.fillStyle='rgba(245,254,255,'+.46*sin(f*pi)+')'
 ctx.fillRect(u+dx*f+sin(i*42)*5,v+dy*f*f,1+cos(i)*.6,1+7*f)
 }
 halo(u+dx,v+dy,15+3*sin(t*3+u),'237,252,255',.43)
 }
 // Flock, snowfall, pollen and petals.
 for(let i=0;i<10;i++){
 let u=(t*33+i*19+380)%1810-60,v=119+sin(t*.5+i*.15)*20+Math.abs(5-i)*7+sin(i*47)*6
 let lift=sin(t*5+i*2.3)*4
 ctx.beginPath();ctx.moveTo(u-7,v-lift);ctx.quadraticCurveTo(u-3,v-4,u,v);ctx.quadraticCurveTo(u+2,v-4,u+7,v-lift);ctx.strokeStyle='#342534';ctx.lineWidth=1.25;ctx.stroke()
 }
 for(let i=0;i<97;i++){
 let f=(t*.095+i*.618)%1
 circle(1295+i*97%345+15*sin(t*.83+i),36+f*330,.6+i%3*.4,'rgba(255,255,255,'+.9*sin(pi*f)+')')
 }
 for(let i=0;i<35;i++){
 let f=(t*.145+i*.719)%1
 circle(1052+i*79%370+sin(f*8+i)*17,544+f*135,1.6,'rgba(255,187,59,'+.85*sin(f*pi)+')')
 }
 ctx.globalAlpha=darkness
 if(darkness>.01)for(let [a,b] of lit){
 halo(a,b,13,'255,162,53',.76);halo(a,b,5,'255,215,84',.94)
 ctx.fillStyle='#fff2ae';ctx.fillRect(a-1.1,b-2,2.2,4.8)
 }
 ctx.globalAlpha=1
 for(let i=0;i<61;i++){
 let a=(i*163)%1665+6*sin(t+i),b=320+(i*51)%421+13*cos(i+t*.64),v=Math.max(0,sin(i+t*1.3))
 halo(a,b,6,'255,208,64',v*(.34+darkness*.5));circle(a,b,1.24,'rgba(255,242,139,'+v+')')
 }
}
function breathe(t){
 if(!still&&!document.hidden&&t-last>=(flying||follow||pointers.size?32:22)&&!document.body.classList.contains('reading'))renderAir(t)
 requestAnimationFrame(breathe)
}
function weather(){
 scene.classList.toggle('dusk',night)
 $('#night').innerHTML=svg(night?glyph.sun:glyph.moon);$('#night').ariaPressed=night
 $('#still').innerHTML=svg(still?glyph.play:glyph.pause);$('#still').ariaPressed=still
 $('#still').ariaLabel=$('#still').title=still?'Включить движение':'Остановить движение'
 renderAir(performance.now())
}
$('#night').onclick=()=>{night=!night;weather()}
$('#still').onclick=()=>{still=!still;weather()}
reduce.onchange=e=>{still=e.matches;weather()}


const navItems={index:'Карта',groups:'Группы',schedule:'Расписание',teachers:'Преподаватели',library:'Библиотека',quest:'Квест',about:'О школе'}
const pages={...navItems,enroll:'Пробное занятие',finder:'Подбор группы',...Object.fromEntries(paths.map((k,i)=>[k,groups[i][0]]))}
const link=(to,label,css='')=>`<a href="${to}.html" class="${css}">${label}</a>`
const ext=(url,label,css='')=>`<a href="${url}" class="${css}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
const picture=(i,cls='')=>`<img src="assets/${ids[i]}.webp" class="${cls}" alt="Замок группы ${groups[i][0]}">`
const price=i=>groups[i][6]?groups[i][6]+' ₽<small> / месяц</small>':'По запросу'
const stamp='По данным набора в сентябре 2026 года. Уточните у школы стоимость, расписание и наличие мест.'
const milestones=['Первые олимпиады','Базовая подготовка','Региональный этап','Финансы и сложные задачи','Финал ВсОШ']
const teachers=[
 [823,'Варвара Корда','Дважды призёр финала ВсОШ по экономике и победитель «Высшей пробы». Работала в жюри МОШ и регионального этапа ВсОШ.','Совместный бакалавриат ВШЭ и РЭШ'],
 [824,'Владимир Ханов','Трижды призёр финала ВсОШ по экономике. Участвует в работе жюри перечневых олимпиад, преподаёт в школе № 179.','Совместный бакалавриат ВШЭ и РЭШ'],
 [827,'Павел Маляренко','Дважды призёр финала ВсОШ по экономике. Призёр регионального этапа по математике и финалист Open Track IEO.','Экономика и анализ данных, НИУ ВШЭ']
]
const person=i=>teachers[[0,2,1,2][i]]
const face=i=>`<img class="face" src="assets/${i}-face.jpg" alt="">`
$('#nav').innerHTML=Object.entries(navItems).map(([k,t])=>link(k,t)).join('')
function toggleMenu(open){
 $('.menu').ariaExpanded=open;$('#nav').classList.toggle('open',open)
 $('.menu').innerHTML=svg(open?'M4 4l16 16M20 4 4 20':'M2 6H22M2 12H22M2 18H22')
}
$('.menu').onclick=()=>toggleMenu($('.menu').ariaExpanded!=='true')
document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))toggleMenu(false)})
function page(kicker,title,sub,html,cls=''){
 return `<div class="paper ${cls}"><div class="pageTop">${link('index',svg(glyph.back)+'К карте')}<span>Умбрия</span></div><div class="kicker">${kicker}</div><h1>${title}</h1><p class="dek">${sub}</p>${html}<footer>${link('index',svg(glyph.map)+'Карта королевства')}${ext('https://t.me/umbria_econ','Канал школы')}${link('enroll','Записаться →')}</footer></div>`
}
function course(i){
 let g=groups[i],a=(i+4)%5,b=(i+1)%5
 return `<div class="mapback"><a href="index.html">${svg(glyph.back)} К карте</a>${link('index?look='+paths[i],svg('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6M6 10h8m-4-4v8')+'Осмотреть')}</div>
 <article class="scroll ${i>=3?'left':''}" style="--tone:${g[4]}"><div class="badge">${crest(g)}<div><span>${milestones[i]}</span><strong>${g[5]}</strong></div></div>
 <h1>${g[0]}</h1><p>${g[7]}</p>
 <div class="details">${person(i)?link('teachers',face(person(i)[0])+g[8]):'Преподаватель по запросу'}
 ${link('schedule',svg(glyph.clock)+(g[9]||'Уточнить расписание'))}</div>
 <div class="cost">${price(i)}</div><div class="note">Условия набора в сентябре 2026 года</div>
 ${link('enroll?group='+paths[i],'Записаться на пробное →','deep')}
 <div class="pager">${link(paths[a],'← '+groups[a][0])}${link('groups','Все группы')}${link(paths[b],groups[b][0]+' →')}</div></article>`
}
function catalog(){
 return page('Обучение','Группы и стоимость','Начните с основ или выберите подготовку к финалам. В каждой группе до семи учеников.',`
 <div class="gallery">${groups.map((g,i)=>link(paths[i],picture(i)+`<div>${crest(g)}<span>${g[5]}</span><h2>${g[0]}</h2><p>${milestones[i]}</p><b>${price(i)}</b></div>`,'card')).join('')}
 ${link('finder','<h2>С чего начать?</h2><p>Ответьте на два вопроса о классе и опыте.</p><b>Подобрать группу →</b>','card suggest')}</div>
 <p class="note">${stamp}</p>`)
}
const days=[['Вторник','20:00–21:30',1],['Среда','19:30–21:00',2],['Среда','20:00–21:30',3],['Четверг','20:00–21:30',3],['Воскресенье','10:00–11:00',0],['Воскресенье','10:00–11:30',2],['Воскресенье','20:00–21:30',1]]
function timetable(){
 return page('Учебная неделя','Расписание занятий',stamp,`<div class="tabs" id="days"><button class="on" data-day="all">Все дни</button><button data-day="week">Будни</button><button data-day="end">Выходные</button></div>
 <div class="table">${days.map(([d,t,i])=>link(paths[i],`<strong>${d}</strong><span>${t}</span><b>${crest(groups[i])} ${groups[i][0]}</b><span>${groups[i][8]}</span><em>→</em>`,'time '+(d==='Воскресенье'?'end':'week'))).join('')}</div>
 <p class="notice">Расписание «Рыцарей+» и часовой пояс занятий можно уточнить у ${ext('https://t.me/umbria_olym','администратора школы')}.</p>`)
}
function team(){
 return page('Команда','Преподаватели','Все трое прошли путь от школьных олимпиад до финала ВсОШ по экономике.',`
 <div class="people">${teachers.map(([id,n,info,edu])=>`<article>${face(id)}<h2>${n}</h2><span>${edu}</span><p>${info}</p><div>${groups.map((g,i)=>g[8]===n?link(paths[i],g[0]+' →'):'').join('')}</div></article>`).join('')}</div>
 <p class="note">Группы указаны по расписанию сентября 2026 года.</p>`)
}
function school(){
 const qs=[
 ['Можно начать с нуля?','Да. В 5–6 классах мы начинаем с игр и бытовых примеров, а в 7–9 классах выстраиваем базу в группе «Короли». Если вы старше, напишите нам, чтобы обсудить подходящий темп.'],
 ['Как выбрать уровень?','Можно прийти на пробное занятие или попросить вступительный тест. Преподаватель посмотрит на ход решения и порекомендует группу.'],
 ['Как проходит занятие?','Сначала знакомимся с экономической моделью и обсуждаем примеры. Затем разбираем задачи, сравниваем разные способы решения и учимся объяснять каждый шаг.'],
 ['Как проверяют домашнюю работу?','Преподаватель отмечает ошибки в логике и оформлении. Тесты и коллоквиумы помогают увидеть, какие темы стоит повторить. Между встречами можно задать вопрос в чате.'],
 ['Где посмотреть отзывы?',ext('https://t.me/umbria_econ/630?single','Читайте отзывы учеников в канале Умбрии')]
 ]
 return page('О школе','Как учатся в Умбрии','Онлайн-школа для тех, кто хочет понимать экономику и решать нестандартные задачи на ВсОШ и перечневых олимпиадах.',`
 <div class="duo"><div class="poster">${picture(1)}<div><h2>До семи учеников</h2><p>На семинаре у каждого есть время предложить своё решение и обсудить его с преподавателем.</p>${link('teachers','Познакомиться с командой →')}</div></div>
 <div class="faq">${qs.map(([q,a],i)=>`<details ${!i?'open':''}><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></div>`)
}
function library(){
 const materials=[
 ['Лекция','Всё о Центральном банке','Кто выпускает деньги и как устроена банковская система?','https://youtu.be/DOseCKMVsw8'],
 ['Лекция','Основы теории игр','Как выбирать стратегию, когда результат зависит от другого участника?','https://youtu.be/YRK_A98ellY'],
 ['Лекция','Ключевая ставка','Почему решение центрального банка меняет стоимость кредита?','https://youtu.be/2VXEdsR7TYE'],
 ['Практика','Задачи ВсОШ 2026','Задания по экономике из подборки «Экономики для школьников».','https://iloveeconomics.ru/olimp/vseros/2026']]
 return page('Для самостоятельной подготовки','Библиотека','Собрали лекции из лектория Умбрии и олимпиадные задачи для практики.',`<div class="shelf">${materials.map(([k,h,t,url],i)=>ext(url,svg(i===3?glyph.book:glyph.play)+`<div><small>${k}</small><h2>${h}</h2><p>${t}</p></div>`)).join('')}</div><center>${link('quest','Попробовать квест →','deep')}</center>`)
}
function options(list,selected){return list.map(([v,k])=>`<option value="${v}" ${String(selected)===String(v)?'selected':''}>${k}</option>`).join('')}
let grade=7,exp=0
function finder(){
 return page('Подбор уровня','Какая группа подойдёт?','Укажите класс и опыт участия в олимпиадах. Рекомендацию можно проверить на пробном занятии.',`
 <form class="form" id="find"><label>Класс<select name="grade">${options([5,6,7,8,9,10,11].map(n=>[n,n+' класс']),grade)}</select></label>
 <label>Опыт в экономике<select name="exp">${options(['Начинаю с нуля','Решаю олимпиадные задачи','Успешно выступаю на регионе','Участвовал в финале ВсОШ'].map((k,i)=>[i,k]),exp)}</select></label>
 <button class="deep">Получить рекомендацию →</button><div id="advice" aria-live="polite"></div></form>`)
}
function match(form){
 grade=+form.elements.grade.value;exp=+form.elements.exp.value
 const test=grade>=10&&exp===0||grade===11&&exp===1
 let i=exp>1?exp+1:grade<7?0:grade>=8&&exp?2:1
 $('#advice').innerHTML=test?`<h2>Вступительный тест</h2><p>В старших классах многое зависит от математической подготовки. Попросите тест, чтобы преподаватель подобрал темп.</p>${link('enroll?group=test','Запросить тест →','cta')}`:`<h2>${groups[i][0]}</h2><p>${groups[i][7]}</p>${link(paths[i],'Перейти к замку →','cta')}`
 $('#advice').scrollIntoView({block:'nearest',behavior:still?'instant':'smooth'})
}
function enroll(param){
 return page('Запись','Пробное занятие','Познакомьтесь с преподавателем и попробуйте решить задачи выбранной группы. Дату и стоимость уточнит администратор.',`
 <div class="form"><label>Что вас интересует?<select id="choice">${options([['','Помощь с выбором группы'],...groups.map((g,i)=>[paths[i],g[0]]),['test','Вступительный тест']],param)}</select></label>
 <p>Перед отправкой в Telegram добавьте имя, фамилию и класс ученика. Школа ответит в чате.</p><a id="telegram" target="_blank" rel="noopener noreferrer" class="deep">Написать @umbria_olym ↗</a>
 ${link('finder','Подобрать группу самостоятельно →','textlink')}</div>`)
}
function telegram(){
 let q=$('#choice').value,i=paths.indexOf(q),msg='Здравствуйте! Хочу '+(i>=0?'записаться на пробное занятие в группу «'+groups[i][0]+'»':q==='test'?'пройти вступительный тест':'подобрать группу по экономике')+'. Подскажите, пожалуйста, стоимость и расписание.'
 $('#telegram').href='https://t.me/umbria_olym?text='+encodeURIComponent(msg)
}

const riddles=[
 ['Выбор кузнеца','За день кузнец делает 4 меча или 12 подков. Время на каждое изделие постоянно. Сколькими подковами он жертвует ради одного меча?',['4','8','3'],2,'Пока кузнец делает один меч, он мог бы сделать 12 ÷ 4 = 3 подковы. Это альтернативные издержки меча.'],
 ['Лавка у моря','Свеча за одну монету даёт 3 единицы полезности, набор чернил даёт 6. При какой цене чернил полезность на одну монету одинакова?',['2 монеты','3 монеты','6 монет'],0,'Свеча даёт 3 единицы за монету. Делим 6 на 3 и получаем цену набора в 2 монеты.'],
 ['Королевский рынок','Собрали рекордный урожай пшеницы. Предложение выросло при каждой цене, а убывающий спрос остался прежним. Что случится с равновесной ценой?',['Вырастет','Снизится','Не изменится'],1,'При прежней цене образуется избыток. Цена снижается, и покупатели готовы купить больше пшеницы.'],
 ['Выгода от обмена','За час северный мастер шьёт 2 плаща или 6 шапок, южный — 1 плащ или 2 шапки. У кого сравнительное преимущество в производстве плащей?',['У северного','У южного','Одинаковое'],1,'На севере цена плаща равна трём шапкам, на юге — двум. Ради плаща южный мастер отказывается от меньшего количества шапок.'],
 ['Пошлина на мосту','Спрос на проезд Q = 100 − 2P, предложение Q = 2P. Ввели сбор 10 монет с перевозчика за каждый проезд. Сколько теперь платит пассажир за проезд?',['25 монет','35 монет','30 монет'],2,'Перевозчик оставляет себе P − 10. Решаем 100 − 2P = 2(P − 10). Получаем 4P = 120, откуда P = 30.']
]
let score=0,tries=0
function quest(){
 if(score===5)return page('Пять замков','Квест пройден!',`Вы решили все пять задач. Правильных ответов с первой попытки — ${5-tries} из 5.`,`<div class="medals">${groups.map(crest).join('')}</div><center>${link('finder','Подобрать группу','deep')} <button class="textlink" data-reset>Пройти ещё раз</button></center>`)
 const [title,body,choices]=riddles[score]
 return page('Квест • Задача '+(score+1)+' из 5',title,'',`<div class="challenge">${picture(score)}<div><div class="medals">${groups.map((g,i)=>'<span style="opacity:'+(i<=score?1:.22)+'">'+crest(g)+'</span>').join('')}</div>
 <p>${body}</p><div id="answers">${choices.map((text,i)=>`<button data-answer="${i}">${text}</button>`).join('')}</div>
 <div id="feedback" aria-live="polite"></div></div></div>`)
}
function respond(el){
 let [,,,right,message]=riddles[score],out=$('#feedback')
 if(+el.dataset.answer!==right){
 if(!$('.incorrect'))tries++
 el.classList.add('incorrect');el.disabled=true;out.textContent='Пока не сходится. Попробуйте другой ответ.'
 }else{
 el.classList.add('correct');all('#answers button').forEach(b=>b.disabled=true)
 out.innerHTML='<p><b>Верно!</b> '+message+'</p><button class="deep" data-next>'+(score===4?'Результат':'Дальше')+' →</button>'
 }
 out.scrollIntoView({block:'nearest',behavior:still?'instant':'smooth'})
}
const local=location.protocol==='file:'
function fixLinks(parent=document){
 if(local)parent.querySelectorAll('a[href$=".html"],a[href*=".html?"]').forEach(a=>{const href=a.getAttribute('href');if(!href.includes('/'))a.setAttribute('href','#'+href.replace('.html',''))})
}
function getPage(){
 let [key,str]=local?(location.hash.slice(1)||location.pathname.split('/').pop().replace('.html','')+location.search).split('?'):[location.pathname.split('/').pop().replace('.html',''),location.search]
 return [Object.hasOwn(pages,key)?key:'index',new URLSearchParams(str).get('group')]
}
function go(key){
 let href=local?'#'+key:key.split('?')[0]+'.html'+(key.includes('?')?'?'+key.split('?')[1]:'')
 if(new URL(href,location.href).href!==location.href)history.pushState({},'',href)
 visit()
}
let fade
function visit(first=false){
 const [key,param]=getPage(),prior=route,last=active
 const oldScroll=view.scrollTop
 const ghost=prior&&prior!=='index'&&!still&&view.firstChild?view.cloneNode(false):null
 if(ghost){
 ghost.removeAttribute('id');ghost.removeAttribute('tabindex');ghost.inert=true;ghost.className='leaving '+(last>=0?'fromCourse':'')
 while(view.firstChild)ghost.append(view.firstChild)
 view.before(ghost);ghost.scrollTop=oldScroll
 ghost.animate([{opacity:1},{opacity:0,transform:last>=0?'translateY(12px)':'translateY(-8px)'}],{duration:260,fill:'forwards'}).finished.then(()=>ghost.remove())
 }
 route=key
 toggleMenu(false)
 active=paths.indexOf(key)
 if(prior==='index'&&key!=='index'){if(examining>=0){examining=-1;scene.classList.remove('inspect');mode(false);saved=base()}else saved=cam;stop()}
 const isMap=key==='index',inside=!isMap&&active<0
 document.title=(isMap?'Олимпиадная экономика':pages[key])+' — Умбрия'
 all('#nav a').forEach((a,i)=>{let k=Object.keys(navItems)[i];if(k===(active>=0?'groups':key))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')})
 document.body.classList.toggle('reading',inside)
 document.body.classList.toggle('visiting',active>=0)
 scene.inert=!isMap
 if(fade&&fade.effect.target===view)fade.cancel()
 if(!inside)renderAir(performance.now())
 if(isMap){
 view.replaceChildren()
 const lookup=new URLSearchParams(local?location.hash.split('?')[1]:location.search).get('look')
 const look=paths.indexOf(lookup)
 if(look>=0){
 examining=look;mode(true);scene.classList.add('inspect')
 const [x,y,w]=towers[look]
 glide([x,y+12,Math.min(hi,Math.max(W/(w*1.42),H/310))],first?0:870)
 if(!first)$('#explore').focus({preventScroll:true})
 return
 }
 if(examining>=0){examining=-1;scene.classList.remove('inspect');mode(false);saved=base()}
 if(prior==='index')home()
 else glide(saved||base(),first?0:980,last>=0?.085:0)
 if(!first)$('#explore').focus({preventScroll:true})
 return
 }
 if(active>=0){glide(place(active),first?0:last>=0?1380:1150,last>=0?.41:0);view.innerHTML=course(active)}
 else{
 stop();view.innerHTML=({groups:catalog,schedule:timetable,library,teachers:team,about:school,finder,enroll,quest})[key](param)
 if(key==='enroll')telegram()
 }
 view.scrollTop=0;view.focus({preventScroll:true});fixLinks(view)
 if(!still){
 let target=inside?view:$('.scroll')
 fade=target.animate([{opacity:0,transform:inside?'none':mobile()?'translateY(22px)':active>=3?'translateX(-24px)':'translateX(24px)'},{opacity:1,transform:'none'}],{duration:inside?260:460,delay:first||inside?0:Math.min(flightDuration*.65,Math.max(0,flightDuration-350)),fill:'backwards',easing:'cubic-bezier(.18,.78,.24,1)'})
 if(inside)all('.card,.time,.people article,.shelf a,.faq details,.form,.challenge').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(9px)'},{opacity:1,transform:'none'}],{duration:450,delay:60+48*i,fill:'backwards',easing:'cubic-bezier(.2,.75,.19,1)'}))
 }
}
document.addEventListener('click',e=>{
 if(e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
 const a=e.target.closest('a')
 if(a&&!a.target){
 e.preventDefault();let val=a.getAttribute('href').replace(/^#/,'').replace('.html','')
 go(val);return
 }
 const b=e.target.closest('button');if(!b)return
 if(b.hasAttribute('data-answer'))respond(b)
 if(b.hasAttribute('data-next')){score++;visit()}
 if(b.hasAttribute('data-reset')){score=tries=0;visit()}
 if(b.dataset.day){
 all('#days button').forEach(el=>el.classList.toggle('on',el===b))
 all('.time').forEach(el=>el.hidden=b.dataset.day!=='all'&&!el.classList.contains(b.dataset.day))
 }
})
document.addEventListener('change',e=>{if(e.target.id==='choice')telegram();if(e.target.closest('#find'))$('#advice').replaceChildren()})
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='find'){match(e.target);fixLinks(view)}})
window.addEventListener('popstate',()=>visit())
history.scrollRestoration='manual'
mode(false);size();weather();fixLinks();visit(true);requestAnimationFrame(breathe)
$('#atlas').decode().then(()=>{world.classList.add('loaded');setTimeout(()=>$('.low')?.remove(),600)}).catch(()=>{})
