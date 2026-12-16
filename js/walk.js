import {T,pi,group,box,cone,bind,wood,cream,gold} from './paper.js'
import {bicycle,axle,radius,crank} from './cycle.js'
const V=T.Vector3, up=new V(0,1,0)
const {clamp,lerp,smoothstep}=T.MathUtils
const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a))
const mounting=1.02,parking=1.08
const mix=(a,b,t)=>a+turn(a,b)*t

export function rig(root,body,color,costume){
 const bike=bicycle(root)
 if(costume===3){
  box(root,wood,0,.854,-.555,.273,.269,.237)
  box(root,gold,0,.913,-.555,.284,.042,.246)
  bind(root)
 }
 const limbs=[-1,1].map(side=>{
  const boot=group(root),hand=group(root)
  box(boot,wood,0,.051,.029,.109,.096,.187)
  box(boot,'#51392f',0,.014,.029,.115,.027,.194)
  cone(hand,cream,0,0,0,.055,.055,.102,7)
  const bones=[0,1,2,3].map(i=>{
   const bone=group(root)
   if(i<2)box(bone,i?wood:'#59382c',0,0,0,.087,1,.096)
   else{
    cone(bone,color,0,0,0,.075,.089,1,7)
    if(i===3)cone(bone,gold,0,.425,0,.084,.086,.15,7)
   }
   return bind(bone)
  })
  return {side,boot:bind(boot),hand:bind(hand),bones}
 })
 return {g:root,body,limbs,bike}
}

// Distance samples give both wheels a shared heading. Limit lateral acceleration
// in bends, then propagate braking and launch limits along the route.
export function journey(line,step,time,reduce,parked){
 const length=line.getLength(),n=Math.ceil(length/.065),ds=length/n
 const point=d=>line.getPointAt(clamp(step>0?d/length:1-d/length,0,1))
 const samples=[]
 for(let i=0;i<=n;i++){
  const d=i*ds,p=point(d),dir=point(d+axle).sub(point(d-axle))
  samples.push({p,angle:Math.atan2(dir.x,dir.z),time:0,d})
 }
 for(let i=0;i<=n;i++){
  const a=samples[Math.max(0,i-5)],b=samples[Math.min(n,i+5)],q=samples[i]
  q.k=turn(a.angle,b.angle)/(b.d-a.d)
  q.speed=Math.min(5.65,Math.sqrt(5.7/(Math.abs(q.k)+.001)),i?Math.sqrt(samples[i-1].speed**2+2*ds*6.4):0)
 }
 samples[n].speed=0
 for(let i=n-1;i>=0;i--)samples[i].speed=Math.min(samples[i].speed,Math.sqrt(samples[i+1].speed**2+2*ds*7.1))
 const gear=2*pi*radius*2.48
 for(let i=1;i<=n;i++){
  const a=samples[i-1],b=samples[i]
  b.time=a.time+2*ds/(a.speed+b.speed)
 }
 const last=samples[n],drive=last.time
 const rotation=turn(parked.angle,samples[0].angle)
 const align=Math.abs(rotation)*.26
 const duration=align+mounting+drive+parking
 return {line,step,time,samples,drive,length,gear,parked,align,duration,rotation,reduce}
}

export function advance(r,t){
 const {line,step,time,samples,drive,length,gear,parked,align,duration,rotation}=r
 const elapsed=r.reduce?duration:clamp(t-time,0,duration)
 const run=elapsed-align-mounting,sec=clamp(run,0,drive)
 let lo=0,hi=samples.length-1
 while(hi-lo>1){const mid=(lo+hi)>>1;if(samples[mid].time<=sec)lo=mid;else hi=mid}
 const a=samples[lo],b=samples[hi],u=clamp((sec-a.time)/(b.time-a.time),0,1)
 const speed=lerp(a.speed,b.speed,u),d=a.d+(sec-a.time)*(a.speed+speed)/2
 const f=clamp((d-a.d)/(b.d-a.d),0,1),k=lerp(a.k,b.k,f)
 const at=a.p.clone().lerp(b.p,f)
 const mount=clamp((elapsed-align)/mounting,0,1)*(1-clamp((run-drive)/parking,0,1))
 const pivot=align?smoothstep(elapsed,0,align):1
 const angle=elapsed<align?parked.angle+rotation*pivot:mix(a.angle,b.angle,f)
 const v=step>0?d/length:1-d/length
 // Freewheel for the last metre. Continue from the crank angle left at the stop.
 const spin=parked.spin+d/radius
 const phase=parked.phase+Math.min(d,length-1.02)*2*pi/gear
 const steer=clamp(Math.atan(2*axle*k),-.49,.49)*smoothstep(speed,0,1.5)
 const lean=-clamp(Math.atan(k*speed*speed/20),-.205,.205)
 return {ride:r,at,angle,v,spin,phase,mount,steer,lean,speed,side:parked.side,
  pivotSteps:Math.sin(pivot*pi*Math.ceil(Math.abs(rotation)*2.4)),done:elapsed>=duration}
}

function segment(bone,a,b){
 const delta=b.clone().sub(a)
 bone.position.lerpVectors(a,b,.5)
 bone.scale.y=delta.length()+.018
 bone.quaternion.setFromUnitVectors(up,delta.normalize())
}
function joint(bones,i,a,b,pole,len){
 const axis=b.clone().sub(a),bend=Math.sqrt(Math.max(.0003,len*len-axis.lengthSq()/4))
 axis.normalize()
 pole.addScaledVector(axis,-axis.dot(pole)).normalize()
 const mid=a.clone().lerp(b,.5).addScaledVector(pole,bend)
 segment(bones[i],a,mid);segment(bones[i+1],mid,b)
}

export function pose(actor,at,m){
 const {g,body,bike,limbs}=actor
 const {angle,side,phase,spin,mount,steer,lean,speed}=m
 const across=smoothstep(mount,.22,.75),seated=smoothstep(mount,.65,1)
 const grip=smoothstep(mount,.01,.29),moving=smoothstep(speed,0,2)
 g.position.copy(at);g.rotation.set(0,angle,lean,'YXZ')
 bike.front.rotation.x=bike.rear.rotation.x=spin
 bike.fork.rotation.y=steer
 bike.stand.rotation.x=1.46*smoothstep(mount,.12,.31)
 const pedalTargets=bike.pedals.map(({rod,platform},i)=>{
  const a=phase+i*pi
  rod.rotation.x=a
  platform.position.y=.331+crank*Math.cos(a)
  platform.position.z=crank*Math.sin(a)
  return platform.position.clone().add(new V(0,.016,-.026))
 })
 // Move over the low frame before settling onto the saddle. On arrival the
 // supporting foot goes down first and the other steps back through the frame.
 const hip=new V(side*.54*(1-across),.581+.062*across+.15*seated,.014+.082*across-.213*seated)
 hip.y+=.025*Math.abs(m.pivotSteps)
 const yaw=turn(angle,.32)*(1-grip)
 body.rotation.set(.135*seated,yaw,.022*moving*Math.sin(phase),'YXZ')
 body.position.copy(hip).sub(new V(0,.399,0).applyEuler(body.rotation))
 limbs.forEach(({side:s,boot,hand,bones},i)=>{
  const same=s===side
  const foot=new V(side*.54,0,.014).add(new V(s*.116,0,0).applyAxisAngle(up,yaw))
  if(same){
   const reach=smoothstep(mount,.48,.74)
   foot.lerp(new V(s*.28,0,.103),reach)
   foot.y+=.09*Math.sin(reach*pi)
   const push=smoothstep(mount,.74,.99)
   foot.lerp(pedalTargets[i],push)
   foot.y+=.085*Math.sin(push*pi)
  }else{
   const pass=smoothstep(mount,.22,.69)
   foot.lerp(new V(s*.212,.43,.145),smoothstep(mount,.21,.54))
   foot.y=.43*smoothstep(mount,.19,.4)
   foot.y+=.137*Math.sin(pi*pass)
   foot.lerp(pedalTargets[i],smoothstep(mount,.54,.78))
  }
  foot.y+=Math.max(0,s*m.pivotSteps)*.093
  boot.rotation.y=yaw;boot.position.copy(foot)
  const ankle=foot.clone();ankle.y+=.072
  const leg=hip.clone().add(new V(s*.125,0,0).applyAxisAngle(up,yaw))
  joint(bones,0,leg,ankle,new V(s*.19,0,1).applyAxisAngle(up,yaw),.284)
  const shoulder=new V(s*.215,.474,0).applyEuler(body.rotation).add(hip)
  const target=new V(s*.263,1.063,-.14).applyAxisAngle(up,steer);target.z+=axle
  const reach=same?grip:smoothstep(mount,.32,.68)
  hand.position.copy(shoulder).add(new V(s*.134,-.427,.046).applyAxisAngle(up,yaw)).lerp(target,reach)
  joint(bones,2,shoulder,hand.position,new V(s*.55,-1,-.32).applyAxisAngle(up,yaw),.245)
 })
}
