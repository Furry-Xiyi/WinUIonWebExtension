import { h, shallowRef } from 'vue'
import { BreadcrumbBar, Button, FontIcon, NavigationView } from 'winuionweb'

const HOST='data-wow-learn-control'
const SOURCE='data-wow-learn-source'
const pathSelector='nav > ol.breadcrumbs'
const outline='nav.doc-outline[data-bi-name="intopic toc"] > ol'
const more='nav.doc-outline button[data-show-more][aria-controls]'
const codeCopy='main button[data-code-header-copy-button][data-bi-name="copy"]'
const tocToggle='#affixed-left-container button[data-collapsible-toc-toggle]'
const headerMenu='nav.site-header-nav[data-bi-name=primary-nav] panel-controller > button.site-header-button[aria-controls],nav.site-header-nav[data-bi-name=secondary-nav] button.dropdown-trigger[aria-controls]'
const treeBranch='#affixed-left-container ul[role=tree].table-of-contents li[role=treeitem][aria-expanded] > .tree-expander'
const anchored=type=>type==='header'||type==='branch'
const clean=s=>String(s??'').replace(/\s+/g,' ').trim()

export const learnCss=`
[data-wow-learn-source]:not([data-wow-learn-source=anchor]){display:none!important}
[data-wow-learn-source=anchor]{opacity:0!important}
[data-wow-learn-control=header],[data-wow-learn-control=branch]{position:absolute;pointer-events:none;overflow:hidden}
[data-wow-learn-control][hidden]{display:none!important}
@media(forced-colors:active){[data-wow-learn-source=anchor]{opacity:1!important}[data-wow-learn-control=header],[data-wow-learn-control=branch]{visibility:hidden!important}}
[${HOST}]{display:inline-block;box-sizing:border-box;vertical-align:middle;min-width:0;max-width:100%}
[${HOST}=path],[${HOST}=outline]{display:block;width:100%;max-width:100%}
@media print {[${HOST}=copy],[${HOST}=toc]{display:none!important}}
`
export const learnShadowCss=`
:host([${HOST}=outline]) :is(.win-nav-shell,.win-nav-left-panel,.win-nav-left-scrollable) {
  inline-size:100%;min-inline-size:0;block-size:auto;min-block-size:0;max-block-size:none;
  overflow:visible;margin:0;padding:0;
}
:host([${HOST}=outline]) .win-nav-left-panel {flex:1 1 100%;background:transparent}
:host([${HOST}=outline]) .win-nav-content {display:none!important}
:host([${HOST}=outline]) .win-nav-item {min-height:32px;height:auto;padding-block:2px;min-width:0}
:host([${HOST}=outline]) .win-nav-item .label {white-space:normal!important;overflow-wrap:anywhere}
:host([${HOST}=outline]) .win-nav-left-scrollable :is(.win-scroll-view,.win-scroll-presenter) {height:auto;max-height:none;overflow:visible}
:host([${HOST}=path]) .wow-bridge-scope {max-width:100%;min-width:0}
:host([${HOST}=copy]) .win-btn {min-height:28px;margin:0}
:host([${HOST}=copy]) .win-button-content-presenter {min-height:28px;padding:0 8px!important}
:host([${HOST}=toc]) .win-btn,
:host([${HOST}=toc]) .win-button-content-presenter {width:32px;height:32px;min-height:0;padding:0!important;margin:0}
:host(:not([data-wow-learn-succeeded])) .wow-learn-copy-ok,
:host([data-wow-learn-succeeded]) .wow-learn-copy-glyph {display:none!important}
:host(:is([data-wow-learn-control=header],[data-wow-learn-control=branch])) :is(.wow-bridge-scope,.win-btn,.win-button-content-presenter) {
  box-sizing:border-box;width:100%;height:100%;min-width:0;min-height:0;margin:0;pointer-events:none;
}
:host(:is([data-wow-learn-control=header],[data-wow-learn-control=branch])) .win-button-content-presenter {padding-inline:4px!important;justify-content:flex-start}
:host([data-wow-learn-control=header]) .win-button-content-presenter {justify-content:center}
:host([data-wow-learn-control=branch]) .win-btn {font-size:inherit;font-weight:inherit}
:host([data-wow-learn-hover]) .win-btn {background:var(--win-subtle-fill-secondary,rgba(127,127,127,.12))}
:host([data-wow-learn-keyboard]) .win-btn {outline:2px solid currentColor;outline-offset:-2px}
.wow-learn-native-anchor {display:flex;align-items:center;gap:4px;min-width:0;max-width:100%;white-space:nowrap}
:host([data-wow-learn-control=branch]) .wow-learn-native-anchor {white-space:normal;text-align:start}
:host([data-wow-learn-control=branch]) .wow-learn-native-label {overflow:visible;overflow-wrap:anywhere}
.wow-learn-native-label {min-width:0;overflow:hidden;text-overflow:ellipsis}
.wow-learn-copy {display:flex;gap:6px;align-items:center;justify-content:center;white-space:nowrap}
`

function caption(node) {
  const field=node.querySelector('.label,.copy-text,[data-show-when="idle"]:not(.docon)')
  if(field?.textContent.trim())return clean(field.textContent)
  const content=[...node.querySelectorAll(':scope > span')].filter(e=>!e.matches('[aria-hidden=true],.icon'))
  const copies=content.map(e=>clean(e.textContent)).filter(Boolean)
  return clean(node.getAttribute('aria-label')||node.title||copies[0]||node.textContent)
}

function read(node){
  if(node.matches(pathSelector)) {
    const nav=node.parentElement
    if(!nav?.getAttribute('aria-label'))return null
    const rows=[...node.querySelectorAll(':scope > li a[href]')].flatMap(anchor=>{
      const url=new URL(anchor.href,location.href)
      const label=clean(anchor.textContent)
      if(!label||url.origin!==location.origin||url.username||url.password)return []
      return [{anchor,label,href:url.href}]
    })
    const current=clean(document.querySelector('main h1,#main h1,h1')?.textContent)
    if(rows.length<2||rows.length>9||!current)return null
    return {type:'path',rows,current,label:nav.getAttribute('aria-label')}
  }
  if(node.matches(outline)){
    const nav=node.parentElement
    const expand=nav.querySelector(more)
    const full=!expand || expand.getAttribute('aria-expanded')==='true'
    const rows=[...node.querySelectorAll(':scope > li > a[href^="#"]')].flatMap(anchor=>{
      if(!full&&anchor.parentElement.classList.contains('expandable'))return []
      const url=new URL(anchor.href)
      const label=clean(anchor.textContent)
      if(!label||!url.hash||url.origin!==location.origin||url.pathname!==location.pathname)return []
      return [{anchor,label,href:url.href,tag:url.hash,selected:anchor.matches('[aria-current="true"],[aria-current="location"]')}]
    })
    if(rows.length<2||rows.length>60)return null
    return {type:'outline',rows,active:rows.find(x=>x.selected)?.tag||rows.find(x=>x.tag===location.hash)?.tag||null,
      label:nav.getAttribute('aria-label')||'In this article',
      items:rows.map(row=>({Tag:row.tag,Content:row.label,SelectsOnInvoked:false,'AutomationProperties.Name':row.label}))}
  }
  if(node.matches(headerMenu)){
    const controls=node.getAttribute('aria-controls')
    const label=caption(node)
    if(!label||!document.getElementById(controls)||!node.querySelector('.expanded-indicator,.docon'))return null
    return {type:'header',label,expanded:node.getAttribute('aria-expanded')==='true',controls,disabled:node.disabled}
  }
  if(node.matches(treeBranch)){
    const label=clean(node.textContent)
    return label?{type:'branch',label,expanded:node.parentElement.getAttribute('aria-expanded')==='true'}:null
  }
  if(node.matches(more))return {type:'more',label:caption(node),expanded:node.getAttribute('aria-expanded')==='true',controls:node.getAttribute('aria-controls')}
  if(node.matches(tocToggle)) return {type:'toc',label:caption(node),expanded:node.getAttribute('aria-expanded')==='true',controls:node.getAttribute('aria-controls')}
  if(node.matches(codeCopy)) {
    const label=caption(node)
    return label ? {type:'copy',label,success:!!node.querySelector('[data-copy-button-success-indicator]:not(.is-transparent)') || node.getAttribute('data-copy-state')==='success',disabled:node.disabled} : null
  }
  return null
}
const signature=p=>JSON.stringify([p.type,p.label,p.current,p.active,p.success,p.expanded,p.controls,p.disabled,p.rows?.map(row=>[row.label,row.href])])

export function createLearn({makeScope}){
  const current=shallowRef([])
  const entries=new Map()
  function clear(entry){
    entry.observer?.disconnect()
    entry.resize?.disconnect()
    entry.events?.abort()
    entry.node.removeAttribute(SOURCE)
    const focus=entry.shadow.activeElement
    entry.host.remove()
    if(focus && entry.node.isConnected)(entry.state.value.rows?.[0]?.anchor||entry.node).focus({preventScroll:true})
    entries.delete(entry.node)
  }
  function mountAnchor(entry){
    const {node,host}=entry
    const stateTarget=entry.state.value.type==='branch'?node.parentElement:node
    const events=entry.events=new AbortController()
    host.inert=true
    host.setAttribute('aria-hidden','true')
    function state() {
      host.toggleAttribute('data-wow-learn-hover',node.matches(':hover'))
      host.toggleAttribute('data-wow-learn-keyboard',stateTarget.matches(':focus-visible'))
    }
    entry.place=()=>{
      const offset=node.offsetParent
      const valid=!!offset && node.offsetWidth>0 && node.offsetHeight>0 &&
        (host.hidden||host.offsetParent===offset) && getComputedStyle(node).visibility==='visible'
      if(!valid){node.removeAttribute(SOURCE);host.hidden=true;return}
      for(const [prop,value] of [['left',node.offsetLeft],['top',node.offsetTop],['width',node.offsetWidth],['height',node.offsetHeight]]){
        if(host.style[prop]!==value+'px')host.style[prop]=value+'px'
      }
      host.hidden=false
      if(host.offsetParent!==offset){node.removeAttribute(SOURCE);host.hidden=true;return}
      if(node.getAttribute(SOURCE)!=='anchor')node.setAttribute(SOURCE,'anchor')
      state()
    }
    for(const type of ['pointerenter','pointerleave','focus','blur']){
      stateTarget.addEventListener(type,()=>requestAnimationFrame(state),{signal:events.signal})
    }
    const resize=entry.resize=new ResizeObserver(entry.place)
    resize.observe(node)
    resize.observe(node.parentElement)
    window.addEventListener('resize',entry.place,{signal:events.signal})
    entry.place()
  }
  function reset(){for(const entry of entries.values())clear(entry);current.value=[]}
  function sync(enabled){
    if(!enabled||location.hostname!=='learn.microsoft.com'){
      if(entries.size)reset()
      return
    }
    for(const entry of entries.values()){
      const next=entry.node.isConnected&&read(entry.node)
      if(!next||!entry.host.isConnected){clear(entry);continue}
      const old=entry.state.value
      entry.place?.()
      if(next.type==='copy')entry.host.toggleAttribute('data-wow-learn-succeeded',next.success)
      if(signature(next)!==signature(old)||next.rows?.some((row,i)=>row.anchor!==old.rows?.[i]?.anchor))entry.state.value=next
    }
    for(const node of document.querySelectorAll([pathSelector,codeCopy,tocToggle,outline,more,headerMenu,treeBranch].join(','))){
      if(entries.has(node)||!node.getClientRects().length)continue
      const plan=read(node)
      if(!plan)continue
      const root=makeScope(['path','outline'].includes(plan.type)?'div':'span')
      root.host.setAttribute(HOST,plan.type)
      root.host.addEventListener('click',event=>event.stopPropagation())
      if(anchored(plan.type))node.parentElement.append(root.host)
      else node.after(root.host)
      const entry={...root,node,state:shallowRef(plan)}
      if(anchored(plan.type))mountAnchor(entry)
      else node.setAttribute(SOURCE,'')
      entry.refresh=()=>{
        const next=read(node)
        if(next?.type==='copy')entry.host.toggleAttribute('data-wow-learn-succeeded',next.success)
        if(next&&signature(next)!==signature(entry.state.value))entry.state.value=next
      }
      if(!['path','outline'].includes(plan.type)){
        entry.observer=new MutationObserver(entry.refresh)
        if(plan.type==='branch')entry.observer.observe(node.parentElement,{attributes:true,attributeFilter:['aria-expanded']})
        entry.observer.observe(node,{subtree:true,childList:true,characterData:true,attributes:true,
          attributeFilter:['class','data-copy-state','aria-expanded','aria-label','disabled']})
      }
      entries.set(node,entry)
      entry.refresh()
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length||next.some((entry,i)=>entry!==current.value[i]))current.value=next
  }
  function render(Teleport) {
    return current.value.map(entry=>{
      const p=entry.state.value
      const invoke=()=>{if(entry.node.isConnected&&!entry.node.disabled){entry.node.click();entry.refresh()}}
      const component=p.type==='path'?h(BreadcrumbBar,{
        ItemsSource:[...p.rows.map(row=>row.label),p.current],Width:'100%',HorizontalAlignment:'Stretch',
        onItemClicked:(_sender,args)=>{
          const row=entry.state.value.rows[(args??_sender)?.Index]
          if(row?.anchor.isConnected)row.anchor.click()
        }
      }):p.type==='outline'?h(NavigationView,{
        MenuItems:p.items,SelectedItem:p.active,PaneDisplayMode:'Left',IsPaneOpen:true,IsPaneToggleButtonVisible:false,
        IsBackButtonVisible:'Collapsed',IsSettingsVisible:false,AlwaysShowHeader:false,'aria-label':p.label,
        onItemInvoked:(_sender,args)=>{
          const row=entry.state.value.rows.find(row=>row.tag===(args??_sender)?.InvokedItemContainer?.Tag)
          if(row?.anchor.isConnected)row.anchor.click()
        }
      }):anchored(p.type)?h(Button,{Style:'SubtleButtonStyle',IsEnabled:!p.disabled,IsTabStop:false,Padding:0},{
        default:()=>{
          const label=h('span',{class:'wow-learn-native-label'},p.label)
          const glyph=p.type==='branch'?(p.expanded?'\uE70D':'\uE76C'):(p.expanded?'\uE70E':'\uE70D')
          const icon=h(FontIcon,{Glyph:glyph,FontSize:10})
          return h('span',{class:'wow-learn-native-anchor'},p.type==='branch'?[icon,label]:[label,icon])
        }
      }):h(Button,{
        Style:'SubtleButtonStyle',Padding:0,
        'aria-label':p.label,'aria-expanded':p.expanded,'aria-controls':p.controls,
        IsEnabled:!p.disabled,onClick:invoke
      },{default:()=>p.type==='more'?p.label:p.type==='toc'?h(FontIcon,{key:p.expanded?'expanded':'collapsed',Glyph:p.expanded?'\uE8A0':'\uE700',FontSize:16,'aria-hidden':'true'}):
        h('span',{class:'wow-learn-copy'},[
          h(FontIcon,{class:'wow-learn-copy-glyph',Glyph:'\uE8C8',FontSize:14,'aria-hidden':'true'}),
          h(FontIcon,{class:'wow-learn-copy-ok',Glyph:'\uE73E',FontSize:14,'aria-hidden':'true'}),
          p.label
        ])})
      return h(Teleport,{key:entry.host,to:entry.mount},[component])
    })
  }
  return {current,sync,reset,render}
}
