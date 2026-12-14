import { h, shallowRef } from 'vue'
import { Button, DropDownButton, FontIcon, HyperlinkButton } from 'winuionweb'

const SOURCE='data-wow-header-original'
const HOST='data-wow-header-winui'
const github=[
  'button[data-analytics-event*="searchbar_input_global_navbar"][aria-haspopup=dialog]',
  'button[data-telemetry-action="global.marketing_navigation.toggle_dropdown"][aria-controls]',
  'button[data-telemetry-action="global.marketing_header.toggle_menu"]',
  'button[data-telemetry-action="global.marketing_header.open_appearance_settings"]',
  'button[data-telemetry-action="code_view.ref_selector.open"]',
  'button[data-telemetry-action="repo.overview.open_outline_menu"]',
  'header a[data-analytics-event*="navbar"]:is([href="/pricing"],[href="/login"],[href="/signup"])'
].join(',')
const learn=[
  'header button[data-search-expander-trigger-open]',
  'header button[data-search-expander-trigger-close]',
  'header button[data-bi-name="site-header-open-mobile-menu"]',
  '.site-header-panel-links > li > a[data-bi-name][href]',
  'nav.site-header-nav[data-bi-name=secondary-nav] .dropdown-menu > li > a[data-bi-name][href]'
].join(',')
const siteSelector=()=>location.hostname==='github.com'?github:location.hostname==='learn.microsoft.com'?learn:''
export const isSiteHeaderSource=el=>!!siteSelector()&&el.matches(siteSelector())
export const siteHeaderCss=[
  '['+SOURCE+']{opacity:0!important}',
  '['+HOST+']{position:absolute;pointer-events:none;box-sizing:border-box}',
  '['+HOST+'][hidden]{display:none!important}',
  '['+SOURCE+']:hover ~ ['+HOST+']{--wow-head-hover:rgba(127,127,127,.12)}',
  '['+SOURCE+']:focus-visible ~ ['+HOST+']{--wow-head-focus:2px solid currentColor}',
  '@media (forced-colors:active),print{['+SOURCE+']{opacity:1!important}['+HOST+']{visibility:hidden!important}}'
].join('')
export const siteHeaderShadowCss=[
  ':host(['+HOST+']) :is(.wow-bridge-scope,.win-btn,.win-hyperlink-button,.win-button-content-presenter){width:100%;height:100%;min-height:0;min-width:0;box-sizing:border-box;margin:0}',
  ':host(['+HOST+']) :is(.win-btn,.win-hyperlink-button){background:var(--wow-head-hover,transparent);outline:var(--wow-head-focus,none);outline-offset:-2px}',
  ':host(['+HOST+']) .win-button-content-presenter{padding:0 6px!important}',
  ':host(['+HOST+'=link]) .win-hyperlink-button{justify-content:start;padding-inline:7px!important;text-align:start;white-space:normal;overflow-wrap:anywhere}',
  '.wow-head-copy{display:flex;justify-content:center;align-items:center;gap:6px;min-width:0;width:100%;white-space:nowrap}',
  '.wow-head-text{min-width:0;overflow:hidden;text-overflow:ellipsis}',
  '.wow-head-shortcut{margin-inline-start:auto;border:1px solid currentColor;border-radius:3px;padding:0 4px;opacity:.65;font:inherit}',
  ':host(['+HOST+'=search]) .wow-head-copy{justify-content:flex-start}',
  ':host(['+HOST+'=search][data-wow-head-narrow]) .wow-head-copy{justify-content:center}',
  ':host([data-wow-head-narrow]) :is(.wow-head-shortcut,.wow-head-text){display:none}'
].join('')
const clean=s=>String(s??'').trim().replace(/\s+/g,' ')
function read(node){
  const action=node.getAttribute('data-telemetry-action')||''
  const nativeExpanded=node.getAttribute('aria-expanded')
  if(node instanceof HTMLAnchorElement){
    if(!['https:','http:'].includes(node.protocol)||node.hasAttribute('download'))return null
    const caption=clean(node.textContent)
    if(!caption||node.querySelector('img,picture'))return null
    return {type:'link',caption,href:node.href}
  }
  if(action==='code_view.ref_selector.open'||action==='repo.overview.open_outline_menu'){
    const caption=clean(node.querySelector('[data-component=buttonContent]')?.textContent||node.textContent)
    return caption?{type:'dropButton',caption,glyph:action.startsWith('code_view')?'\uE8AD':undefined}:null
  }
  if(action.endsWith('.toggle_dropdown'))return {type:'dropdown',caption:clean(node.textContent),glyph:nativeExpanded==='true'?'\uE70E':'\uE70D'}
  if(action.endsWith('.open_appearance_settings'))return {type:'icon',glyph:'\uE706'}
  if(action.endsWith('.toggle_menu')||node.getAttribute('data-bi-name')==='site-header-open-mobile-menu')return {type:'icon',glyph:nativeExpanded==='true'?'\uE711':'\uE700'}
  if(node.hasAttribute('data-search-expander-trigger-close'))return {type:'icon',glyph:'\uE711'}
  if(node.hasAttribute('data-search-expander-trigger-open'))return {type:'icon',glyph:'\uE721'}
  if(node.getAttribute('data-analytics-event')?.includes('searchbar_input_global_navbar')){
    const label=node.querySelector('[class*="label__"]')
    return {type:'search',caption:clean(label?.textContent||node.textContent.replace(/\/\s*$/,'')),glyph:'\uE721',shortcut:clean(node.querySelector('kbd')?.textContent)}
  }
  return null
}
export function createSiteHeader({makeScope}){
  const current=shallowRef([])
  const entries=new Map()
  let controller=null,observers=null
  const tracked=new Map()
  const resize=new ResizeObserver(changes=>{
    for(const {target} of changes)tracked.get(target)?.forEach(entry=>entry.update())
  })
  function track(el,entry){
    if(!tracked.has(el)){tracked.set(el,new Set());resize.observe(el)}
    tracked.get(el).add(entry)
  }
  function untrack(el,entry){
    const set=tracked.get(el)
    if(set?.delete(entry)&&!set.size){tracked.delete(el);resize.unobserve(el)}
  }
  function hide(entry){
    entry.node.removeAttribute(SOURCE)
    entry.host.hidden=true
  }
  function clear(entry){
    hide(entry)
    untrack(entry.node,entry);untrack(entry.parent,entry)
    entry.host.remove()
    entries.delete(entry.node)
  }
  function reset(){
    for(const entry of entries.values())clear(entry)
    controller?.abort();controller=null
    observers?.disconnect();observers=null
    current.value=[]
  }
  function sync(enabled){
    const selector=siteSelector()
    if(!enabled||!selector){if(entries.size)reset();return}
    for(const entry of entries.values()){
      if(!entry.node.isConnected||!entry.host.isConnected||entry.node.parentElement!==entry.parent||!entry.node.matches(selector))clear(entry)
      else entry.update()
    }
    if(!controller){
      controller=new AbortController()
      window.addEventListener('resize',()=>entries.forEach(entry=>entry.update()),{signal:controller.signal})
      observers=new MutationObserver(changes=>changes.forEach(({target})=>entries.get(target)?.update()))
    }
    for(const node of document.querySelectorAll(selector)){
      if(entries.has(node)||entries.size>=100||!node.getClientRects().length)continue
      const plan=read(node)
      if(!plan)continue
      const scope=makeScope('span'),{host,mount}=scope
      const parent=node.parentElement
      host.hidden=true
      host.inert=true
      host.setAttribute('aria-hidden','true')
      host.setAttribute(HOST,plan.type)
      parent.append(host)
      const entry={...scope,node,parent,state:shallowRef(plan)}
      entry.update=()=>{
        const next=read(node)
        const rect=node.getBoundingClientRect()
        const offset=node.offsetParent
        if(!next||!offset||!node.offsetWidth||!node.offsetHeight||!mount.firstElementChild||getComputedStyle(node).visibility!=='visible'){
          hide(entry);return
        }
        const old=entry.state.value
        if(Object.keys(next).some(k=>old[k]!==next[k]))entry.state.value=next
        for(const [key,value] of [['left',node.offsetLeft],['top',node.offsetTop],['width',rect.width],['height',rect.height]]){
          const v=value+'px'
          if(host.style[key]!==v)host.style[key]=v
        }
        host.hidden=false
        if(host.offsetParent!==offset){hide(entry);return}
        host.toggleAttribute('data-wow-head-narrow',next.type==='search'&&rect.width<75)
        if(!node.hasAttribute(SOURCE))node.setAttribute(SOURCE,'')
      }
      entries.set(node,entry)
      track(node,entry);track(parent,entry)
      observers.observe(node,{attributes:true,attributeFilter:['aria-expanded','aria-pressed','class','hidden']})
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length||next.some((entry,i)=>entry!==current.value[i]))current.value=next
  }
  function render(Teleport){
    return current.value.map(entry=>{
      const p=entry.state.value
      const ref=api=>{if(api)queueMicrotask(entry.update)}
      const control=p.type==='link'?h(HyperlinkButton,{
        ref,Content:p.caption,NavigateUri:p.href,Padding:0,IsTabStop:false,HorizontalContentAlignment:'Left',
        Foreground:'{ThemeResource TextFillColorPrimaryBrush}'
      }):p.type==='dropButton'?h(DropDownButton,{ref,IsTabStop:false,Padding:0},{
        default:()=>h('span',{class:'wow-head-copy'},[
          p.glyph?h(FontIcon,{Glyph:p.glyph,FontSize:14}):null,
          h('span',{class:'wow-head-text'},p.caption)
        ])
      }):h(Button,{ref,Style:'SubtleButtonStyle',Padding:0,IsTabStop:false},{
        default:()=>{
          const label=p.caption?h('span',{class:'wow-head-text'},p.caption):null
          const glyph=p.glyph?h(FontIcon,{Glyph:p.glyph,FontSize:p.type==='dropdown'?11:16}):null
          const key=p.shortcut?h('kbd',{class:'wow-head-shortcut'},p.shortcut):null
          return h('span',{class:'wow-head-copy'},p.type==='dropdown'?[label,glyph]:[glyph,label,key])
        }
      })
      return h(Teleport,{key:entry.host,to:entry.mount},[control])
    })
  }
  return {current,sync,reset,render}
}
