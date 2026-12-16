// Keep the document and its music alive. Each view retains its own DOM and listeners.
const isPortfolio = url => url.pathname.endsWith('/projects.html')
let portfolio = document.body.classList.contains('portfolio')
const views = new Map([[portfolio, {body:document.body, title:document.title}]])
let css = document.querySelector('link[href="projects.css"]')
let generation = 0

async function loadView(next) {
 if (views.has(next)) return views.get(next)
 const response = await fetch(next ? 'projects.html' : 'index.html')
 if (!response.ok) throw Error(response.status)
 const doc = new DOMParser().parseFromString(await response.text(), 'text/html')
 doc.body.querySelectorAll('script').forEach(s => s.remove())
 if (next && !css) {
  css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = 'projects.css'
  css.media = 'not all'
  await new Promise((resolve,reject)=>{
   css.onload=resolve
   css.onerror=reject
   document.head.append(css)
  })
 }
 return {body:doc.body, title:doc.title}
}

async function navigate(url, push) {
 const id = ++generation
 const next = isPortfolio(url)
 document.body.classList.remove('departing')
 if (next === portfolio) return
 try {
  const view = await loadView(next)
  if (id !== generation) return
  if (portfolio && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
   document.body.classList.add('departing')
   await new Promise(resolve=>setTimeout(resolve,690))
   if (id !== generation) return
  }
  if (!portfolio) dispatchEvent(new Event('mapleave'))
  views.get(portfolio).scroll = scrollY
  if (push) history.pushState(null,'',url)
  const cached = views.has(next)
  views.set(next,view)
  portfolio = next
  if (css) css.media = next ? 'all' : 'not all'
  document.body.replaceWith(view.body)
  document.title = view.title
  document.body.classList.remove('departing')
  dispatchEvent(new Event('viewchange'))
  if (next) {
   await import('./projects.js')
   if (id !== generation) return
   sessionStorage.setItem('portfolioVisit','yes')
   if (push && document.querySelector('[data-cat="all"]').getAttribute('aria-pressed') !== 'true') {
    document.querySelector('[data-cat="all"]').click()
    history.replaceState(null,'',url)
   }
   const target = document.getElementById(url.hash.slice(1))
   if (push && target) target.scrollIntoView()
   else scrollTo(0,push ? 0 : view.scroll || 0)
  } else {
   scrollTo(0,0)
   if (cached) dispatchEvent(new Event('mapreturn'))
   else {
    document.body.dataset.resume = ''
    await import('./map.js')
   }
  }
 } catch (error) {
  console.warn('Opening standalone page',error)
  if (id === generation) location.assign(url)
 }
}
if (location.protocol.startsWith('http')) {
 document.addEventListener('click',e=>{
  const link = e.target.closest('a[href]')
  if (!link || link.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const url = new URL(link.href)
  if (url.origin !== location.origin || !/\/(index|projects)\.html$/.test(url.pathname) || isPortfolio(url) === portfolio) return
  e.preventDefault()
  navigate(url,true)
 })
 addEventListener('popstate',()=>navigate(new URL(location.href),false))
}
