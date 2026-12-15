sessionStorage.setItem('portfolioVisit','yes')
const back=document.querySelector('#return')
back.hash='return'
document.querySelector('.brand').href=back.href

const filters=document.querySelectorAll('[data-cat]')
const cases=document.querySelectorAll('[data-tags]')
for(const filter of filters)filter.onclick=()=>{
 const tag=filter.dataset.cat
 for(const b of filters)b.setAttribute('aria-pressed',String(filter===b))
 for(const c of cases)c.hidden=tag!=='all'&&!c.dataset.tags.split(' ').includes(tag)
 history.replaceState(null,'',location.pathname)
 document.querySelector('.filters').scrollIntoView({block:'start'})
}

for(const a of [back,document.querySelector('.brand')])a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 e.preventDefault()
 if(document.body.classList.contains('departing'))return
 document.body.classList.add('departing')
 setTimeout(()=>location.assign(a.href),690)
})
addEventListener('pageshow',()=>{
 sessionStorage.setItem('portfolioVisit','yes')
 document.body.classList.remove('departing')
})



// Move the front print behind the stack once it reaches the top-right edge.
const stack=document.querySelector('.photo-stack')
const counter=document.querySelector('.photo-note span')
const photos=Array.from(stack.children)
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let pending=0,playing=false
async function flip(){
 const cards=Array.from(stack.children)
 const first=cards[0]
 if(!reduced.matches){
  const pose=img=>getComputedStyle(img).transform
  const slots=cards.map(pose)
  const apex='translate(62%,-22%) scale(.986)'
  const glide=first.animate([{transform:slots[0]},{transform:apex}],{duration:295,easing:'cubic-bezier(.32,.02,.24,1)',fill:'forwards'})
  await glide.finished
  stack.append(first)
  glide.cancel()
  const settle=first.animate([{transform:apex},{transform:slots[3]}],{duration:315,easing:'cubic-bezier(.18,.8,.24,1.12)'})
  const rest=cards.slice(1).map((img,i)=>img.animate([
   {transform:slots[i+1]},{transform:slots[i]}
  ],{duration:310,delay:i*17,fill:'backwards',easing:'cubic-bezier(.2,.84,.25,1.1)'}))
  await Promise.all([settle,...rest].map(a=>a.finished))
 }else stack.append(first)
 const index=photos.indexOf(stack.firstElementChild)+1
 counter.textContent=String(index).padStart(2,'0')+' / 04'
 stack.setAttribute('aria-label',stack.firstElementChild.alt+'，点击切换下一张')
}
stack.addEventListener('click',async()=>{
 pending++
 if(playing)return
 playing=true
 try{while(pending){pending--;await flip()}}
 finally{playing=false}
})
