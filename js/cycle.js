import {T,pi,group,box,cone,beam,oval,bind,wood,cream,gold,piece} from './paper.js'

export const radius=.318, axle=.51, crank=.144
const ink='#333e41', paint='#137872', brass='#efa941', saddle='#763d2c'
function hoop(g,r,w,col,x,y,z){
 const part=piece(g,new T.TorusGeometry(r-w/2,w/2,6,36),col,x,y,z)
 part.rotation.y=pi/2
}
function wheel(parent,z){
 const w=group(parent,0,radius,z)
 hoop(w,radius,.048,ink,0,0,0)
 hoop(w,radius-.046,.019,cream,0,0,0)
 for(let i=0;i<6;i++){
  const a=group(w);a.rotation.x=i*pi/6
  box(a,'#bfa785',0,0,0,.013,.52,.012)
 }
 box(w,brass,0,.197,.05,.035,.053,.038)
 cone(w,brass,0,0,0,.05,.05,.104,10).rotation.z=pi/2
 return bind(w)
}

export function bicycle(root){
 const frame=group(root),fork=group(root,0,0,axle)
 const rear=wheel(root,-axle),front=wheel(fork,0)
 const hub=[0,.331,0],seat=[0,.716,-.127],stem=[0,.672,.438]
 // Step-through frame, stays, seat and luggage rack.
 for(const s of [-1,1]){
  beam(frame,paint,[s*.042,radius,-axle],hub,.045)
  beam(frame,paint,[s*.042,radius,-axle],seat,.036)
  beam(fork,paint,[s*.042,radius,0],[s*.035,.672,-.072],.041)
  beam(frame,ink,[s*.055,radius,-axle],[s*.075,.688,-.66],.024)
 }
 beam(frame,paint,hub,seat,.064)
 beam(frame,paint,[0,.385,-.021],[0,.402,.214],.069)
 beam(frame,paint,[0,.402,.214],stem,.068)
 beam(frame,brass,[0,.426,-.031],[0,.437,.21],.018)
 beam(frame,ink,seat,[0,.752,-.127],.048)
 oval(frame,saddle,0,.759,-.127,.128,.17,.056,12)
 box(frame,wood,0,.696,-.547,.22,.036,.363)
 box(frame,'#d64932',0,.668,-.731,.093,.086,.043)
 for(let i=0;i<9;i++){
  const a=i*.28-1.06
  const arc=t=>[0,radius+.356*Math.cos(t),-axle+.356*Math.sin(t)]
  beam(frame,paint,arc(a),arc(a+.28),.025,.04)
 }
 // Chain and sprockets sit outside the tire.
 hoop(frame,.098,.023,ink,.068,.331,0)
 for(let s of [-1,1])beam(frame,ink,[.068,.318+s*.048,-axle],[.068,.331+s*.089,0],.014)
 beam(fork,paint,[0,.62,-.061],[0,.946,-.123],.064)
 beam(fork,brass,[0,.945,-.123],[0,1.063,-.14],.038)
 box(fork,brass,0,1.063,-.14,.588,.036,.036)
 for(const s of [-1,1])box(fork,wood,s*.263,1.063,-.14,.124,.052,.058)
 cone(fork,cream,0,.71,.081,.059,.065,.09,12).rotation.x=pi/2
 // Slatted wicker basket.
 for(let i=0;i<3;i++){
  box(fork,i===1?'#ba7039':'#e5a150',0,.795+i*.067,.075,.368+i*.024,.066,.245+i*.023)
 }
 for(let i=-2;i<3;i++)box(fork,'#ffe1a5',i*.078,.863,.218,.018,.202,.02)
 box(fork,wood,0,.967,.075,.417,.019,.289)
 box(fork,'#f6c579',0,.98,.075,.369,.015,.236)
 bind(frame);bind(fork)
 const pedals=[-1,1].map(s=>{
  const rod=group(root,s*.099,.331,0)
  box(rod,brass,0,crank/2,0,.026,crank,.028)
  const platform=group(root,s*.161,.331,0)
  box(platform,ink,0,0,0,.138,.028,.115)
  return {rod:bind(rod),platform:bind(platform)}
 })
 const stand=group(root,.068,.333,-.16)
 beam(stand,ink,[0,0,0],[.098,-.333,-.057],.026);bind(stand)
 return {frame,fork,rear,front,pedals,stand}
}
