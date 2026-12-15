import {T,pi,cream,wood,group,box,beam,oval,cone,cut,rand,piece,ring} from './paper.js'
import {landmark,moving} from './places.js'
import {FontLoader} from './FontLoader.js'
import letters from './letters.js'

export function widgets(p,projectGlow){
 const loader=new T.TextureLoader()
 for(const [i,name] of ['Antigravity Usage · AI 用量','Daily · 每日待办'].entries()){
 const iconCard=landmark(p,name,i?4.16:6.23,i?3.72:3.41,g=>{
 g.rotation.y=i?-.2:.22
 const map=loader.load('assets/'+(i?'daily':'usage')+'-icon.png')
 map.colorSpace=T.SRGBColorSpace
 const icon=new T.Mesh(new T.PlaneGeometry(1.35,1.35),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.25}))
 icon.position.set(0,.998,.107);g.add(icon)
 const disc=cone(g,i?cream:'#223044',0,1,0,.655,.655,.185,40)
 disc.rotation.x=pi/2
 box(g,wood,0,.24,0,.109,.47,.145)
 oval(g,cream,0,.073,0,.647,.44,.08)
 projectGlow(g)
 },.56+i*.13,()=>window.readCard(9+i))
 moving.push(t=>iconCard.position.y=.042+.035*Math.sin(t*2+i))
 }
}

export function wordmark(g){
 const font=new FontLoader().parse(letters)
 const geo=new T.ExtrudeGeometry(font.generateShapes('unimelb',.79),{depth:.205,bevelEnabled:true,bevelSize:.012,bevelThickness:.014,bevelSegments:1,curveSegments:6})
 geo.computeBoundingBox()
 const {min,max}=geo.boundingBox
 geo.translate(-(max.x+min.x)/2,-min.y,0)
 box(g,'#1b3658',0,.17,0,max.x-min.x+.52,.26,.64)
 piece(g,geo,'#fff9e4',0,.308,-.103)
 g.rotation.y=-.065;g.position.y=.115
}

export function jacaranda(g){
 const palette=['#7752a5','#9570c3','#b995da','#ae89d5','#8664b9','#c7aae4']
 beam(g,wood,[0,0,0],[-.19,1.45,0],.225)
 for(let i=0;i<10;i++){
 const t=i*2.4,x=Math.cos(t)*(i<7?1.29:.52),z=Math.sin(t)*.82,y=2.04+rand()*.64+(i>=7?.7:0)
 beam(g,'#735042',[-.19,1.17,0],[x*.69,y-.48,z*.61],.125)
 beam(g,'#735042',[x*.69,y-.48,z*.61],[x,y,z],.08)
 for(let k=0;k<3;k++){
 const a=group(g,x,y,z);a.rotation.y=k*pi/3+.2;a.rotation.x=-.25+rand()*.49
 const pts=[]
 for(let j=0;j<36;j++){
 const u=j*pi/18,r=.86+.11*Math.sin(9*u)+rand()*.095
 pts.push([r*Math.cos(u),r*Math.sin(u)*.66])
 }
 cut(a,palette[(i+k)%5],pts,0,0,0,.044)
 for(let j=0;j<8;j++){
 const X=rand()*1.24-.62,Y=rand()*.61-.23
 cut(a,palette[2+Math.floor(rand()*4)],[[0,-.115],[-.081,.015],[0,.094],[.089,.04]],X,Y,.052,.015)
 }
 }
 }
 for(let j=0;j<31;j++)oval(g,palette[j%6],rand()*3.58-1.79,.036,rand()*1.8-.67,.072,.043,.016,6)
}

export function tramline(f){
 const curve=new T.CatmullRomCurve3([[-9.18,-.78],[-8.19,.99],[-6.73,1.47],[-4.5,.69],[-.5,.34],[3.7,.52],[6.52,1.06],[8.46,.46]].map(([x,z])=>new T.Vector3(x,0,z)))
 const n=Math.ceil(curve.getLength()/.31)
 function point(t,s){
 const pos=curve.getPointAt(t),dir=curve.getTangentAt(t)
 return [pos.x-dir.z*s,.232,pos.z+dir.x*s]
 }
 for(let j=0;j<=n;j++){
 const t=j/n,pos=curve.getPointAt(t),dir=curve.getTangentAt(t)
 box(f,'#ae7855',pos.x,.184,pos.z,.11,.047,1.025).rotation.y=Math.atan2(-dir.z,dir.x)
 if(j)for(let s of [-.32,.32])beam(f,'#69493c',point((j-1)/n,s),point(t,s),.064)
 }
 return curve
}
