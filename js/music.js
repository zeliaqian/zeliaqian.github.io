(() => {
 const button = document.createElement('button')
 button.type = 'button'
 button.className = 'music paper'
 button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 17V6l11-3v11M9 10l11-3"/><ellipse cx="6" cy="17" rx="3" ry="2.5"/><ellipse cx="17" cy="14" rx="3" ry="2.5"/><path class="slash" d="M3 3l18 18"/></svg>'
 const hint = document.createElement('div')
 hint.className = 'music-hint paper'
 hint.setAttribute('role','status')
 hint.textContent = '♪ 轻点任意位置，进入我的时空'
 hint.hidden = true
 function attach() {
  document.querySelector('aside, header>div').append(button)
  document.body.append(hint)
 }
 attach()
 addEventListener('viewchange',attach)
 const audio = new Audio()
 audio.loop = true
 audio.src = 'assets/xiaohualuo.m4a'
 audio.volume = 0
 let context, gain, fade, enabled = true, waiting = false
 // Use a gain node on phones with read-only media volume.
 if (audio.volume !== 0 && (window.AudioContext || window.webkitAudioContext)) {
  context = new (window.AudioContext || window.webkitAudioContext)()
  gain = context.createGain()
  gain.gain.value = 0
  context.createMediaElementSource(audio).connect(gain).connect(context.destination)
 }
 function render() {
  const active = !audio.paused && (!context || context.state === 'running')
  if (active || !enabled) waiting = false
  hint.hidden = !waiting
  button.classList.toggle('waiting',waiting)
  button.setAttribute('aria-pressed', String(active))
  button.title = (active ? '暂停' : '播放') + '《小花落》'
  button.setAttribute('aria-label', button.title)
 }
 function fadeIn() {
  render()
  if (gain) {
   gain.gain.cancelScheduledValues(context.currentTime)
   gain.gain.setValueAtTime(0,context.currentTime)
   gain.gain.linearRampToValueAtTime(.38,context.currentTime+3)
   return
  }
  cancelAnimationFrame(fade)
  const start = performance.now()
  function step(now) {
   const t = Math.max(0,Math.min(1,(now-start)/3000))
   audio.volume = .38*t*t*(3-2*t)
   if (t<1) fade = requestAnimationFrame(step)
  }
  fade = requestAnimationFrame(step)
 }
 function failed(error) {
  waiting = enabled && error.name === 'NotAllowedError'
  render()
 }
 function play() {
  if (context && context.state !== 'running') {
   context.resume().catch(failed)
   setTimeout(()=>{
    if (enabled && context.state === 'suspended') {
     waiting = true
     render()
    }
   },500)
  }
  if (audio.paused) audio.play().catch(failed)
 }
 button.onclick = () => {
  enabled = button.getAttribute('aria-pressed') !== 'true'
  if (enabled) play()
  else {
   audio.pause()
   cancelAnimationFrame(fade)
   audio.volume = 0
   render()
  }
 }
 audio.onplaying = fadeIn
 audio.onpause = () => {
  if (enabled && !audio.error) waiting = true
  render()
 }
 if (context) context.onstatechange = render
 for (const event of ['pointerdown','touchend','keydown','click']) {
  document.addEventListener(event,e=>{
   if (enabled && !button.contains(e.target) && (audio.paused || context?.state === 'suspended')) play()
  },true)
 }
 render()
 play()
})()
