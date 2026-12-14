import { h, shallowRef } from 'vue'
import { Expander } from 'winuionweb'

const rows = ':is(.paa-acf-acc,#relatedQnAListDisplay) li.acf-accordion-item'
const hostMark = 'data-wow-paa-expander'
const headerMark = 'data-wow-paa-header'
const panelMark = 'data-wow-paa-panel'
const slotName = 'wow-paa-answer'

export const bingPaaCss = `
[${headerMark}] {display:none!important}
[${hostMark}] {display:block;min-inline-size:0;inline-size:100%;max-inline-size:100%;box-sizing:border-box}
li.acf-accordion-item:has(>[${hostMark}]) {background:none!important;border:none!important;min-inline-size:0}
[${panelMark}] {box-sizing:border-box;max-block-size:none!important;max-height:none!important;min-inline-size:0;
  margin:0!important;padding:0!important;border:none!important;overflow:visible!important;background:transparent!important}
`

export const bingPaaShadowCss = `
:host([${hostMark}]) .win-expander {inline-size:100%;min-inline-size:0;max-inline-size:100%}
:host([${hostMark}]) .win-expander-header {block-size:auto;min-block-size:42px;min-inline-size:0;
  text-align:start;white-space:normal;overflow-wrap:anywhere}
:host([${hostMark}]) .win-expander-header :is(.win-text-block,.win-expander-header-text) {min-inline-size:0;white-space:normal;overflow-wrap:anywhere}
:host([${hostMark}]) .win-expander-content {min-inline-size:0;overflow-wrap:anywhere}
`

export const isBingPaaSource = el => !!el.closest('['+headerMark+']')

function read(row) {
  const trigger = row.querySelector(':scope > :is(h2,h3,h4,div) > button.acf-accordion-item__hdr[aria-controls]')
  const panel = trigger && document.getElementById(trigger.getAttribute('aria-controls'))
  const title = trigger?.querySelector('.acf-accordion-item__title')?.textContent.trim()
  return trigger && title && panel?.matches('.acf-accordion-item__panel') && row.contains(panel)
    ? {trigger,panel,title} : null
}

export function createBingPaa({makeScope}) {
  const current = shallowRef([])
  const entries = new Map()

  function clear(entry) {
    const {row,host,panel,header,trigger,oldSlot,observer,shadow} = entry
    observer.disconnect()
    const focus = !!shadow.activeElement
    if (oldSlot===null) panel.removeAttribute('slot')
    else panel.setAttribute('slot',oldSlot)
    panel.removeAttribute(panelMark)
    header.removeAttribute(headerMark)
    if (panel.parentNode===host) {
      if (host.parentNode===row) host.before(panel)
      else if (row.isConnected && row.contains(trigger)) row.append(panel)
    }
    host.remove()
    if (focus && trigger.isConnected && !trigger.hasAttribute('data-wow-bridge-native')) trigger.focus({preventScroll:true})
    entries.delete(row)
  }

  function reset() {
    for (const entry of entries.values()) clear(entry)
    current.value=[]
  }

  function sync(enabled) {
    if (!enabled) {if(entries.size)reset();return}
    for (const [row,entry] of entries) {
      const plan=read(row)
      if (!row.isConnected || !entry.host.isConnected || !plan || plan.trigger!==entry.trigger || plan.panel!==entry.panel) clear(entry)
    }
    for (const row of document.querySelectorAll(rows)) {
      if (entries.has(row))continue
      const plan=read(row)
      if (!plan || plan.panel.parentNode!==row || !row.getClientRects().length)continue
      const {trigger,panel}=plan
      const header=trigger.parentElement
      const scope=makeScope('div')
      const state=shallowRef({title:plan.title,open:trigger.getAttribute('aria-expanded')==='true'})
      const update=()=>{
        const latest=read(row)
        if(!latest)return
        const open=trigger.getAttribute('aria-expanded')==='true'
        if (open!==state.value.open || latest.title!==state.value.title) state.value={title:latest.title,open}
      }
      const observer=new MutationObserver(update)
      observer.observe(trigger,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-expanded']})
      const oldSlot=panel.getAttribute('slot')
      scope.host.setAttribute(hostMark,'')
      panel.before(scope.host)
      scope.host.append(panel)
      panel.setAttribute(panelMark,'')
      panel.slot=slotName
      const focus=trigger===document.activeElement || !!trigger.nextElementSibling?.shadowRoot?.activeElement
      header.setAttribute(headerMark,'')
      entries.set(row,{...scope,...plan,row,state,header,observer,oldSlot,focus,update})
    }
    const next=[...entries.values()]
    if (next.length!==current.value.length || next.some((entry,i)=>entry!==current.value[i]))current.value=next
  }

  function render(Teleport) {
    return current.value.map(entry=>h(Teleport,{key:entry.host,to:entry.mount},[
      h(Expander,{
        ref:api=>{
          if(!api || !entry.focus)return
          entry.focus=false
          queueMicrotask(()=>entry.mount.querySelector('.win-expander-header')?.focus({preventScroll:true}))
        },
        Header:entry.state.value.title,IsExpanded:entry.state.value.open,Width:'100%',Padding:'16,12',
        HorizontalAlignment:'Stretch',HorizontalContentAlignment:'Stretch',
        'onUpdate:IsExpanded':open=>{
          if(entry.trigger.isConnected && open!==(entry.trigger.getAttribute('aria-expanded')==='true'))entry.trigger.click()
          entry.update()
        }
      },{default:()=>h('slot',{name:slotName})}),
    ]))
  }
  return {current,sync,reset,render}
}
