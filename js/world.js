import {rig} from './walk.js'
import {widgets,wordmark,jacaranda,tramline} from './extra.js'
import {capgemini,gate,library,subway,hq,penn,facade} from './architecture.js'
import {T,pi,cream,pine,tile,red,gold,wood,lake,rand,group,box,cone,oval,cut,beam,path,bind,sign,ring,tree,willow,bush,hill,inks,texture} from './paper.js'
import {stops,hinges,moving,targets,roads,landmark,pond,grove,origin,bridge,boat} from './places.js'
export {stops,hinges,moving,targets,roads}
export const mail=[],avatars=[],controls=[]
const bright=texture(128,128,c=>{
const r=c.createRadialGradient(64,64,0,64,64,64)
r.addColorStop(0,'#fff6aa');r.addColorStop(.46,'#ffdc6699');r.addColorStop(1,'#ffc44300');c.fillStyle=r;c.fillRect(0,0,128,128)
})
function aura(g,x,y,size){
 const light=new T.Sprite(new T.SpriteMaterial({map:bright,transparent:true,depthWrite:false,opacity:.38,blending:T.AdditiveBlending}))
 light.position.set(x,y+.18,-.18);light.scale.set(size,size,1);g.add(light)
}
function projectGlow(g){
 aura(g,0,.7,2.25)
 ring(g,gold,0,.14,0,.86,.05)
 ring(g,cream,0,.145,0,.74,.043)
}
// Bake the end fade into the road or rail vertices only.
function fadeEdge(group,opacity){
 const mesh=group.children.find(o=>o.isMesh)
 const geo=mesh.geometry,{position,color}=geo.attributes
 const rgba=new Float32Array(position.count*4)
 for(let j=0;j<position.count;j++){
  rgba.set([color.getX(j),color.getY(j),color.getZ(j),opacity(position.getX(j))],j*4)
 }
 geo.setAttribute('color',new T.BufferAttribute(rgba,4))
 mesh.material=mesh.material.clone()
 mesh.material.transparent=true
 mesh.material.alphaTest=.002
 mesh.material.forceSinglePass=true
}
function post(p,i){
 const [x,z]=[[4.91,-.04],[-1.82,.44],[1.51,.54],[-.88,-.75],[-1.55,.46],[-1.52,2.17]][i]
 const g=landmark(p,'打开信箱',x,z,b=>{
 b.rotation.y=-.32
 box(b,wood,0,.53,0,.147,1.07,.16);box(b,wood,0,.9,0,.89,.082,.66)
 const shape=[[-.445,0],[.445,0],[.445,.37]]
 for(let j=0;j<=12;j++)shape.push([.445*Math.cos(j*pi/12),.37+.34*Math.sin(j*pi/12)])
 cut(b,'#b23928',shape,0,.92,-.36,.76)
 cut(b,'#df5136',shape,0,.92,.405,.037)
 box(b,wood,0,1.456,.46,.48,.073,.035)
 box(b,cream,0,1.185,.465,.44,.263,.035)
 for(let s of [-1,1])beam(b,red,[0,1.16,.49],[s*.214,1.31,.49],.023)
 box(b,wood,.492,1.58,0,.048,.71,.052);box(b,red,.63,1.86,0,.32,.21,.054)
 },.68,()=>window.readCard(i))
 mail.push(g)
 const glow=group(p,g.position.x,.066,g.position.z)
 aura(glow,0,0,2.05)
 ring(glow,'#fff6ad',0,0,0,.659,.048)
 ring(glow,gold,0,.005,0,.756,.027)
 const pointer=group(p,g.position.x,2,g.position.z)
 cut(pointer,'#fff5cb',[[-.34,.32],[0,.004],[.34,.32],[.34,.47],[0,.18],[-.34,.47]],0,0,0,.094)
 cut(pointer,gold,[[-.34,.32],[0,.004],[.34,.32],[.34,.37],[0,.096],[-.34,.37]],0,0,.097)
 bind(pointer);bind(glow,false)
 for(const a of [pointer,glow]){a.name=g.name;a.userData.action=g.userData.action;targets.push(a)}
 moving.push(t=>{
 pointer.visible=glow.visible=g.visible&&Math.abs(g.rotation.x)<.24
 pointer.position.y=1.99+Math.sin(t*3)*.107;glow.scale.setScalar(1+.059*Math.sin(t*2.8))
 })
}
function character(root,i){
 i=[0,1,2,4,3,5][i]
 const actor=group(root),g=group(actor),c=[red,pine,'#37547a','#af5a31','#776782','#655090'][i]
 cone(g,cream,0,.37,0,.19,.334,.263)
 cone(g,c,0,.64,0,.139,.39,.686,9)
 cone(g,gold,0,.339,0,.37,.393,.045,9)
 cone(g,cream,0,.934,0,.193,.257,.105)
 cone(g,'#553937',0,1.138,0,.215,.205,.361,9)
 cone(g,cream,0,1.312,0,.242,.496,.14,9)
 cone(g,i===0?red:c,0,1.405,0,.24,.431,.094,9)
 const cap=cone(g,i%2?c:cream,0,1.636,0,.018,.29,.457+i*.026,i+4)
 cap.rotation.z=-.27
 cut(g,gold,[[.09,1.42],[.32,1.78],[.47,1.84],[.4,1.62]],0,0,.075)
 box(g,[wood,gold,red,pine,wood,cream][i],.284,.565,.193,.217,.279,.144)
 beam(g,gold,[-.158,.938,.15],[.276,.61,.272],.038)
 if(i===2||i===5)box(g,c,0,1.645,0,.71,.061,.71).rotation.y=.44
 if(i===1)cone(g,gold,0,1.54,0,.12,.29,.19,8)

 if(i===4)cut(g,cream,[[-.22,1.51],[-.44,1.92],[.13,1.69],[.44,1.92],[.25,1.49]],0,0,.12)
 if(i===5)box(g,gold,.29,1.46,.26,.045,.38,.044)
 if(i===1||i===3)box(g,cream,-.27,.68,-.203,.17,.52,.12).rotation.z=-.58
 bind(g);avatars.push(rig(actor,g,c,i))
}
function devices(p){
 for(let i=0;i<3;i++){
 const a=landmark(p,['泵能效诊断小程序','水泵异常监测系统','水泵报价与合同管理系统'][i],-3.66+i*1.96,-.32,g=>{
 const w=i?1.44:.742,h=i?1:1.31
 projectGlow(g)
 box(g,tile,0,.99,0,w,h,.14);box(g,i===1?'#1b4c4a':cream,0,.99,.08,w-.126,h-.17,.04)
 if(i===1){
 box(g,wood,0,.32,0,.11,.52,.106)
 let last=[-.56,1,.118]
 for(let j=1;j<10;j++){
 const pt=[-.56+j*.124,1+[0,.02,-.12,.28,-.26,.03,.1,0,.02][j-1],.118]
 beam(g,'#ffe497',last,pt,.045);last=pt
 }
 }else if(i===2){
 box(g,tile,0,.47,.37,1.51,.074,.86)
 for(let j=0;j<4;j++)box(g,j?pine:red,0,1.24-j*.16,.122,1.03,.068,.023)
 }else{
 ring(g,pine,0,1.11,.115,.23,.072).rotation.x=0
 box(g,red,0,.693,.115,.42,.115,.021)
 }
 },.62+i*.1,()=>window.readCard(6+i))
 moving.push(t=>a.position.y=.042+.035*Math.sin(t*2+i))
 }
}
export function build(scene){
 const base=group(scene)
 box(base,'#e7d8ae',0,-.142,-10,190,.28,170)
 path(base,lake,[[12,-39],[8,-28],[7,-22],[10,-20],[11,-18.1],[6,-16.9],[1,-15.8],[-6,-17],[-11,-20.5],[-13,-18.5]],1.58,.032)
 pond(base,-16,-7,6.6,4.32)
 bind(base,false)
 const circle=group(scene);oval(circle,'#cc9766',0,.117,2.45,1.06,1.06,.014);oval(circle,'#ffe8b7',0,.132,2.45,1,1,.01);bind(circle,false)
 const ways=[
 [[0,2.45],[3.7,2.52],[6.4,1.22],[10,.56],[13,-1.72],[16,-2.55]],
 [[16,-2.55],[21.7,-3.5],[24.8,-7.85],[23.8,-13.1],[16,-15],[14,-17.55]],
 [[14,-17.55],[10,-17.14],[6,-18.3],[3,-19.8],[-2,-19.55]],
 [[-2,-19.55],[-8,-18.6],[-11,-13.52],[-16,-12.55]],
 [[-16,-12.55],[-16,-8],[-16.07,-2.34],[-13.9,1.61],[-17,4.62],[-20.2,5.26],[-23.05,4.95],[-25.25,3.83],[-26.45,1.8]]]
 for(const [i,pts] of ways.entries()){
 const road=group(scene)
 const deck=i===4
 // Offset each road sheet and cover the join with a single laminated landing.
 const level=.104+i*.006
 path(road,deck?wood:'#ca9963',pts,1.68,level-.009)
 const roadLine=path(road,deck?'#e4ad72':'#ffe8b7',pts,1.58,level)
 if(deck){

 const segment=new T.Curve()
 segment.getPoint=(u,target)=>roadLine.getPoint(u*4/(pts.length-1),target)
 roads.push(segment)
 }else roads.push(roadLine)
 if(deck){
 for(let j=0;j<35;j++){
 const z=-11.88+j*.294
 box(road,'#b0744d',-16,.13,z,1.55,.012,.031)
 for(let s of [-1,1])if(j%4===0)box(road,wood,-16+s*.782,.36,z,.078,.72,.09)
 }
 for(let s of [-1,1])box(road,cream,-16+s*.782,.68,-7.18,.065,.066,9.48)
 }
 path(road,'#bd8053',pts,.054,level+.004,true)
 if(i<4){
 const [x,z]=pts.at(-1)
 oval(road,'#c89662',x,.142,z,1.025,1.025,.009)
 oval(road,'#ffe8b7',x,.151,z,.979,.979,.009)
 }
 bind(road,false)
 if(deck)fadeEdge(road,x=>T.MathUtils.smoothstep(x,-25.68,-21.1))
 }
 for(let i=0;i<6;i++){
 const [x,z]=stops[i],p=group(scene,x,0,z),f=group(p);p.userData.index=i
 if([2,3,4].includes(i))for(let j=0;j<(i===4?6:10);j++)hill(f,-10+2.3*j,-10.42-rand()*2.58,2.52+rand()*3,1.4+rand()*3.35,['#adc3a5','#739e8d','#86ab92','#b7c69a'][j%4])
 for(let j=0;j<18;j++){
 let X=rand()*20-10,Z=rand()*14-9
 oval(f,j%2?'#c7c98a':'#d6d59e',X,.004+rand()*.005,Z,rand()*2.45+.41,rand()*1.24+.42,.007)
 }
 for(let j=0;j<35;j++){
 const X=rand()*21-10.5,Z=4.1+rand()*3.47
 if(j%3===0&&(i!==4||Math.abs(X)>7)&&(i!==5||X>2||X<-4)&&(i!==2||Math.abs(X)>6)&&(i!==3||X< -6))bush(f,X,Z,.41+rand()*.82,Math.floor(rand()*4))
 }
 if(i===0)for(let j=0;j<5;j++)hill(f,-8+j*3.56+(j===0?4:0),-10.6,3+rand()*2,1.62+rand()*1.31,['#b7bf90','#9eb8a1','#769989'][j%3])
 if(i)for(const X of (i===5?[-7.6]:[-7.6,6.8]))grove(f,X,-6,1+i%3)
 if(i>0&&i<4)for(let j=0;j<6;j++)bush(f,-6+rand()*12,-8,.75+rand()*.5,1)
 ;[origin,school,college,fork,work,mel][i](p,f)
 bind(f,false);post(p,i);character(scene,i)
 if(i===2)devices(p)
 if(i===4)widgets(p,projectGlow)
 for(const s of [-1,1]){
 if(i+s<0||i+s>5)continue
 const pt=roads[s===1?i:i-1].getPointAt(s===1?(i===2?.21:i===4?.081:.15):(i===2?.934:i===5?.685:.833))
 const a=group(scene,pt.x,.198,pt.z,s===1?'下一站':'上一站')
 const dir=roads[s===1?i:i-1].getTangentAt(s===1?(i===2?.21:i===4?.081:.15):(i===2?.934:i===5?.685:.833)).multiplyScalar(s)
 a.rotation.y=Math.atan2(-dir.z,dir.x)
 oval(a,pine,0,0,0,.57,.526,.075)
 const arrow=cut(a,cream,[[-.32,-.08],[0,-.08],[0,-.245],[.34,0],[0,.245],[0,.08],[-.32,.08]],0,.042,0,.042)
 arrow.rotation.x=-pi/2;bind(a);a.userData.action=()=>window.travel(i+s);targets.push(a);controls.push({a,i})
 }
 }
 for(let j=0;j<4;j++){
 const a=group(scene),x=-4.4+rand()*8,z=-5.4-rand()*2,y=1.65+rand()*1.12
 for(let s of [-1,1])cut(a,s===1?cream:'#f4dbaa',[[0,0],[s*.26,.25],[s*.62,.33],[s*.26,.12],[0,-.083]])
 bind(a);moving.push(t=>{a.position.set(x+Math.sin(t*.21+j)*1.62,y+Math.sin(t*.71+j)*.18,z);a.rotation.z=Math.cos(t*.8+j)*.13})
 }
}



function building(g,w,h,d,c,rows=3,cols=6,glass='#527a7c'){
 box(g,c,0,h/2,0,w,h,d)
 for(let i=0;i<rows;i++){
 const y=(i+.53)*h/rows
 for(let j=0;j<cols;j++){
 const x=(j+.5-cols/2)*w/cols
 box(g,glass,x,y,d/2,w/cols*.68,h/rows*.64,.048)
 box(g,cream,x,y,d/2+.035,.029,h/rows*.64,.034)
 }
 for(let j of [-1,1])for(let k=-1;k<=1;k++)box(g,glass,j*w/2,y,k*d*.285,.03,h/rows*.62,d*.21)
 box(g,cream,0,y+h/rows*.42,0,w+.12,.08,d+.12)
 }
}
function clock(g,y,z){
 cone(g,wood,0,y,z,.35,.35,.08,32).rotation.x=pi/2
 cone(g,cream,0,y,z+.057,.295,.295,.04,32).rotation.x=pi/2
 beam(g,wood,[0,y,z+.09],[.15,y+.1,z+.09],.035);box(g,wood,0,y+.11,z+.09,.03,.22,.03)
}
function school(p,f){
 landmark(p,'浙江省富阳中学',-2.74,-2.11,gate)
 landmark(p,'钟楼',-.36,-5.77,g=>{g.scale.setScalar(.88);building(g,1.53,3.58,1.53,'#c67954',4,2);clock(g,3,.82);cone(g,tile,0,4.08,0,.13,1.46,1.27,4).rotation.y=pi/4},.4)
 landmark(p,'校园林荫道',-5.87,-.6,g=>grove(g,0,0,1,4),.5)
 landmark(p,'田径场',3.32,-2.91,g=>{
 g.rotation.y=-.41
 for(let i=0;i<12;i++)oval(g,i===11?'#86ad70':i%2?cream:'#c66a4e',0,.02+i*.011,0,3.32-.08*i,2.02-.08*i,.012,80)
 for(let k=-1;k<=1;k++)box(g,cream,1.36*k,.16,0,.04,.016,1.72)
 ring(g,cream,0,.17,0,.5,.035)
 },.24)
 landmark(p,'水杉与柳树',-6.4,-5.85,g=>{
 for(let i=0;i<7;i++){
 const x=i*.68,h=1.9+rand()*1.48
 box(g,wood,x,.5,0,.12,1,.12)
 for(let j=0;j<3;j++)cone(g,inks[(i+j)%5],x,h*(.38+j*.21),0,0,.61-.085*j,h*.57,6)
 }
 willow(g,1,2,2.77)
 },.5)
}
function college(p,f){
 pond(f,2.9,-3,3.52,1.74)
 landmark(p,'紫金学院 · 弧形图书馆',-2.61,-3.51,library)
 landmark(p,'中医药大学 · 羊山公园站',4.22,-.35,subway,.55)
 landmark(p,'校园小湖与石桥',3,-3.1,g=>{g.rotation.y=-.88;bridge(g,4.56)},.25)
 landmark(p,'后山梧桐',-5.52,-2.21,g=>grove(g,0,0,2),.5)
}
function work(p,f){
 pond(f,2.9,-3.49,4.52,1.47)
 landmark(p,'华和控股集团总部大楼 · 杭州峰瞰智能科技有限公司',-2.83,-4.56,hq)
 landmark(p,'凯捷咨询（Capgemini）',3.73,-1.64,capgemini,.39)
 landmark(p,'运河垂柳',.18,-1.89,g=>willow(g,0,0,2.42),.31)
 landmark(p,'运河游船',2,-3.78,boat,.57)
}
function fork(p,f){
 path(f,'#a9a598',[[0,2.45],[-2,1],[-3,-2],[-3,-4]],1.18,.038)
 path(f,cream,[[0,2.45],[-2,1],[-3,-2],[-3,-4]],.075,.047,true)
 landmark(p,'JHU · 555 Pennsylvania Avenue',-3,-4.56,penn)
 landmark(p,'美国国会大厦 · 远景',2.3,-7.18,g=>{
 building(g,6,1.5,1,'#dfdfce',1,12,'#a6a89c')
 cone(g,'#eae6d9',0,1.97,0,.86,.97,1.17,16);cone(g,'#cccfc5',0,2.88,0,.42,.94,.89,18)
 cone(g,cream,0,3.51,0,.08,.36,.68)
 },.4)
}
function mel(p,f){
 landmark(p,'弗林德斯街车站',-3.13,-3.48,g=>{facade(g,true);clock(g,2.49,1.32)})
 landmark(p,'皇家展览馆',4.12,-4.72,g=>facade(g,false),.34)
 landmark(p,'墨尔本大学 · unimelb',4.66,-2.24,wordmark,.53)
 oval(f,'#d6bf85',4.6,.101,-3.86,3.44,2.41,.028)
 oval(f,'#e9d8a4',4.6,.121,-3.86,3.36,2.34,.024)
 const rails=group(f),track=tramline(rails)
 bind(rails,false)
 fadeEdge(rails,x=>T.MathUtils.smoothstep(x,-8.51,-5.21)*(1-T.MathUtils.smoothstep(x,5.68,8.12)))
 
 landmark(p,'墨尔本复古电车',0,.08,g=>{
 const b=group(g,0,.5,0)
 box(b,pine,0,.54,0,2.77,1.1,1)
 for(let side of [-1,1]){
 box(b,cream,0,.76,side*.51,2.76,.58,.024)
 for(let n=-3;n<=3;n++)box(b,'#4c7372',n*.378,.77,side*.535,.303,.47,.048)
 box(b,cream,side*1.39,.76,0,.05,.58,1)
 for(let n of [-1,1])box(b,tile,side*1.43,.76,n*.23,.04,.46,.38)
 cone(b,gold,side*1.44,.33,0,.102,.102,.085,12).rotation.z=pi/2
 beam(b,wood,[0,1.2,0],[.37*side,1.44,0],.033)
 beam(b,wood,[.37*side,1.44,0],[0,1.68,0],.033)
 }
 sign(b,'35',0,.27,.548,.417,.26,wood)
 box(b,gold,0,.19,0,2.8,.1,1.04);box(b,cream,0,1.16,0,2.96,.13,1.21)
 for(let i of [-1,1])cone(b,wood,i*.86,-.06,0,.185,.185,.97).rotation.x=pi/2
 moving.push(t=>{
 const u=.536+.231*Math.cos(t*.34)
 const pos=track.getPointAt(u),dir=track.getTangentAt(u)
 g.position.copy(pos);g.rotation.y=Math.atan2(-dir.z,dir.x)
 })
 },.68)
 landmark(p,'蓝花楹',-6.64,-.9,jacaranda,.42)
 landmark(p,'蓝花楹',7.78,-3.17,g=>{g.scale.setScalar(.65);jacaranda(g)},.57)
}
