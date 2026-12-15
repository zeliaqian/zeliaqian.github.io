import {pi,cream,pine,tile,red,gold,wood,group,box,cone,oval,cut,beam,sign,tree,bush} from './paper.js'
const stone='#eee6cf',steel='#596671',glass='#689497',blue='#2e575e',copper='#a56443'
export function centre(g){
 const rad=i=>.62+.25*Math.abs(i-9)/9
 for(let i=0;i<18;i++){
 const y=.2*i,r=rad(i),s=rad(i+1)
 cone(g,i%4?'#58767c':'#6f8c8f',0,y+.1,0,s,r,.2,4).rotation.y=pi/4+i*.036
 cone(g,steel,0,y,0,r+.025,r+.025,.032,4).rotation.y=pi/4+i*.036
 for(let j=0;j<4;j++){
 const a=group(g,0,y,0);a.rotation.y=pi/4+i*.036+j*pi/2
 for(const k of [0,.28,.6])beam(a,k?'#94aaac':'#c5b99d',[r*k,0,r*(1-k)],[s*k+.022,.205,s*(1-k)-.012],k?.023:.06)
 }
 }
 cone(g,blue,0,3.63,0,.88,.94,.12,4).rotation.y=1.42
 cone(g,cream,0,3.81,0,.27,.41,.34)
 cone(g,steel,0,4.26,0,.015,.073,.69)
}
export function library(g){
 const n=14,arc=.204
 for(let i=-7;i<=7;i++){
 const a=group(g);a.rotation.y=i*arc
 const b=group(a,0,0,-2.92)
 box(b,stone,0,1.04,0,.63,2.08,1.18)
 for(let j=0;j<3;j++){
 box(b,glass,0,.39+j*.66,.62,.52,.39,.044)
 box(b,stone,0,.39+j*.66,.66,.031,.39,.041)
 box(b,cream,0,.66+j*.66,.64,.55,.084,.17)
 }
 box(b,steel,0,1.94,1.05,.068,3.88,.078)
 for(let j=0;j<3;j++)box(b,steel,0,2.27+.76*j,1.05,.416,.081,.085)
 box(b,steel,0,3.8,.48,.042,.062,1.24)
 box(b,steel,0,3.8,-.12,.65,.145,.091)
 box(b,'#a4ada6',0,3.76,.45,.586,.03,.95)
 }
 for(let j=0;j<6;j++)box(g,j%2?stone:'#d2c5a9',0,.045+j*.071,-1.1-j*.171,3.36,.086,.26)
 sign(g,'图 书 馆',0,1.87,-1.76,1.74,.411,stone,steel)
}
export function subway(g){
 g.rotation.y=-.14
 box(g,stone,0,.08,0,3.65,.16,1.47)
 for(let i=0;i<7;i++){
 const x=i*.35-1.51,h=.45+.18*i-.008*i*i
 box(g,glass,x,h/2+.16,0,.34,h,1.04)
 box(g,steel,x-.16,h/2+.16,.55,.042,h,.07)
 box(g,stone,x,h+.193,0,.41,.082,1.35).rotation.z=.45-i*.034
 }
 for(let j=0;j<4;j++)box(g,stone,1.13,.17+j*.084,.65-j*.1,1.18,.09,.15)
 box(g,stone,1.14,1.54,0,1.46,.09,1.4).rotation.z=.08
 beam(g,steel,[1.68,.17,-.5],[1.89,1.52,-.5],.088)
 sign(g,'中医药大学 · 羊山公园站',0,.46,.755,3.51,.424,'#1e687c')
 box(g,steel,.94,1.89,0,.061,.75,.061)
 for(let i=0;i<5;i++){
 const t=i*pi*.4;cone(g,'#c52932',.94+Math.sin(t)*.205,2.28+Math.cos(t)*.205,0,.196,.196,.115,12).rotation.x=pi/2
 }
 cone(g,'#c52932',.94,2.28,.03,.257,.257,.116,12).rotation.x=pi/2
 box(g,cream,.94,2.3,.114,.045,.439,.048)
 for(let s of [-1,1])for(let j=0;j<6;j++){
 const pt=k=>[.94+s*.18*Math.sin(k*.382),2.26+.192*Math.cos(k*.382),.119]
 beam(g,cream,pt(j),pt(j+1),.045)
 }
}
export function gate(g){
 g.rotation.y=.19
 for(const s of [-1,1]){
 box(g,stone,s*2.16,1.47,-.62,1.21,2.94,1.66)
 for(let j=0;j<2;j++)box(g,blue,s*2.13,1.06+j*1.26,.226,.71,.78,.056)
 box(g,stone,s*1.49,.98,.37,.28,1.96,.55)
 box(g,steel,s*1.49,.17,.37,.32,.34,.6)
 for(let j=0;j<2;j++){
 const x=s*(.37+j*.72)
 box(g,wood,x,1.64,.75,.031,.55,.026)
 cone(g,red,x,1.39,.75,.18,.211,.29);cone(g,gold,x,1.19,.75,.052,.026,.17)
 }
 }
 box(g,tile,0,2.09,.17,5.89,.17,1.49).rotation.x=.27
 for(let i=-24;i<=24;i++)box(g,'#557477',i*.12,2.18,.17,.037,.055,1.52).rotation.x=.27
 sign(g,'浙江省富阳中学',0,2.115,.968,3.2,.52,pine,cream)
}
export function hq(g){
 g.rotation.y=.29
 box(g,steel,0,1.87,0,5.66,3.74,1.47)
 for(let i=0;i<10;i++){
 const y=.216+i*.368
 for(let j=0;j<14;j++){
 let x=(j-6.5)*.4
 box(g,j===2&&i<9||j===11&&i>=7?'#c87143':(j+i)%3?'#89abaf':'#b6c7c4',x,y,.76,.373,.31,.076)
 }
 for(let s of [-1,1])box(g,glass,s*2.84,y,0,.038,.32,1.44)
 box(g,i%2?stone:steel,0,y+.17,0,5.86,.055,1.73)
 }
 box(g,blue,0,3.26,.845,2.86,.64,.06)
 sign(g,'华和控股集团',0,3.28,.91,2.68,.43,blue)
 sign(g,'杭州峰瞰智能科技有限公司',0,.75,.99,4.45,.46,wood)
 box(g,copper,-1.83,3.83,0,.61,.2,1.28)
}
export function penn(g){
 g.rotation.y=.18
 box(g,'#ddcfba',0,1.82,0,5.82,3.64,2.38)
 box(g,blue,.14,1.76,1.22,4.93,2.77,.12)
 for(let i=0;i<5;i++){
 const y=.643+i*.521
 for(let j=0;j<10;j++)box(g,(i+j)%3?'#699298':'#c1beb1',-2.07+j*.49,y,1.3,.454,.46,.055)
 box(g,'#aca28f',.14,y+.257,1.34,4.92,.03,.043)
 }
 box(g,stone,.15,.63,1.61,5.44,.19,.78)
 sign(g,'555 PENN   ·   JOHNS HOPKINS UNIVERSITY',0,3.4,1.22,5.65,.375,stone,steel)
 cut(g,'#244769',[[-.55,.62],[.55,.62],[.52,-.12],[0,-.66],[-.52,-.12]],-2.14,1.54,1.46)
 sign(g,'JHU',-2.14,1.67,1.52,.96,.44,'#244769')
}
export function arch(g,x,y,z,r,c,edge){
 let pts=[[-r,0],[r,0]]
 for(let j=0;j<=18;j++){
 const t=j*pi/18;pts.push([r*Math.cos(t),r*.72+r*Math.sin(t)])
 if(j%3===0)beam(g,edge,[x,y+.72*r,z+.08],[x+r*Math.cos(t),y+.72*r+r*Math.sin(t),z+.08],.028)
 }
 cut(g,c,pts,x,y,z,.05)
 box(g,edge,x,y+.73*r,z+.081,r*2,.04,.051)
 for(let j=-1;j<=1;j++)box(g,edge,x+j*r*.48,y+.36*r,z+.081,.03,r*.72,.034)
}
export function dome(g,y,z,r,c){
 for(let j=0;j<6;j++){
 const R=k=>Math.sqrt(1-(k/6)**2)*r
 cone(g,c,0,y+r*(j+.5)/6,z,R(j+1),R(j),r/6,16)
 }
 for(let i=0;i<12;i++){
 const a=group(g,0,y,z);a.rotation.y=i*pi/6
 const pt=j=>[0,Math.sin(j*pi/12)*r,Math.cos(j*pi/12)*r]
 for(let j=0;j<6;j++)beam(a,'#af986b',pt(j),pt(j+1),.029)
 }
 cone(g,wood,0,y+r+.2,z,.051,.154,.54)
}
export function facade(g,station){
 g.rotation.y=station?.21:-.13
 const ink=station?'#da965a':stone,w=station?5.33:5.02
 box(g,ink,0,1,0,w,2,1.5)
 box(g,station?copper:steel,0,2.01,0,w+.16,.14,1.74)
 for(const s of [-1,1]){
 for(let j=0;j<2;j++){
 const x=s*(1.46+j*.74)
 arch(g,x,.23,.77,.291,blue,cream);arch(g,x,1.06,.77,.291,blue,cream)
 box(g,cream,x+s*.338,.96,.79,.09,1.94,.174)
 }
 const a=group(g,s*2.21,2,0);dome(a,0,0,.48,station?pine:steel)
 }
 box(g,ink,0,1.25,.42,2.26,2.5,1.43)
 dome(g,2.5,.38,1.09,station?'#56816c':'#526a73')
 cut(g,ink,[[-1.26,0],[0,.79],[1.26,0]],0,2.39,1.16)
 for(let s of [-1,1]){
 beam(g,cream,[0,3.18,1.22],[s*1.33,2.43,1.22],.084)
 box(g,cream,s*1.03,1.24,1.21,.153,2.44,.18)
 }
 arch(g,0,.18,1.16,.862,blue,station?gold:stone)
 if(station)sign(g,'FLINDERS STREET',0,1.95,1.29,1.92,.29,wood)

}


export function capgemini(g){
 g.rotation.y=-.27;g.scale.y=.91
 const navy='#204769',sky='#91c3d4'
 box(g,stone,0,.12,0,4.58,.24,1.94)
 for(const [x,w,h,z] of [[-.69,2.85,3.23,0],[1.38,1.26,2.76,.15]]){
  box(g,navy,x,h/2+.19,z,w,h,1.38)
  const rows=7,cols=x<0?8:4
  for(let j=0;j<rows;j++){
   const y=.2+(j+.5)*h/rows
   for(let k=0;k<cols;k++){
    const X=x+w*((k+.5)/cols-.5)
    box(g,(k+j)%4===0?sky:'#568eb1',X,y,z+.702,w/cols-.034,h/rows-.044,.042)
   }
   for(const s of [-1,1])box(g,'#41759a',x+s*w/2,y,z,.03,h/rows-.05,1.33)
   box(g,j%3===0?'#d1e2e4':navy,x,y+h/rows/2,z,w+.08,.044,1.54)
  }
  box(g,'#c2d5db',x,h+.24,z,w+.1,.105,1.57)
  box(g,navy,x,h+.34,z,w*.82,.112,1.19)
 }
 box(g,navy,-.14,.52,.84,1.46,.78,.2)
 for(const s of [-1,1])box(g,sky,-.14+s*.24,.5,.96,.43,.62,.044)
 box(g,stone,-.14,.91,1,1.78,.086,.71)
 sign(g,'凯捷咨询（Capgemini）',0,2.51,.913,3.93,.535,navy,'#f5f9ff')
}


