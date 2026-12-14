
import { h, shallowRef } from 'vue'
import { PagerControl } from 'winuionweb'

const HOST = 'data-wow-bing-pager'
const SOURCE = 'data-wow-bing-pager-source'
export const bingPagerCss = `
[${SOURCE}]{display:none!important}
[${HOST}]{display:inline-block;max-width:100%;vertical-align:middle}
`

function pageNumber(element) {
  const value = String(element.textContent || '').trim()
  return /^\d{1,4}$/.test(value) && Number(value) > 0 ? Number(value) : 0
}
function sameSearch(anchor) {
  if (!anchor?.hasAttribute('href')) return false
  try {
    const url = new URL(anchor.href)
    const current = new URL(location.href)
    return url.origin === current.origin && url.pathname === current.pathname &&
      url.searchParams.get('q') === current.searchParams.get('q') && !url.username && !url.password
  } catch { return false }
}
function planFor(container) {
  const nav = container.querySelector(':scope > nav') || container.querySelector('nav')
  if (!nav) return null
  const selected = nav.querySelector('.sb_pagS,[aria-current="page"]')
  const page = selected && pageNumber(selected)
  if (!page) return null
  const routes = new Map()
  for (const a of nav.querySelectorAll('a[href]')) {
    if (!sameSearch(a)) continue
    const number = pageNumber(a)
    if (number && number!==page) routes.set(number,a)
  }
  const previous = nav.querySelector('a.sb_pagP[href]')
  const next = nav.querySelector('a.sb_pagN[href]')
  if (page > 1 && sameSearch(previous)) routes.set(page-1,previous)
  if (sameSearch(next)) routes.set(page+1,next)
  const count = Math.max(page,...routes.keys())
  if (!routes.size || count < 2) return null
  // The clickable range is what Bing actually exposes, not a guessed page total.
  // When its pagination window omits early pages, keep the native bar rather than creating dead page buttons.
  for(let number=1;number<=count;number++) if(number!==page&&!routes.has(number)) return null
  return {nav,page,count,routes,prev:routes.has(page-1),next:routes.has(page+1)}
}
export function createBingPager({makeScope}) {
  const current=shallowRef(null)
  function reset() {
    const entry=current.value
    if (!entry) return
    entry.nav.removeAttribute(SOURCE)
    entry.host.remove()
    current.value=null
  }
  function sync(enabled) {
    const container=enabled && document.querySelector('#b_results > .b_pag,#news_results .b_pag,#news_list .b_pag,#news_pagination')
    const plan=container && planFor(container)
    if(!plan) { reset(); return }
    const last=current.value
    if(last?.nav===plan.nav && last.host.isConnected && last.page===plan.page && last.count===plan.count &&
        [...plan.routes].every(([n,anchor])=>last.routes.get(n)===anchor)) return
    reset()
    const scope=makeScope('span')
    scope.host.setAttribute(HOST,'')
    plan.nav.before(scope.host)
    plan.nav.setAttribute(SOURCE,'')
    current.value={...scope,...plan}
  }
  function render(Teleport) {
    const entry=current.value
    if (!entry) return null
    const isChinese=(document.documentElement.lang||navigator.language).toLowerCase().startsWith('zh')
    return h(Teleport,{key:entry.host,to:entry.mount},[
      h(PagerControl,{
        DisplayMode:'ButtonPanel', NumberOfPages:entry.count, SelectedPageIndex:entry.page-1,
        ButtonPanelAlwaysShowFirstLastPageIndex:false,
        FirstButtonVisibility:'Hidden',LastButtonVisibility:'Hidden',
        PreviousButtonVisibility:entry.prev?'Visible':'Hidden',
        NextButtonVisibility:entry.next?'Visible':'Hidden',
        'aria-label':isChinese?'搜索结果分页':'Search results pagination',
        onSelectedIndexChanged:(sender,args)=>{
          if(current.value!==entry || entry.restoring) return
          const number=Number(args?.NewPageIndex)+1
          const anchor=entry.routes.get(number)
          if(!anchor?.isConnected || !sameSearch(anchor)) {
            if(number!==entry.page) {
              entry.restoring=true
              try { sender.SelectedPageIndex=entry.page-1 } finally { entry.restoring=false }
            }
            return
          }
          const from=location.href
          anchor.click()
          // If Bing opens a new tab or suppresses navigation, keep this tab's current page selected.
          queueMicrotask(()=>{
            if(location.href!==from || current.value!==entry || sender.SelectedPageIndex===entry.page-1)return
            entry.restoring=true
            try { sender.SelectedPageIndex=entry.page-1 } finally { entry.restoring=false }
          })
        }
      })
    ])
  }
  return {current,sync,reset,render}
}
