import { h, shallowRef } from 'vue'
import { Button, FontIcon, TextBlock } from 'winuionweb'
import { bingButtonStyle } from './bing-button-style.js'

const RAIL = '.richrswrapper:has(.richrsrailsugwrapper)'
const ROOTS = '#brsv3, #rs_root, :is(#b_results,#b_topw) :is(.b_rs,.b_rrsr), '+RAIL
const LIST = 'data-wow-bing-related-source'
const TITLE = 'data-wow-bing-related-title'
const HOST = 'data-wow-bing-related'
const ACTIVE = 'data-wow-bing-related-block'
const DUPLICATE = 'data-wow-bing-related-duplicate'
const portraitQuery = '(max-width:760px), (max-width:1024px) and (orientation:portrait)'
const text = value => String(value ?? '').replace(/\s+/g, ' ').trim()

export const isBingRelatedSource = node => !!node.closest('[' + LIST + ']')
export const bingRelatedCss = `
[${LIST}], [${TITLE}],
[data-wow-bing-page] #b_results :is(#brsv3,#rs_root,[${ACTIVE}]) [${LIST}] {display:none !important}
[${ACTIVE}] {box-sizing:border-box;min-inline-size:0;max-inline-size:100% !important;
  min-block-size:var(--wow-related-slot-height,0px)}
[${HOST}] {display:block !important;box-sizing:border-box;align-self:stretch !important;inline-size:100% !important;min-inline-size:0;max-inline-size:100%}
[${DUPLICATE}] {display:none!important}
@media ${portraitQuery} {
  [data-wow-bing-page=results] #b_results :is(#brsv3,#rs_root,.b_rs,.b_rrsr),
  [data-wow-bing-page=results] #b_results > li:has(> :is(#brsv3,#rs_root,.b_rs,.b_rrsr)) {
    content-visibility:visible!important
  }
}
`
export const bingRelatedShadowCss = `
:host([${HOST}]) {container-type:inline-size}
.wow-related-title {margin-block:0 12px}
.wow-related-grid {display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px}
.wow-related-grid .win-btn {box-sizing:border-box;display:flex;align-items:stretch !important;align-self:stretch;
  width:100%;min-width:0;max-width:none;min-height:44px;place-self:stretch!important;text-align:start;white-space:normal}
.wow-related-grid.wow-related-rail {grid-template-columns:minmax(0,1fr)}
.wow-related-rail .win-btn {min-height:48px}
.wow-related-grid .win-button-content-presenter {box-sizing:border-box;align-self:stretch !important;width:100%;height:auto !important;
  justify-items:stretch!important;align-items:center!important}
.wow-related-link-layout {display:flex;align-items:center;gap:10px;width:100%;min-width:0;text-align:start;
  box-sizing:border-box;padding:8px 14px}
.wow-related-link-layout .win-font-icon {flex:none}
.wow-related-link-layout .win-text-block {flex:1 1 0;min-width:0;white-space:normal!important;overflow-wrap:anywhere}
@container (max-width:480px) {.wow-related-grid {grid-template-columns:minmax(0,1fr)}}
`

function safeSearchLink(anchor) {
  try {
    const url = new URL(anchor.href)
    return url.origin === location.origin && !url.username && !url.password &&
      /^\/(?:search|(?:news|images|videos)\/search)\/?$/i.test(url.pathname) && !!url.searchParams.get('q')
  } catch { return false }
}

function planFor(root, previous) {
  if (!root.getClientRects().length || root.closest('.b_hide,[hidden],[aria-hidden=true]')) return null
  // Compact related searches use an unclassed list of rslist items.
  const rail = root.matches(RAIL)
  const list = rail ? root.querySelector('.richrsrailsugwrapper') :
    root.querySelector(':scope > ul.b_vList, :scope > ul.b_divsec, :scope > ol.b_vList, ' +
      ':scope > :is(ul,ol):has(> li.rslist), :scope > div > :is(ul,ol):has(> li.rslist)')
  const itemSelector = rail ? '.richrsrailsuggestion' : 'li'
  if (!list || list.closest('.b_hide,[hidden],[aria-hidden=true]') ||
      (previous?.list!==list && getComputedStyle(list).display==='none')) return null
  const items = Array.from(list.children).filter(el => el.matches(itemSelector))
  if (items.length < 2 || items.length > 24) return null
  const entries = []
  for (const item of items) {
    if (item.hidden || item.matches('.b_hide,[aria-hidden=true]')) continue
    const anchor = item.querySelector(':scope > a[href], :scope > :is(div,span) > a[href]')
    if (!anchor || !safeSearchLink(anchor) || anchor.hasAttribute('download') ||
        item.querySelectorAll('a').length!==1 || item.querySelector('button,input,select,textarea,[contenteditable]')) return null
    const labelNode = anchor.querySelector('.b_suggestionText,.richrsrailsuggestion_text') || anchor
    const label = text(labelNode.textContent)
    if (!label || label.length > 140) return null
    entries.push({ anchor, label, href:anchor.href, target:anchor.target || '_self' })
  }
  if (entries.length < 2) return null
  const heading = (rail ? root.querySelector('.richrsrailtitle h2,.richrsrailtitle h3') : null) || root.querySelector(':scope > h2, :scope > h3, :scope > [role=heading]') ||
    (list.parentElement!==root ? list.parentElement.querySelector(':scope > h2, :scope > h3, :scope > [role=heading]') : null)
  const headingText = heading && !heading.querySelector('a,button') ? text(heading.textContent) : ''
  return { list, entries, rail, groupLabel: headingText || list.getAttribute('aria-label'), heading:headingText ? heading : null, headingText }
}

export function createBingRelated({makeScope}) {
  const current = shallowRef([])
  const duplicates = new Set()
  const groups = ROOTS
  function updateDuplicates(enabled) {
    const next = new Set()
    if (enabled) {
      const portrait=matchMedia(portraitQuery).matches
      const main=document.querySelector('#b_results')?.getBoundingClientRect()
      const rail=document.querySelector('#b_context')?.getBoundingClientRect()
      // Some desktop variants move the original sidebar underneath the main
      // result list. Keep its distinct content, but don't render the same
      // related-search queries a second time at the bottom.
      const railBelow=main && rail && rail.left<=main.left+20 && rail.top>=main.bottom-20
      const candidates = [...document.querySelectorAll(groups)].filter(root=>
        !root.closest('#inline_rs') && !root.parentElement?.closest(groups) && !root.closest('.b_hide,[hidden],[aria-hidden=true]') &&
        (portrait || (railBelow && root.closest('#b_context,#b_results'))) &&
        (duplicates.has(root) || root.checkVisibility({checkVisibilityCSS:true})))
      const sets = candidates.map(root=>({root, keys:new Set([...root.querySelectorAll('a[href]')]
        .filter(safeSearchLink).map(anchor=>{
          const url=new URL(anchor.href)
          return url.pathname.replace(/\/$/,'')+'?'+text(url.searchParams.get('q')).toLowerCase()
        }))})).filter(x=>x.keys.size>=2)
      // Keep the fullest visible version, preferring the inline results block
      // on a tie. Other groups with distinct suggestions stay on the page.
      sets.sort((a,b)=>b.keys.size-a.keys.size || Number(b.root.id==='brsv3')-Number(a.root.id==='brsv3'))
      const kept=[]
      for(const entry of sets) {
        if(kept.some(other=>[...entry.keys].every(key=>other.keys.has(key))))next.add(entry.root)
        else kept.push(entry)
      }
    }
    for(const old of duplicates)if(!next.has(old)){old.removeAttribute(DUPLICATE);duplicates.delete(old)}
    for(const root of next)if(!duplicates.has(root)){root.setAttribute(DUPLICATE,'');duplicates.add(root)}
  }
  function clear(entry) {
    entry.root.removeAttribute(ACTIVE)
    entry.root.style.removeProperty('--wow-related-slot-height')
    const active = entry.shadow.activeElement?.closest('.win-btn')
    const href = active?.getAttribute('data-related-route')
    entry.list.removeAttribute(LIST)
    entry.heading?.removeAttribute(TITLE)
    entry.host.remove()
    if (active) entry.entries.find(item=>item.href===href)?.anchor.focus({preventScroll:true})
  }
  function reset() {
    updateDuplicates(false)
    current.value.forEach(clear)
    current.value = []
  }
  function sync(enabled) {
    if (!enabled) {
      if (current.value.length || duplicates.size) reset()
      return
    }
    updateDuplicates(true)
    const old = new Map(current.value.map(entry=>[entry.root,entry]))
    const next = []
    for (const root of document.querySelectorAll(ROOTS)) {
      if (next.some(entry=>entry.list.contains(root)) || duplicates.has(root)) continue
      const previous = old.get(root)
      const plan = planFor(root,previous)
      if (!plan) continue
      if (previous && previous.host.isConnected && previous.list===plan.list && previous.heading===plan.heading &&
          previous.groupLabel===plan.groupLabel && previous.headingText===plan.headingText && previous.entries.length===plan.entries.length &&
          previous.entries.every((item,i)=>['anchor','href','label','target'].every(key=>item[key]===plan.entries[i][key]))) {
        if (Math.abs(root.getBoundingClientRect().width-previous.slotWidth)>2 &&
            root.style.getPropertyValue('--wow-related-slot-height')) {
          root.style.removeProperty('--wow-related-slot-height')
        }
        next.push(previous)
      } else {
        if (previous) clear(previous)
        const slot=root.getBoundingClientRect()
        const scope = makeScope('div')
        const activeIndex = plan.entries.findIndex(item=>item.anchor===document.activeElement)
        scope.host.setAttribute(HOST,'')
        plan.list.after(scope.host)
        // Prevent the footer from jumping when a lazy native block is
        // replaced while the user is already scrolling toward it.
        if(slot.height>0)root.style.setProperty('--wow-related-slot-height',slot.height+'px')
        root.setAttribute(ACTIVE,'')
        plan.list.setAttribute(LIST,'')
        plan.heading?.setAttribute(TITLE,'')
        next.push({root,...scope,...plan,activeIndex,slotWidth:slot.width})
      }
      old.delete(root)
    }
    old.forEach(clear)
    if (next.length!==current.value.length || next.some((entry,index)=>entry!==current.value[index])) current.value=next
  }
  function render(Teleport) {
    return current.value.map(entry=>h(Teleport,{key:entry.host,to:entry.mount},[
      entry.headingText && h(TextBlock,{class:'wow-related-title', Text:entry.headingText, FontSize:18, FontWeight:'SemiBold',
        TextWrapping:'Wrap', role:'heading', 'aria-level':entry.heading?.tagName==='H3' ? 3 : 2}),
      h('div',{class:['wow-related-grid',entry.rail && 'wow-related-rail'],role:'group','aria-label':entry.groupLabel || undefined,
        ref:el=>{
          if (!el || entry.activeIndex<0) return
          const index=entry.activeIndex
          entry.activeIndex=-1
          queueMicrotask(()=>el.querySelectorAll('button')[index]?.focus({preventScroll:true}))
        }},entry.entries.map(item=>h(Button,{
        key:item.anchor, Style:bingButtonStyle(item.anchor), 'data-related-route':item.href, Width:'100%', MinHeight:44, Padding:0,
        HorizontalAlignment:'Stretch', HorizontalContentAlignment:'Stretch', VerticalContentAlignment:'Center',
        onClick:(_sender,args)=>{
          const event=args?.OriginalEvent
          if (!item.anchor.isConnected || !safeSearchLink(item.anchor)) return
          if (event && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
            item.anchor.dispatchEvent(new MouseEvent('click',{view:window,bubbles:true,cancelable:true,ctrlKey:event.ctrlKey,metaKey:event.metaKey,shiftKey:event.shiftKey,altKey:event.altKey,button:0}))
          } else item.anchor.click()
        },
      },{default:()=>h('div',{class:'wow-related-link-layout'},[
        h(FontIcon,{Glyph:'\uE721', FontSize:20, 'aria-hidden':'true'}),
        h(TextBlock,{Text:item.label, TextWrapping:'Wrap'}),
      ])}))),
    ]))
  }
  return {current,sync,reset,render}
}
