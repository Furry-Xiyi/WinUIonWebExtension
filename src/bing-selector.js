
import { h, shallowRef } from 'vue'
import { SelectorBar, SelectorBarItem } from 'winuionweb'

const ITEM = 'data-wow-scope-native'
const HOST = 'data-wow-scope-selector'
const SLOT = 'data-wow-scope-slot'
const normalize = text => String(text??'').replace(/\s+/g,' ').trim()
const safeTarget = anchor => {
  try {
    const url = new URL(anchor.href,location.href)
    return ['http:','https:'].includes(url.protocol) && !url.username && !url.password
  } catch { return false }
}
export const isBingScopeSource = node => !!node.closest('['+ITEM+']')
export const bingScopeCss = `[${ITEM}]{display:none!important}
ul:has(>[${SLOT}]){white-space:nowrap!important;overflow:auto hidden!important;scrollbar-width:none!important;max-width:100%!important}
ul:has(>[${SLOT}])::-webkit-scrollbar{display:none}
[${SLOT}],[${HOST}]{display:inline-block!important;vertical-align:top!important;width:max-content!important;
  flex:none!important;list-style:none!important;padding:0!important;border:0!important;margin:0!important}
[${SLOT}]::after{display:none!important}`
export const bingScopeShadowCss = `:host([${HOST}]) .wow-bridge-scope{display:flex}`

// Bing gives each link an inset and each list item separate margins. Let the
// control measure its own label so CJK glyphs never wrap in a fixed 44px box.
// 8 + 20 (text) + 6 + 3 (built-in indicator) fits Bing's 39px clipping row.
function linkGeometry(el, anchor) {
  const style = getComputedStyle(el), link = getComputedStyle(anchor)
  const px = n => Math.max(0, parseFloat(n) || 0)
  return {
    Margin: [px(style.marginLeft), 0, px(style.marginRight), 0].join(','),
    Padding: [px(link.paddingLeft) || 12, 8, px(link.paddingRight) || 12, 6].join(','),
  }
}

function readList(list, existing, prior) {
  const output = []
  for (const el of list.children) {
    if (!el.matches('li:not(.b_hide):not(.b_nohov):not([hidden]):not(['+HOST+'])') ||
      /menu|more|copilot/i.test(el.id) || el.querySelector('ul,button,[aria-haspopup]:not([aria-haspopup="false"])')) continue
    const anchor = el.querySelector(':scope > a[href],:scope > div > a[href]')
    const title = normalize(anchor?.textContent)
    if (!anchor || !title || title.length>38 || !safeTarget(anchor) ||
        (!existing.has(el) && getComputedStyle(el).display === 'none')) continue
    const active = el.matches('.b_active,.active,[aria-current=page],[aria-selected=true]') ||
      anchor.matches('[aria-current=page],[aria-selected=true]')
    const geometry = prior.get(el)?.geometry ?? linkGeometry(el, anchor)
    output.push({el,anchor,title,active,geometry,id:String(output.length)})
  }
  return output
}
function section(path, id = '') {
  const name = /^b-scopeListItem-(web|images|video|dictionary|academic|local|news)$/i.exec(id)?.[1].toLowerCase()
  const p = path.replace(/\/$/,'').toLowerCase()
  const prefix = name || (p === '' || p === '/search' ? 'web' : p.split('/')[1])
  const aliases = { image:'images',video:'videos',local:'maps',dict:'dictionary' }
  return aliases[prefix] || prefix
}
function selectedFor(rows) {
  const wanted = section(location.pathname)
  const byRoute = rows.findIndex(row => section(new URL(row.anchor.href).pathname,row.el.id) === wanted)
  if (byRoute !== -1) return byRoute
  return rows.findIndex(row=>row.active)
}
export function createBingSelector({makeScope,shell}) {
  const current = shallowRef(null)
  let owned = new Set()
  function reset() {
    current.value?.resize.disconnect()
    current.value?.slot.remove()
    current.value = null
    for (const el of owned) el.removeAttribute(ITEM)
    owned = new Set()
  }
  function sync(allowed) {
    if (!allowed) { if(current.value)reset(); return }
    const lists = document.querySelectorAll('.b_scopebar > ul,#b_primary_nav_scope ul')
    let plan = null
    const prior = new Map(current.value?.rows.map(r=>[r.el,r]) ?? [])
    for (const list of lists) {
      if (!list.getClientRects().length) continue
      const rows = readList(list,owned,prior)
      if (rows.length>=2) { plan={list,rows}; break }
    }
    if (!plan) { if(current.value)reset(); return }
    const last = current.value
    const selected = selectedFor(plan.rows)
    // Use the live website's links, including original search parameters and More menu.
    if(last?.list===plan.list && last.host.isConnected && last.selected===selected &&
      last.rows.length===plan.rows.length && last.rows.every((r,i)=>r.el===plan.rows[i].el &&
        r.anchor===plan.rows[i].anchor && r.title===plan.rows[i].title)) return
    if (last) reset()
    const scope=makeScope('span')
    const slot=document.createElement('li')
    slot.setAttribute(SLOT,'')
    slot.setAttribute(shell,'')
    slot.setAttribute('role','presentation')
    slot.append(scope.host)
    scope.host.setAttribute(HOST,'')
    scope.host.setAttribute(shell,'')
    scope.host.setAttribute('role','presentation')
    plan.list.insertBefore(slot,plan.rows[0].el)
    for (const {el} of plan.rows) { el.setAttribute(ITEM,''); owned.add(el) }
    // Keep the selected option visible on narrow pages. Scroll only the
    // navigation list. Calling scrollIntoView would also move the search page.
    const resize = new ResizeObserver(() => {
      const {list} = plan
      if (list.scrollWidth <= list.clientWidth) return
      const item = scope.mount.querySelector('[role=option][aria-selected=true]')
      if (!item) return
      const bounds = list.getBoundingClientRect(), rect = item.getBoundingClientRect()
      if (rect.right > bounds.right) list.scrollLeft += rect.right - bounds.right
      else if (rect.left < bounds.left) list.scrollLeft += rect.left - bounds.left
    })
    resize.observe(plan.list)
    resize.observe(scope.host)
    current.value={...scope,...plan,slot,selected,resize}
  }
  function select(value, sender) {
    if (current.value !== value || value.restoring) return
    const tag = sender.SelectedItem?.Tag
    const row = tag == null ? null : value.rows[tag]
    if (row && row === value.rows[value.selected]) return
    // A native link can open a new tab, change only the query, or cancel
    // navigation. Ctrl+click can also deselect the current option. Reconcile
    // the control with this tab's route after the interaction in all cases.
    queueMicrotask(() => {
      if (current.value !== value) return
      const route = selectedFor(value.rows)
      const item = route >= 0 ? sender.Items.GetAt(route) : null
      if (sender.SelectedItem === item) return
      value.restoring = true
      try { sender.SelectedItem = item }
      finally { value.restoring = false }
    })
    if (row?.anchor.isConnected && safeTarget(row.anchor)) row.anchor.click()
  }
  function render(Teleport) {
    const value=current.value
    if (!value) return null
    const {rows,mount,selected}=value
    return h(Teleport,{to:mount,key:mount},[
      h(SelectorBar,{
        Padding:0, 'aria-label':value.list.closest('nav')?.getAttribute('aria-label') || 'Bing',
        onSelectionChanged: sender => select(value, sender),
      },{default:()=>rows.map((entry,index)=>h(SelectorBarItem,{
        key:entry.id,Tag:entry.id,Text:entry.title,IsSelected:index===selected,...entry.geometry,
        HorizontalContentAlignment:'Center',
      }))})
    ])
  }
  return {current,sync,reset,render}
}
