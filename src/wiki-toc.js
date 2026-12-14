import { h, shallowRef } from 'vue'
import { Button, FontIcon, HyperlinkButton } from 'winuionweb'

const HOST='data-wow-wiki-toc'
const SOURCE='data-wow-wiki-toc-source'
const selector='#vector-toc :is(a.vector-toc-link[href^="#"],button.vector-toc-toggle[aria-controls])'
export const wikiTocCss=[
  '['+SOURCE+']{opacity:0!important}',
  '['+SOURCE+'=link]{pointer-events:none!important}',
  '['+HOST+'=toggle]{pointer-events:none}',
  'button['+SOURCE+'=toggle]:hover ~ ['+HOST+'=toggle]{--wow-wiki-hover:rgba(127,127,127,.12)}',
  'button['+SOURCE+'=toggle]:focus-visible ~ ['+HOST+'=toggle]{--wow-wiki-focus:2px solid currentColor}',
  '['+HOST+']{position:absolute;box-sizing:border-box;max-width:100%}',
  '['+HOST+'][hidden]{display:none!important}',
  '@media print{['+HOST+']{display:none!important}['+SOURCE+']{opacity:1!important}}'
].join('')
export const wikiTocShadowCss=[
  ':host(['+HOST+']) :is(.wow-bridge-scope,.win-btn,.win-hyperlink-button,.win-button-content-presenter){height:100%;width:100%;min-height:0;min-width:0;max-width:100%;margin:0;box-sizing:border-box}',
  ':host(['+HOST+'=toggle]) .win-btn{background:var(--wow-wiki-hover,transparent);outline:var(--wow-wiki-focus,none);outline-offset:-2px}',
  ':host(['+HOST+'=link]) .win-hyperlink-button{justify-content:flex-start;text-align:start;white-space:normal;overflow-wrap:anywhere;font-size:var(--wow-wiki-toc-font,13px);line-height:var(--wow-wiki-toc-line,1.35);font-weight:var(--wow-wiki-toc-weight,400);padding-inline:3px!important}',
  ':host(['+HOST+'=link]) .win-hyperlink-button :is(.win-button-content-presenter,.win-hyperlink-button-content){white-space:normal;text-overflow:clip;align-items:center;justify-content:flex-start}'
].join('')
function plan(node){
  if(node instanceof HTMLAnchorElement){
    const href=new URL(node.href)
    if(href.origin!==location.origin||href.pathname!==location.pathname||href.search!==location.search)return null
    const label=[...node.querySelector('.vector-toc-text')?.children??[]].map(x=>x.textContent.trim()).filter(Boolean)
    const text=label.join(' ') || node.textContent.replace(/\s+/g,' ').trim()
    if(!text)return null
    const selected=node.getAttribute('aria-current')==='location'||node.parentElement.classList.contains('vector-toc-list-item-active')
    return {type:'link',href:href.href,label:text,selected}
  }
  const controls=node.getAttribute('aria-controls')
  if(!document.getElementById(controls))return null
  const label=node.getAttribute('aria-label')||node.textContent.trim()
  const expanded=node.getAttribute('aria-expanded')==='true'||node.parentElement.classList.contains('vector-toc-list-item-expanded')
  return label?{type:'toggle',controls,label,expanded}:null
}
export function createWikiToc({makeScope,onWiki}){
  const current=shallowRef([])
  const entries=new Map()
  let listener=null
  const tracked=new Map()
  const resize=new ResizeObserver(records=>{
    for(const {target} of records)tracked.get(target)?.forEach(entry=>entry.update())
  })
  function track(el,entry){
    if(!tracked.has(el)){tracked.set(el,new Set());resize.observe(el)}
    tracked.get(el).add(entry)
  }
  function untrack(el,entry){
    const list=tracked.get(el)
    if(list?.delete(entry)&&!list.size){tracked.delete(el);resize.unobserve(el)}
  }
  function showNative(entry){
    const {node,host}=entry
    if(node.hasAttribute(SOURCE)){
      node.removeAttribute(SOURCE)
      node.inert=entry.oldInert
      if(entry.shadow.activeElement&&node.isConnected)node.focus({preventScroll:true})
    }
    host.hidden=true
  }
  function remove(entry){
    showNative(entry)
    untrack(entry.node,entry)
    untrack(entry.parent,entry)
    entry.host.remove()
    entries.delete(entry.node)
  }
  function reset(){
    listener?.abort();listener=null
    for(const entry of entries.values())remove(entry)
    current.value=[]
  }
  function sync(enabled){
    if(!enabled||!onWiki()){if(entries.size)reset();return}
    for(const entry of entries.values()){
      if(!entry.node.isConnected||!entry.host.isConnected||entry.node.parentElement!==entry.parent||!entry.node.matches(selector))remove(entry)
      else entry.update()
    }
    const found=document.querySelectorAll(selector)
    if(!found.length)return
    if(!listener){
      listener=new AbortController()
      window.addEventListener('resize',()=>entries.forEach(entry=>entry.update()),{signal:listener.signal})
      window.addEventListener('hashchange',()=>entries.forEach(entry=>entry.update()),{signal:listener.signal})
    }
    for(const node of found){
      if(entries.has(node)||entries.size>=160||!node.getClientRects().length)continue
      const initial=plan(node)
      if(!initial)continue
      const parent=node.parentElement
      const scope=makeScope('span')
      const {host,mount}=scope
      host.hidden=true
      host.setAttribute(HOST,initial.type)
      if(initial.type==='toggle'){host.inert=true;host.setAttribute('aria-hidden','true')}
      host.addEventListener('click',event=>event.stopPropagation())
      parent.append(host)
      const entry={...scope,node,parent,state:shallowRef(initial),oldInert:node.inert}
      entry.update=()=>{
        const value=plan(node)
        const offset=node.offsetParent
        if(!value||!offset||!node.offsetWidth||!node.offsetHeight||!mount.firstElementChild||
          getComputedStyle(node).visibility!=='visible'){
          showNative(entry);return
        }
        const before=entry.state.value
        if(Object.keys(value).some(k=>value[k]!==before[k]))entry.state.value=value
        for(const [key,value] of [['left',node.offsetLeft],['top',node.offsetTop],['width',node.offsetWidth],['height',node.offsetHeight]]){
          const px=value+'px'
          if(host.style[key]!==px)host.style[key]=px
        }
        host.hidden=false
        if(host.offsetParent!==offset){showNative(entry);return}
        if(value.type==='link'){
          const native=getComputedStyle(node.querySelector('.vector-toc-text')||node)
          for(const [key,v] of [['font',native.fontSize],['line',native.lineHeight],['weight',native.fontWeight]]){
            const prop='--wow-wiki-toc-'+key
            if(host.style.getPropertyValue(prop)!==v)host.style.setProperty(prop,v)
          }
        }
        if(!node.hasAttribute(SOURCE)){
          const focused=document.activeElement===node
          if(value.type==='link')node.inert=true
          node.setAttribute(SOURCE,value.type)
          if(focused&&value.type==='link')mount.firstElementChild.focus({preventScroll:true})
        }
      }
      entries.set(node,entry)
      track(node,entry);track(parent,entry)
    }
    const list=[...entries.values()]
    if(list.length!==current.value.length||list.some((x,i)=>x!==current.value[i]))current.value=list
  }
  function render(Teleport){
    return current.value.map(entry=>{
      const p=entry.state.value
      const mount=api=>{if(api)queueMicrotask(entry.update)}
      const invoke=()=>{if(entry.node.isConnected)entry.node.click()}
      const control=p.type==='link'?h(HyperlinkButton,{
        ref:mount,Content:p.label,NavigateUri:p.href,Padding:0,
        HorizontalContentAlignment:'Left','aria-current':p.selected?'location':undefined,
        onClick:(_sender,args)=>{
          const e=args?.OriginalEvent
          if(!e||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
          args.Handled=true
          invoke()
        }
      }):h(Button,{
        ref:mount,Padding:0,Style:'SubtleButtonStyle','aria-label':p.label,
        'aria-expanded':p.expanded,IsTabStop:false
      },{default:()=>h(FontIcon,{Glyph:p.expanded?'\uE70D':'\uE76C',FontSize:12,'aria-hidden':'true'})})
      return h(Teleport,{key:entry.host,to:entry.mount},[control])
    })
  }
  return {current,sync,reset,render}
}
