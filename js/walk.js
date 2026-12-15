import {T,pi,group,box,cone,bind,wood,cream,gold} from './paper.js'

const up=new T.Vector3(0,1,0)
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>x*x*(3-2*x)
const turn=(from,to)=>Math.atan2(Math.sin(to-from),Math.cos(to-from))

export function rig(root,body,color,costume){
 const limbs=[-1,1].map(side=>{
  const arm=group(body,side*.218,.874,0)
  arm.rotation.z=side*.34
  cone(arm,color,0,-.18,0,.079,.099,.386,6)
  cone(arm,gold,0,-.37,0,.1,.1,.048,6)
  box(arm,cream,0,-.424,0,.102,.109,.105)
  if(side===1&&costume===3){
   box(arm,wood,.01,-.607,.008,.158,.267,.387)
   box(arm,gold,.01,-.513,.008,.165,.035,.4)
  }
  bind(arm)
  const boot=group(root)
  box(boot,wood,0,.051,.029,.109,.096,.187)
  box(boot,'#51392f',0,.014,.029,.115,.027,.194)
  bind(boot)
  const bones=[0,1].map(i=>{
   const bone=group(root)
   box(bone,i?wood:'#59382c',0,0,0,.087,1,.096)
   return bind(bone)
  })
  return {side,arm,boot,bones}
 })
 return {g:root,body,limbs}
}

export function journey(line,step,time,reduce){
 const length=line.getLength(),count=Math.round(length/.56)
 // Acceleration and braking take a fixed amount of time regardless of route length.
 const ramp=.46,duration=reduce?.01:count/2.85+ramp
 const sample=d=>step>0?d/count:1-d/count
 const contacts=Array.from({length:count+1},(_,k)=>{
  const v=sample(k),p=line.getPointAt(v),dir=line.getTangentAt(v).multiplyScalar(step)
  return {p,angle:Math.atan2(dir.x,dir.z)}
 })
 return {line,step,time,count,ramp,duration,contacts}
}

export function advance(ride,t,reduce){
 const {line,step,time,count,ramp,duration}=ride
 const s=Math.min(duration,Math.max(0,t-time)),left=duration-s
 const distance=reduce?1:clamp((s<ramp?s*s/(2*ramp):left<ramp?duration-ramp-left*left/(2*ramp):s-ramp/2)/(duration-ramp))
 const v=step>0?distance:1-distance
 const at=line.getPointAt(v),dir=line.getTangentAt(v).multiplyScalar(step)
 const effort=reduce?0:smooth(clamp(Math.min(s,left)/ramp))
 return {at,v,done:left<=0,angle:Math.atan2(dir.x,dir.z),effort,beat:distance*count,ride}
}

function footprint(ride,k,side){
 const {p,angle}=ride.contacts[k]
 return new T.Vector3(p.x+side*.116*Math.cos(angle),0,p.z-side*.116*Math.sin(angle))
}

function segment(bone,a,b){
 const delta=b.clone().sub(a)
 bone.position.lerpVectors(a,b,.5)
 bone.scale.y=delta.length()+.025
 bone.quaternion.setFromUnitVectors(up,delta.normalize())
}

// Solve the legs in the heading frame. During stance the sole stays at a fixed
// point in world space even as the body turns and passes over the foot.
export function pose(actor,at,heading,motion){
 const {g,limbs,body}=actor
 const {beat=0,effort=0,ride}=motion||{}
 const transfer=Math.cos(pi*beat)*effort
 const rise=.067*transfer*transfer+.058*(1-effort)
 g.position.copy(at);g.rotation.y=heading
 body.position.set(-.047*transfer,.125+rise,0)
 body.rotation.set(.038*effort,-.067*Math.sin(pi*beat)*effort,.028*transfer)
 limbs.forEach(({side,arm,boot,bones},j)=>{
  boot.rotation.x=0
  const sole=new T.Vector3(side*.116,0,0)
  if(ride&&effort>0){
   const nearest=j+2*Math.round((beat-j)/2)
   // Both soles stay down during the short weight transfer.
   const swinging=Math.abs(beat-nearest)>.56
   if(swinging){
    const prev=j+2*Math.floor((beat-j)/2)
    const a=Math.max(0,prev),b=Math.min(ride.count,prev+2)
    const start=Math.max(0,prev+.56),end=Math.min(ride.count,prev+1.44)
    const u=clamp((beat-start)/(end-start))
    sole.lerpVectors(footprint(ride,a,side),footprint(ride,b,side),smooth(u))
    sole.y=.086*Math.sin(pi*u)**2
    boot.rotation.x=.27*Math.sin(2*pi*u)*Math.sin(pi*u)*effort
   }else sole.copy(footprint(ride,nearest,side))
   sole.x-=at.x;sole.z-=at.z;sole.applyAxisAngle(up,-heading)
  }
  boot.position.copy(sole)
  arm.rotation.x=side*.28*Math.sin(pi*beat-.13)*effort
  const hip=new T.Vector3(side*.116+body.position.x,body.position.y+.399,0)
  const ankle=sole.clone();ankle.y+=.072
  const axis=ankle.clone().sub(hip)
  const forward=new T.Vector3(0,-axis.z,axis.y).normalize().negate()
  // Equal-length thigh and shin meet at the forward circle intersection.
  const bend=Math.sqrt(Math.max(.0001,.268**2-axis.lengthSq()/4))
  const knee=hip.clone().lerp(ankle,.5).addScaledVector(forward,bend)
  segment(bones[0],hip,knee);segment(bones[1],knee,ankle)
 })
}
export function face(heading,target,dt){
 return heading+turn(heading,target)*(1-Math.exp(-12*dt))
}
