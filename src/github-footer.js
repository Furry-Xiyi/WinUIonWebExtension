import { h, shallowRef } from 'vue'
import { Button, HyperlinkButton } from 'winuionweb'
import { originalDashboardIcon } from './github-dashboard-menu.js'

const source='data-wow-github-footer-source'
const host='data-wow-github-footer'
const footer='footer,[role=contentinfo]'
const link='nav a[href],a.footer-octicon[href]'
const nativeButton='cookie-consent-link button[type=button],button[data-action*="cookie-consent-link#"]'
export const isGithubFooterSource=el=>el.hasAttribute(source)
export const githubFooterCss='['+source+']{display:none!important}['+host+']{display:inline-flex;vertical-align:middle;max-width:100%;min-width:0}'
export const githubFooterShadowCss=':host(['+host+']) .wow-bridge-scope{min-width:0;max-width:100%}:host(['+host+']) :is(.win-hyperlink-button,.win-btn){min-width:0;max-width:100%;white-space:normal;text-align:start}:host(['+host+']) :is(.win-hyperlink-content-presenter,.win-button-default-text){white-space:normal;overflow-wrap:anywhere}'

function read(node) {
  if(node.closest('[hidden],[inert],[aria-hidden=true],dialog,form'))return null
  const text=node.textContent.trim().replace(/\s+/g,' ')
  const label=node.getAttribute('aria-label')||text
  if(!label||label.length>180)return null
  const isLink=node instanceof HTMLAnchorElement
  if(isLink&&(!/^https?:$/.test(node.protocol)||node.username||node.password||node.matches('[download],[aria-haspopup],[data-method],[data-turbo-method]')))return null
  if(!isLink&&node.disabled)return null
  const icon=!text&&isLink&&node.matches('.footer-octicon')
  return {label,text,icon,isLink,href:isLink?node.href:'',target:isLink?node.target||'_self':'',rel:isLink?node.rel:''}
}

function cookieOpen(){
  const owner=document.querySelector('ghcc-consent')
  const panel=(owner?.shadowRoot||owner)?.querySelector('#wcpCookiePreferenceCtrl [role=dialog], [role=dialog][aria-modal=true]')
  return !!panel?.getClientRects().length
}

export function createGithubFooter({makeScope}){
  const current=shallowRef([])
  const entries=new Map()
  let stopCookieOpen
  function clear(node,entry){
    const focus=!!entry.shadow.activeElement
    node.removeAttribute(source)
    entry.host.remove()
    entries.delete(node)
    if(focus&&node.isConnected)node.focus({preventScroll:true})
  }
  function openCookie(sourceButton){
    if(!sourceButton.isConnected||sourceButton.disabled)return
    stopCookieOpen?.()
    const controller=new AbortController()
    let frame=0
    const observer=new MutationObserver(()=>{if(cookieOpen())stop()})
    const stop=()=>{
      controller.abort()
      observer.disconnect()
      if(frame)cancelAnimationFrame(frame)
      if(stopCookieOpen===stop)stopCookieOpen=null
    }
    stopCookieOpen=stop
    document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()},{capture:true,signal:controller.signal})
    document.addEventListener('pointerdown',stop,{capture:true,signal:controller.signal})
    const owner=document.querySelector('ghcc-consent')
    if(owner)observer.observe(owner.shadowRoot||owner,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-hidden','style','class']})
    const activate=()=>{
      if(controller.signal.aborted)return
      if(cookieOpen()||!sourceButton.isConnected){stop();return}
      sourceButton.click()
      if(cookieOpen())stop()
    }
    // Retry ignored opening clicks while the lazy provider starts, never any preference action.
    const start=performance.now()
    const attempts=[400,1200,2400]
    const retry=now=>{
      frame=0
      if(controller.signal.aborted)return
      if(!sourceButton.isConnected||cookieOpen()||now-start>=3200){stop();return}
      if(attempts.length&&now-start>=attempts[0]){attempts.shift();activate()}
      if(!controller.signal.aborted)frame=requestAnimationFrame(retry)
    }
    activate()
    if(!controller.signal.aborted)frame=requestAnimationFrame(retry)
  }
  function reset(){
    stopCookieOpen?.()
    for(const [node,entry] of entries)clear(node,entry)
    current.value=[]
  }
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){if(entries.size)reset();return}
    let changed=false
    for(const [node,entry] of entries){
      const model=node.isConnected&&node.closest(footer)&&read(node)
      if(!model||!entry.host.isConnected){clear(node,entry);changed=true;continue}
      if(Object.keys(model).some(key=>model[key]!==entry.model.value[key]))entry.model.value=model
    }
    for(const container of document.querySelectorAll(footer)){
      for(const node of container.querySelectorAll(link+','+nativeButton)){
        if(entries.has(node)||entries.size>=96||node.closest(footer)!==container||!node.getClientRects().length)continue
        const model=read(node)
        if(!model)continue
        const scope=makeScope('span')
        scope.host.setAttribute(host,model.isLink?'link':'button')
        const font=parseFloat(getComputedStyle(node).fontSize)||12
        const restore=node===document.activeElement
        node.after(scope.host)
        node.setAttribute(source,'')
        entries.set(node,{...scope,node,font,model:shallowRef(model),restore})
        changed=true
      }
    }
    if(changed)current.value=[...entries.values()]
  }
  function render(Teleport){
    return current.value.map(entry=>{
      const p=entry.model.value
      const common={FontSize:entry.font,HorizontalContentAlignment:'Left',VerticalContentAlignment:'Center','aria-label':p.label,ref:api=>{
        if(!api||!entry.restore)return
        entry.restore=false
        queueMicrotask(()=>entry.shadow.querySelector('.win-hyperlink-button,.win-btn')?.focus({preventScroll:true}))
      }}
      const item=p.isLink?h(HyperlinkButton,{...common,Content:p.icon?undefined:p.text,NavigateUri:p.href,TargetName:p.target,rel:p.rel,Padding:'2,2'},
        p.icon?{default:()=>originalDashboardIcon(entry.node)}:undefined):
        h(Button,{...common,Content:p.text,Style:'SubtleButtonStyle',Padding:'4,2',
          onClick:()=>openCookie(entry.node)})
      return h(Teleport,{key:entry.host,to:entry.mount},[item])
    })
  }
  return {current,sync,reset,render}
}
