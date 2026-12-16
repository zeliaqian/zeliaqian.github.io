import {journey,advance,pose} from './walk.js'
/* West Lake / 6 paper chapters. 0.036 cut edge, fibrous stock, lake #76b9b6,
pine #285a50, tile #34595a, cream #fff0cb, red #ba4933, gold #edab46,
wood #804436, terrain #e7d8ae. 42° oblique macro view, 50° side light,
hinges 0.95s stagger 0.1s. Birds, boat, tram. Check desktop and portrait. */
import {T,pi} from './paper.js'
import {build,stops,roads,hinges,controls,moving,avatars,targets} from './world.js'
import {chapters,summaries} from './data.js'
const $=s=>document.querySelector(s),canvas=$('#scene'),dialog=$('dialog'),tip=$('#tooltip')
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})}
catch(e){$('#cover').classList.add('unavailable');$('#cover').innerHTML='<a class="paper" style="padding:28px" href="projects.html">当前浏览器无法显示 3D 地图，阅读完整作品集 ↗</a>';throw e}
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,145)
scene.background=new T.Color('#e7d8ae')
const key=new T.DirectionalLight(0xffedd0,2.04)
key.castShadow=true;Object.assign(key.shadow.camera,{left:-15,right:15,bottom:-15,top:15,near:1,far:72});key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.00026;key.shadow.normalBias=.024
scene.add(key,key.target,new T.HemisphereLight(0xfff9ec,0xffdbbe,1.66))
build(scene)
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
const navigation=performance.getEntriesByType('navigation')[0]?.type
const resume=document.body.hasAttribute('data-resume')||navigation!=='reload'&&sessionStorage.getItem('portfolioVisit')==='yes'&&
 (location.hash==='#return'||navigation==='back_forward')
sessionStorage.removeItem('portfolioVisit')
const station=n=>Math.min(5,Math.max(0,Number(n)||0))|0
let current=resume?station(sessionStorage.getItem('station')):0,dest=current,
 highest=resume?Math.max(current,station(sessionStorage.getItem('unfolded'))):current,
 t=0,start=performance.now(),last=start,intro=resume||reduce?0:3,zoom=1,yaw=.045,pitch=.68,dx=0,dz=0,ride=null
document.body.classList.add(intro?'welcome':'returning')
const seen=stops.map((_,i)=>i<=highest?-2:Infinity)
seen[current]=intro?intro+1.74:-2
function card(html){
 $('#card').innerHTML=html
 dialog.showModal()
}
window.readCard=i=>{
 if(ride||dialog.open)return
 if(i<6){
 const [city,en,title,a,b,id]=chapters[i]
 card('<div class="eyebrow">POSTCARD　0'+(i+1)+'　/　'+en+'</div><h2>'+title+'</h2><p>'+a+'</p><p>'+b+'</p>'+(id?'<a class="primary" href="projects.html#'+id+'">查看完整作品集 ↗</a>':''))
 }else{
 const [title,sub,a,id]=summaries[i-6]
 card('<div class="eyebrow">PROJECT　0'+(i<9?9-i:i-5)+'</div><h2>'+title+'</h2><strong>'+sub+'</strong><p>'+a+'</p><a class="primary" href="projects.html#'+id+'">查看完整项目详情 ↗</a>')
 }
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
$('#help').onclick=()=>card('<div class="eyebrow">TRAVEL GUIDE</div><h2>纸上旅行指南</h2><p>点击小地图上的数字或路面箭头前往各站。红信箱里有每一站的故事，南京河畔的设备和杭州实习站的两个桌面图标都能点开查看项目。</p><p>拖动平移，右键或按住 Shift 拖动旋转，滚轮或双指缩放。方向键切换站点，回车打开信箱。点击定位键恢复视角。</p>')
const buttons=chapters.map(([c],i)=>{
 let b=document.createElement('button');b.textContent=i+1;b.title=c;b.setAttribute('aria-label',c)
 b.style.left=[9.5,40,76,74,45,12][i]+'%';b.style.top=[80,73,72,15,38,18][i]+'%';b.onclick=()=>travel(i);$('#minimap').append(b);return b
})
function update(){
 const [c,en]=chapters[current]
 $('#number').textContent='CHAPTER  0'+(current+1)+'   /   06'
 $('#title').textContent=c;$('#eng').textContent=en
 buttons.forEach((b,j)=>b.classList.toggle('active',j===current))
 $('#prev').disabled=current===0;$('#next').innerHTML=current===5?'回起点 <span>↺</span>':'下一站 <span>›</span>'
 controls.forEach(({a,i})=>a.visible=i===current&&!ride)
 sessionStorage.setItem('station',current)
 sessionStorage.setItem('unfolded',highest)
 history.replaceState(null,'',location.pathname+location.search)
}
function reset(){dx=dz=0;yaw=.045;pitch=.68;zoom=1}
function travel(n){
 if(n<0||n>5||t<intro)return
 reset();dest=n;tip.style.display='none'
 if(ride||current===dest)return
 const step=Math.sign(dest-current)
 const line=roads[Math.min(current,current+step)]
 ride=journey(line,step,t,reduce,parked)
 controls.forEach(({a})=>a.visible=false)
}
window.travel=travel
$('#prev').onclick=()=>travel(current-1);$('#next').onclick=()=>travel((current+1)%6);$('#open').onclick=()=>readCard(current)
function magnify(n){zoom=T.MathUtils.clamp(zoom*n,.48,2.7)}
$('#plus').onclick=()=>magnify(1.22);$('#minus').onclick=()=>magnify(1/1.22);$('#reset').onclick=reset
let aspect,span
function resize(){aspect=innerWidth/innerHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(innerWidth,innerHeight)}
resize();addEventListener('resize',resize)
const ray=new T.Raycaster(),mouse=new T.Vector2(),pointers=new Map()
let down,dist,hover
function hit(e){
 mouse.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2);ray.setFromCamera(mouse,cam)
 for(const h of ray.intersectObjects(targets,true)){
 let a=h.object;while(a&&!targets.includes(a))a=a.parent
 if(a?.visible)return a
 }
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0011))}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e);down=e;dist=0;tip.style.display='none'}
const separation=()=>{const [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointermove=e=>{
 const old=pointers.get(e.pointerId)
 if(!old){hover=e;return}
 const x=e.clientX-old.clientX,y=e.clientY-old.clientY,dual=pointers.size===2,d=dual?separation():0
 pointers.set(e.pointerId,e);dist+=Math.abs(x)+Math.abs(y)
 if(dual){if(d)magnify(separation()/d);return}
 if(e.shiftKey||e.buttons===2){yaw-=x*.006;pitch=T.MathUtils.clamp(pitch+y*.004,.34,1.25)}
 else{let f=span/innerHeight;dx=T.MathUtils.clamp(dx-f*(x*Math.cos(yaw)+y*Math.sin(yaw)/Math.sin(pitch)),-30-stops[current][0],30-stops[current][0]);dz=T.MathUtils.clamp(dz-f*(-x*Math.sin(yaw)+y*Math.cos(yaw)/Math.sin(pitch)),-32-stops[current][1],12-stops[current][1])}
}
canvas.onpointerup=e=>{pointers.delete(e.pointerId);if(!pointers.size&&dist<6&&down?.button===0)hit(e)?.userData.action?.()}
canvas.onpointercancel=e=>pointers.delete(e.pointerId)
canvas.onpointerleave=()=>{hover=null;tip.style.display='none'}
addEventListener('keydown',e=>{
 if(!canvas.isConnected||dialog.open||t<intro)return
 if(e.key==='ArrowRight')travel(current+1)
 if(e.key==='ArrowLeft')travel(current-1)
 if(e.key==='Enter'&&document.activeElement===document.body)readCard(current)
})
const ease=u=>u*u*(3-2*u),clamp=v=>Math.min(1,Math.max(0,v))
let follow=null
let parked={angle:1.42,spin:0,phase:1.55,side:-1,mount:0,steer:0,lean:0,speed:0,pivotSteps:0}
let opened=false,returnStart=0
function restoreMap(){
 sessionStorage.removeItem('portfolioVisit')
 dialog.close()
 returnStart=(performance.now()-start)/1000
 document.body.classList.remove('starting','returning','welcome')
 void document.body.offsetWidth
 document.body.classList.add('returning')
 resize()
}
addEventListener('pageshow',e=>{if(e.persisted&&canvas.isConnected)restoreMap()})
let suspendedAt=null, frameId
addEventListener('mapleave',()=>{
 cancelAnimationFrame(frameId)
 suspendedAt=performance.now()
 dialog.close()
 hover=null
 tip.style.display='none'
})
addEventListener('mapreturn',()=>{
 if(suspendedAt===null)return
 last=performance.now()
 start+=last-suspendedAt
 suspendedAt=null
 restoreMap()
 frameId=requestAnimationFrame(frame)
})
update()
function frame(now){
 if(suspendedAt!==null)return
 const dt=Math.min(.1,Math.max(0,(now-last)/1000));t=(now-start)/1000;last=now
 if(t>=intro&&!opened){opened=true;document.body.classList.remove('starting')}
 const progress=intro?ease(clamp((t-intro)/1.95)):1
 let [x,z]=stops[current],at=new T.Vector3(x,.156,z+(current===5?3.62:2.45))
 const motion=ride?advance(ride,t):null
 if(motion){
  const {step,line}=ride
  at=motion.at
  const roadHeight=.104+.006*roads.indexOf(line)
  const edgeDistance=line.getLength()*Math.min(motion.v,1-motion.v)
  at.y=T.MathUtils.lerp(.156,roadHeight,ease(clamp((edgeDistance-.82)/.3)))
  x=at.x;z=at.z-2.45-(line===roads[4]?1.17*motion.v:0)
  if(motion.done){
   parked={...parked,angle:motion.angle,spin:motion.spin,phase:motion.phase}
   current+=step;highest=Math.max(highest,current);seen[current]=Math.min(t,seen[current]);ride=null;update();if(dest!==current)travel(dest)
  }
 }

 avatars.forEach((actor,i)=>{
  actor.g.visible=i===current&&progress>.85
  if(actor.g.visible)pose(actor,at,motion||parked)
 })
 for(const {a,index,delay} of hinges){
 let u=t-seen[index]-delay
 a.visible=u>=0||reduce&&index<=highest
 a.rotation.x=reduce||u>1||u<0?0:-1.57*Math.exp(-5.55*u)*Math.cos(8.22*u)
 }
 moving.forEach(fn=>fn(reduce?0:t))
 const h=Math.max(12.04,Math.min(30,Math.max(12.5/aspect,Math.min(19,19/aspect)))),size=h/zoom*(1+(reduce||intro&&!returnStart?0:.135*(1-ease(clamp((t-returnStart)/1.8)))))+(1-progress)*24
 span=size;cam.left=-aspect*size/2;cam.right=-cam.left;cam.top=size/2;cam.bottom=-size/2;cam.updateProjectionMatrix()
 // A small amount of camera lag lets the traveler lead the eye into turns.
 if(!follow||reduce)follow=new T.Vector3(x,0,z)
 follow.lerp(new T.Vector3(x,0,z),1-Math.exp(-5.8*dt))
 const center=new T.Vector3(follow.x+dx-(1-progress)*2,0,follow.z+dz-2.92-(1-progress)*8)
 cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(68).add(center)
 cam.lookAt(center);key.target.position.copy(center);key.position.copy(center).add(new T.Vector3(-16,22,10))
 renderer.render(scene,cam)
 if(hover){
 const a=hit(hover);tip.style.display=a?'block':'none';canvas.style.cursor=a?.userData.action?'pointer':'grab'
 if(a){tip.textContent=a.name;tip.style.left=Math.min(innerWidth-tip.offsetWidth-10,hover.clientX+14)+'px';tip.style.top=Math.max(5,hover.clientY-48)+'px'}
 hover=null
 }
 frameId=requestAnimationFrame(frame)
}
frameId=requestAnimationFrame(frame)
