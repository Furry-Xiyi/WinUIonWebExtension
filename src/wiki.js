import { h, shallowRef } from 'vue'
import { NavigationView } from 'winuionweb'

const HOST='data-wow-wiki-nav'
const SOURCE='data-wow-wiki-nav-source'
const lists='#p-associated-pages.vector-menu-tabs .vector-menu-content > .vector-menu-content-list,#p-namespaces.vector-menu-tabs .vector-menu-content > .vector-menu-content-list'
export const onWiki=()=>/^[a-z0-9-]+(?:\.m)?\.wikipedia\.org$/i.test(location.hostname)
export function preserveWikiControl(el){
  // Vector menu toggles use checkboxes and adjacent labels. Keep that anatomy;
  // only replace the explicitly supported article controls.
  return onWiki() && !!el.closest('.skin-vector,body.skin-minerva')
}
export const wikiCss=[
  '.vector-menu-content:has(>['+SOURCE+']){display:grid}',
  '['+SOURCE+'],['+HOST+']{grid-area:1/1}',
  '['+SOURCE+']{visibility:hidden!important;pointer-events:none!important}',
  '['+HOST+']{display:block;min-inline-size:0;min-block-size:0;max-inline-size:100%;box-sizing:border-box}',
  '@media print{['+HOST+']{display:none!important}}'
].join('')
export const wikiShadowCss=[
  ':host(['+HOST+']) :is(.win-nav-shell,.win-nav-top-bar){width:100%;min-width:0;min-height:0;max-width:100%;background:transparent}',
  ':host(['+HOST+']) .win-nav-content{display:none}',
  ':host(['+HOST+']) .win-nav-item{height:var(--wow-wiki-row-height,32px);min-height:0;padding-block:0}',
  ':host(['+HOST+']) .win-nav-top-bar{height:var(--wow-wiki-row-height,32px);padding:0}'
].join('')

function collect(list){
  const rows=[]
  for(const anchor of list.querySelectorAll(':scope > li > a[href]')){
    const li=anchor.parentElement
    if(!/^ca-(?:nstab-[\w-]+|talk)$/.test(li.id))return null
    const href=new URL(anchor.href)
    if(href.origin!==location.origin||href.username||href.password||anchor.hasAttribute('download'))return null
    const label=(anchor.querySelector('span')||anchor).textContent.replace(/\s+/g,' ').trim()
    if(!label)return null
    rows.push({tag:li.id,anchor,href:href.href,label,selected:li.classList.contains('selected')||anchor.getAttribute('aria-current')==='page'})
  }
  if(rows.length!==2)return null
  return {
    rows,
    selected:rows.find(row=>row.selected)?.tag??null,
    label:list.closest('nav')?.getAttribute('aria-label'),
    items:rows.map(row=>({Tag:row.tag,Content:row.label,SelectsOnInvoked:false,'AutomationProperties.Name':row.label}))
  }
}
export function createWiki({makeScope}){
  const current=shallowRef([])
  const entries=new Map()
  function clear(entry){
    entry.resize.disconnect()
    entry.annotator.disconnect()
    const focus=entry.shadow.activeElement
    entry.list.removeAttribute(SOURCE)
    entry.list.inert=entry.oldInert
    entry.host.remove()
    if(focus&&entry.list.isConnected)(entry.state.value.rows.find(x=>x.selected)||entry.state.value.rows[0]).anchor.focus({preventScroll:true})
    entries.delete(entry.list)
  }
  function reset(){for(const entry of entries.values())clear(entry);current.value=[]}
  function sync(enabled){
    if(!enabled||!onWiki()){
      if(entries.size)reset()
      return
    }
    for(const [list,entry] of entries){
      if(!list.isConnected||!entry.host.isConnected||!list.matches(lists))clear(entry)
    }
    for(const list of document.querySelectorAll(lists)){
      const old=entries.get(list)
      const plan=collect(list)
      if(!plan){if(old)clear(old);continue}
      if(old){
        const before=old.state.value
        if(before.selected!==plan.selected||before.label!==plan.label||plan.rows.some((row,i)=>['anchor','tag','label','href'].some(key=>row[key]!==before.rows[i]?.[key])))old.state.value=plan
        continue
      }
      if(!list.getClientRects().length)continue
      const scope=makeScope('div')
      const entry={...scope,list,state:shallowRef(plan),oldInert:list.inert}
      scope.host.setAttribute(HOST,'')
      list.after(scope.host)
      const size=()=>{
        const height=list.offsetHeight
        if(height>0&&height<60)scope.host.style.setProperty('--wow-wiki-row-height',height+'px')
      }
      entry.resize=new ResizeObserver(size)
      entry.resize.observe(list)
      size()
      const targetRow=e=>{
        const label=e.composedPath().find(el=>el instanceof Element&&el.matches('.win-nav-item[data-navigation-value]'))?.querySelector('.label')?.textContent.trim()
        return entry.state.value.rows.find(row=>row.label===label)
      }
      function alternate(e){
        if(e.type==='click'&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)return
        if(e.type==='auxclick'&&e.button!==1)return
        const row=targetRow(e)
        if(!row)return
        e.preventDefault()
        e.stopImmediatePropagation()
        window.open(row.href,'_blank','noopener')
      }
      scope.host.addEventListener('click',alternate,true)
      scope.host.addEventListener('auxclick',alternate,true)
      scope.host.addEventListener('click',e=>e.stopPropagation())
      entry.mark=()=>{
        const state=entry.state.value
        const bar=entry.mount.querySelector('nav.win-nav-top-bar')
        if(!bar)return
        if(state.label)bar.setAttribute('aria-label',state.label)
        for(const element of bar.querySelectorAll('.win-nav-item[data-navigation-value]')){
          const row=state.rows.find(x=>x.label===element.querySelector('.label')?.textContent.trim())
          if(row?.selected)element.setAttribute('aria-current','page')
          else element.removeAttribute('aria-current')
        }
        if(list.hasAttribute(SOURCE)||!entry.mount.querySelector('.win-nav-item[data-navigation-value]'))return
        const focus=state.rows.find(x=>x.anchor===document.activeElement)
        list.inert=true
        list.setAttribute(SOURCE,'')
        if(focus)[...bar.querySelectorAll('.win-nav-item')].find(el=>el.querySelector('.label')?.textContent.trim()===focus.label)?.focus({preventScroll:true})
      }
      entry.annotator=new MutationObserver(entry.mark)
      entry.annotator.observe(entry.mount,{subtree:true,childList:true,characterData:true})
      entries.set(list,entry)
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length||next.some((x,i)=>x!==current.value[i]))current.value=next
  }
  function render(Teleport){
    return current.value.map(entry=>{
      const plan=entry.state.value
      return h(Teleport,{key:entry.host,to:entry.mount},[h(NavigationView,{
        PaneDisplayMode:'Top',SelectedItem:plan.selected,MenuItems:plan.items,
        IsSettingsVisible:false,IsBackButtonVisible:'Collapsed',IsPaneToggleButtonVisible:false,AlwaysShowHeader:false,
        ref:api=>{if(api)queueMicrotask(entry.mark)},
        onItemInvoked:(_sender,args)=>{
          const row=entry.state.value.rows.find(x=>x.tag===(args??_sender)?.InvokedItemContainer?.Tag)
          if(row?.anchor.isConnected)row.anchor.click()
        }
      })])
    })
  }
  return {current,sync,reset,render}
}
