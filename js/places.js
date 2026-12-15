import {T,pi,cream,pine,tile,red,gold,wood,lake,rand,group,box,cone,oval,cut,beam,path,bind,sign,ring,tree,willow,bush,hill} from './paper.js'
export const stops=[[0,0],[16,-5],[14,-20],[-2,-22],[-16,-15],[-17,1]]
export const hinges=[],moving=[],targets=[],roads=[]
export function landmark(p,name,x,z,draw,delay=.1,action){
 const a=group(p,x,0,z,name);a.userData.action=action;draw(a);bind(a)
 targets.push(a);hinges.push({a,index:p.userData.index,delay});return a
}
function roof(p,y,r,n=8){
 cone(p,wood,0,y-.06,0,r*.95,r*.81,.14,n)
 cone(p,gold,0,y,0,r,r,.05,n)
 cone(p,tile,0,y+.09,0,r*.73,r*1.02,.135,n)
 cone(p,'#477470',0,y+.28*r+.08,0,r*.22,r*.77,.52*r,n)
 for(let j=0;j<n;j++){
 let a=group(p,0,y,0);a.rotation.y=j*2*pi/n
 beam(a,'#6f9586',[0,.5*r+.09,.23*r],[0,.125,.77*r],.043)
 beam(a,tile,[0,.09,.74*r],[0,.16,1.065*r],.057)
 cone(a,gold,0,-.09,r*.94,.044,.032,.13,6)
 }
}
function pagoda(g){
 for(let j=0;j<3;j++)cone(g,j===1?'#c5986d':cream,0,.09+j*.14,0,1.42-j*.14,1.5-j*.14,.16)
 for(let i=0;i<5;i++){
 const r=1.24-i*.094,y=.44+i*.74,b=group(g,0,y,0)
 cone(b,red,0,.34,0,r*.54,r*.55,.68)
 for(let j=0;j<8;j++){
 const a=group(b);a.rotation.y=(j+.5)*pi/4
 box(a,wood,0,.34,r*.505,r*.34,.44,.05)
 for(let k=-1;k<2;k++)box(a,'#ffcb72',k*r*.091,.36,r*.54,r*.061,.32,.029)
 box(a,red,r*.272,.31,r*.642,.064,.68,.065)
 box(a,cream,0,.16,r*.76,r*.64,.045,.04)
 for(let k=-2;k<=2;k++)box(a,'#f9ce83',k*r*.12,.093,r*.76,.032,.18,.035)
 }
 roof(b,.67,r)
 }
 cone(g,gold,0,4.61,0,.01,.1,.8)
 for(let j=0;j<4;j++)cone(g,wood,0,4.37+.12*j,0,.11-j*.015,.13-j*.018,.045)
}
function gazebo(g){
 cone(g,cream,0,.22,0,1,1.1,.44,6)
 for(let i=0;i<6;i++){
 const a=group(g);a.rotation.y=i*pi/3;box(a,red,0,.92,.68,.095,1.04,.095)
 box(a,gold,0,1.27,.68,.115,.06,.115)
 }
 roof(g,1.53,1.32,6);cone(g,gold,0,2.25,0,.001,.13,.52)
}
export function bridge(g,L=6){
 const pts=[[-L/2,0],[-L/2,.22]]
 for(let i=0;i<=32;i++)pts.push([(i/32-.5)*L,.24+.65*Math.sin(pi*i/32)])
 pts.push([L/2,0],[1.16,0])
 for(let i=0;i<=24;i++)pts.push([1.16*Math.cos(i*pi/24),.68*Math.sin(i*pi/24)])
 for(let s of [-1,1]){
 cut(g,'#f7e6bd',pts,0,0,s*.43,.1)
 for(let j=0;j<18;j++){
 const point=(i,y)=>[(i/18-.5)*L,y+.65*Math.sin(i*pi/18),s*.43]
 box(g,cream,...point(j,.45),.085,.45,.085)
 beam(g,'#d7b085',point(j,.64),point(j+1,.64),.067)
 beam(g,'#bf9576',point(j,.25),point(j+1,.25),.06,.86)
 }
 }
}
import {centre as tower} from './architecture.js'
 export function pond(p,x,z,w,d){
 for(const [i,c] of ['#d5c695','#fff3cd','#98cbc2',lake].entries())oval(p,c,x,.012+i*.022,z,w-i*.15,d-i*.14,.02,96)
 for(let i=0;i<w*d*2.7;i++){
 const a=rand()*pi*2,r=Math.sqrt(rand())*.87
 oval(p,i%3?'#ace0d1':'#f4efd3',x+Math.cos(a)*r*w,.095,z+Math.sin(a)*r*d,.06+rand()*.34,.018,.009,8)
 }
}
export function boat(g){
 const b=group(g,0,.11,0);b.rotation.y=.3
 cut(b,wood,[[-1,.29],[-.68,0],[.68,0],[1,.29],[.6,.18],[-.6,.18]],0,0,-.22,.44)
 for(let i=0;i<8;i++){
 const x=(i-3.5)*.103
 cut(b,i%2?'#c48143':'#e4b666',[[-.24,0],[-.2,.27],[0,.37],[.2,.27],[.24,0],[.18,0],[.14,.22],[0,.3],[-.14,.22],[-.18,0]],x,.18,0,.104).rotation.y=pi/2
 }
 beam(b,wood,[.5,.38,0],[1.3,-.03,.48],.045)
 const x=g.position.x;moving.push(t=>{g.position.x=x+Math.sin(.31*t)*.48;g.rotation.z=.026*Math.sin(t)})
}
export function grove(p,x,z,k,count=5){
 for(let j=0;j<count;j++){
 const X=x+rand()*2.35-1,Z=z+rand()*1.5-.65
 tree(p,X,Z,1.1+rand()*1.67,typeof k==='number'?(k+j%3)%8:k)
 if(j%3===0&&p.name!=='湖畔梧桐')bush(p,X-.25,Z+.41,.38+rand()*.47,1+j%3)
 }
}
export function origin(p,f){
 pond(f,-3.8,-4.05,10.35,5.8)
 for(let j=0;j<3;j++){
 oval(f,['#dfbf87','#f7dda5','#b6bf78'][j],-5,.125+j*.05,-4,3.1-j*.15,2.15-j*.12,.06)
 }
 landmark(p,'雷峰塔',-4.55,-3.87,g=>{g.position.y=.25;pagoda(g)},.12)
 landmark(p,'断桥',.22,-3.05,g=>{g.rotation.y=.23;bridge(g,6.28)},.34)
 landmark(p,'湖心六角亭',3.82,-3.93,g=>{g.position.y=.08;gazebo(g)},.52)
 landmark(p,'西湖文化广场 · 环球中心',4.66,-7.37,g=>{g.scale.setScalar(.84);tower(g)},.7)
 landmark(p,'江南小舟',-2.48,.12,boat,.64)
 landmark(p,'三潭印月',-5.58,-.51,g=>{
 for(const [x,z] of [[-.8,0],[.6,.34],[.08,-.77]]){
 cone(g,cream,x,.24,z,.225,.12,.28);cone(g,'#968566',x,.43,z,.14,.23,.21)
 cone(g,cream,x,.59,z,.04,.24,.17);cone(g,wood,x,.73,z,.012,.065,.16)
 }
 },.48)
 for(const [x,z] of [[-7,-3.74],[6.65,-3.18],[-8.9,1.7],[2,-9.6]])landmark(p,'西湖垂柳',x,z,g=>willow(g,0,0,2.84),.5)
 for(const [x,z,k] of [[-6,-4.4,3],[-8.5,-10.38,0],[7.7,-5.83,3],[7.8,-2,1],[-8,3.9,1],[7.4,4.8,3],[-5,5.9,3],[5,-9,0],[.7,-10.55,1],[-3.5,-10.67,0]]){
 landmark(p,'湖畔梧桐',x,z,g=>grove(g,0,0,k),.19+rand()*.52)
 }
 for(let i=0;i<9;i++){
 const a=pi*(.08+rand()*.84),x=-3.8+Math.cos(a)*9.47,z=-4.05+Math.sin(a)*5.06
 for(let j=0;j<5;j++){
 const X=x+rand()*.65,Z=z+rand()*.52
 oval(f,j%2?'#508e70':'#88aa60',X,.114+j*.014,Z,.14+rand()*.14,.165,.018,9)
 if(j===2)for(let q=0;q<5;q++)cone(f,'#f6ac89',X+.07*Math.cos(q*1.26),.23,Z+.07*Math.sin(q*1.26),.04,.067,.14,5)
 }
 }
 const water=group(p,-3.8,.09,-4.05,'西湖');oval(water,lake,0,0,0,9.8,5.32,.004);bind(water,false);targets.push(water)
}





