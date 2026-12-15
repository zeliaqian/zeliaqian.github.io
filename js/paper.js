import * as T from '../assets/three.module.min.js'
export {T}
export const pi=Math.PI, cream='#fff0cb', pine='#285a50', tile='#34595a', red='#ba4933', gold='#edab46', wood='#804436', lake='#76b9b6'
let seed=923
export const rand=()=> (seed=seed*16807%2147483647)/2147483647
export function group(parent,x=0,y=0,z=0,name=''){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.name=name;return g
}
export function texture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const stock=texture(512,512,(c,w,h)=>{
 const img=c.createImageData(w,h)
 for(let i=0;i<img.data.length;i+=4){let v=220+rand()*35;img.data.set([v,v,v,255],i)}
 c.putImageData(img,0,0);c.fillStyle='#92623725'
 for(let i=0;i<4200;i++)c.fillRect(rand()*w,rand()*h,rand()*6,1)
})
stock.wrapS=stock.wrapT=T.RepeatWrapping
const matte=new T.MeshLambertMaterial({map:stock,vertexColors:true,side:T.DoubleSide})
const unit=new T.BoxGeometry()
export function piece(p,geo,col,x=0,y=0,z=0){
 const o=new T.Mesh(geo,matte);o.userData.ink=col;p.add(o);o.position.set(x,y,z);return o
}
export function box(p,col,x,y,z,w,h,d){
 const o=piece(p,unit,col,x,y,z);o.scale.set(w,h,d);return o
}
export function cone(p,col,x,y,z,r,R,h,n=8){
 return piece(p,new T.CylinderGeometry(r,R,h,n),col,x,y,z)
}
export function oval(p,col,x,y,z,w,d,h=.035,n=48){
 let a=cone(p,col,x,y,z,1,1,h,n);a.scale.set(w,1,d);return a
}
export function cut(p,col,pts,x=0,y=0,z=0,d=.036){
 const sh=new T.Shape(pts.map(([a,b])=>new T.Vector2(a,b)))
 return piece(p,new T.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false}),col,x,y,z)
}
export function beam(p,col,a,b,w,d=w){
 const A=new T.Vector3(...a),B=new T.Vector3(...b),m=A.clone().lerp(B,.5)
 const o=box(p,col,...m.toArray(),w,A.distanceTo(B),d)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return o
}
export function path(p,col,pts,w,y,dash=false){
 const line=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,y,z)))
 const n=Math.ceil(line.getLength()/(dash?.31:.15)),v=[]
 let last
 for(let i=0;i<=n;i++){
 const a=line.getPointAt(i/n),t=line.getTangentAt(i/n),b=new T.Vector3(-t.z,0,t.x).multiplyScalar(w/2)
 const pair=[a.clone().add(b).toArray(),a.sub(b).toArray()]
 if(i&&(!dash||i%2))v.push(...last[0],...last[1],...pair[0],...pair[0],...last[1],...pair[1])
 last=pair
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.computeVertexNormals();piece(p,geo,col)
 return line
}
// Bake static cut sheets together, keeping hinges, labels and hit areas independent.
export function bind(g,shadow=true){
 g.updateWorldMatrix(true,true)
 const inv=g.matrixWorld.clone().invert(),pos=[],uv=[],colors=[],remove=[],pt=new T.Vector3()
 g.traverse(o=>{
 if(!o.userData.ink)return
 const m=inv.clone().multiply(o.matrixWorld),geo=o.geometry,a=geo.attributes.position,idx=geo.index,col=new T.Color(o.userData.ink)
 for(let i=0;i<(idx?idx.count:a.count);i++){
 pt.fromBufferAttribute(a,idx?idx.getX(i):i).applyMatrix4(m)
 pos.push(pt.x,pt.y,pt.z);colors.push(col.r,col.g,col.b);uv.push((pt.x+pt.z*.54)/3,(pt.y-pt.z*.83)/3)
 }
 remove.push(o)
 })
 remove.forEach(o=>{o.removeFromParent();if(o.geometry!==unit)o.geometry.dispose()})
 if(!pos.length)return g
 const geo=new T.BufferGeometry()
 for(const [k,v,n] of [['position',pos,3],['color',colors,3],['uv',uv,2]])geo.setAttribute(k,new T.Float32BufferAttribute(v,n))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,matte);mesh.castShadow=shadow;mesh.receiveShadow=true;g.add(mesh)
 return g
}
export function sign(g,str,x,y,z,w,h,bg=pine,ink=cream){
 const map=texture(768,Math.round(768*h/w),(c,W,H)=>{
 c.fillStyle=bg;c.fillRect(0,0,W,H);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font='bold '+H*.62+'px Georgia, Microsoft YaHei, sans-serif';c.fillText(str,W/2,H*.53,W*.92)
 })
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,side:T.DoubleSide}));g.add(o);o.position.set(x,y,z);return o
}
export function ring(g,col,x,y,z,r,w){
 const o=piece(g,new T.RingGeometry(r-w,r,64),col,x,y,z);o.rotation.x=-pi/2;return o
}
export const inks=['#477e60','#71974f','#96ac5e','#dca33d','#d76a38','#bd4631','#649784','#f5bb4b']
export function tree(p,x,z,h,k=1){
 const g=group(p,x,0,z);g.rotation.y=.34+rand()*.35;g.scale.setScalar(h)
 const leaf=inks[k]||k
 for(let j=0;j<2;j++){
 const a=group(g);a.rotation.y=j*pi/2
 const pts=[]
 for(let i=0;i<24;i++){
 let t=i*pi/12,b=1+rand()*.09
 pts.push([Math.sin(t)*(.255-.074*Math.cos(t))*b,.652+Math.cos(t)*.34*b])
 }
 cut(a,leaf,pts,0,0,0,.018)
 for(let s of [-1,1]){
 const b=group(a,0,0,s>0?.021:-.002);b.rotation.y=s>0?0:pi
 cut(b,'#714b33',[[-.032,0],[.027,0],[.006,.78],[-.006,.71]],0,0,0,.009)
 for(let i=0;i<6;i++){
 let q=i%2?1:-1,y=.39+i*.068,X=q*(.16-.01*i)
 beam(b,'#795434',[0,y,0],[X,y+.135,0],.012,.009)
 cut(b,i%3?'#ffdc88':cream,[[X,y+.13],[X-q*.055,y+.162],[X-q*.058,y+.218],[X-q*.01,y+.185]],0,0,.007,.006)
 }
 }
 }
 return g
}
export function willow(p,x,z,h){
 const g=group(p,x,0,z);g.scale.setScalar(h)
 beam(g,wood,[0,0,0],[.1,.7,0],.084)
 for(let i=0;i<11;i++){
 let b=group(g,.1,.66,0);b.rotation.y=i*2.4
 let l=.27+rand()*.24
 cut(b,['#719647','#9bb657','#b2bd55'][i%3],[[0,0],[.18,.16],[l*.8,.12],[l,0],[l+.01,-.48+rand()*.28],[l-.05,-.09],[l-.095,-.32],[l-.12,-.04],[l*.56,.02]])
 }
}
export function bush(p,x,z,h,k){
 const a=group(p,x,0,z);a.scale.setScalar(h);a.rotation.y=rand()-.5
 for(let i=-2;i<=2;i++){
 const b=group(a,i*.13,0,rand()*.2);b.rotation.z=-i*.5
 cut(b,inks[(k+i+8)%8],[[0,0],[-.17,.4],[-.12,.68],[0,.83+rand()*.22],[.15,.65],[.18,.4]])
 }
}
export function hill(p,x,z,w,h,c){
 const a=group(p,x,0,z);a.rotation.y=rand()*.36-.18
 const pts=[[-w,0]]
 for(let i=1;i<=24;i++)pts.push([-w+w*i/12,h*(.97+rand()*.05)*Math.sin(pi*i/24)**1.5])
 cut(a,c,pts,0,0,0,.072)
 cut(a,new T.Color(c).multiplyScalar(.79),[...pts.slice(12),[0,0],[w*.33,h*.32],[w*.07,h*.55],[w*.22,h*.68]])
}

