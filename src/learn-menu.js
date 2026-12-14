import { h, nextTick, shallowRef } from 'vue'
import { MenuFlyout } from 'winuionweb'
import { MenuFlyoutItem } from 'winuionweb/runtime'

const SOURCE='data-wow-learn-menu-native'
const triggers='nav.site-header-nav[data-bi-name=secondary-nav] button.dropdown-trigger[aria-controls]'
export const learnMenuCss='['+SOURCE+']{display:none!important}'
function menuFor(btn){
  const menu=document.getElementById(btn.getAttribute('aria-controls'))
  if(!menu?.matches('ul.dropdown-menu')||menu.parentElement!==btn.parentElement)return null
  const children=[...menu.children]
  if(!children.length||children.length>36)return null
  const items=[]
  for(const li of children){
    if(li.matches('[hidden]')||li.querySelector(':scope > button,ul,form'))return null
    const a=li.querySelector(':scope > a[href][data-bi-name]')
    if(!a)return null
    const text=a.textContent.trim().replace(/\s+/g,' ')
    if(!text||!['https:','http:'].includes(a.protocol)||a.hasAttribute('download'))return null
    items.push({a,text})
  }
  return {btn,menu,items}
}
export function createLearnMenu({makeScope}){
  const scope=makeScope('div')
  scope.host.setAttribute('data-wow-learn-menuflyout','')
  const active=shallowRef(null)
  let flyout=null,listener=null
  let lastDismiss=0,lastTrigger=null
  function closed(){
    const entry=active.value
    if(!entry)return
    active.value=null
    entry.menu.removeAttribute(SOURCE)
    if(entry.previous===null)entry.btn.removeAttribute('aria-expanded')
    else entry.btn.setAttribute('aria-expanded',entry.previous)
    lastDismiss=performance.now()
    lastTrigger=entry.btn
  }
  function close(){
    if(flyout?.IsOpen)flyout.Hide()
    else closed()
  }
  function openFrom(event){
    const target=event.composedPath().find(x=>x instanceof Element&&x.matches(triggers))
    if(!target||!flyout||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return
    const keyboard=event.type==='keydown'
    if(keyboard?event.repeat||!['Enter',' ','ArrowDown'].includes(event.key):event.button!==0)return
    if(active.value?.btn===target){
      event.preventDefault();event.stopImmediatePropagation();close();return
    }
    if(!keyboard&&lastTrigger===target&&performance.now()-lastDismiss<170){
      event.preventDefault();event.stopImmediatePropagation();return
    }
    const plan=menuFor(target)
    if(!plan||target.getAttribute('aria-expanded')==='true')return
    event.preventDefault();event.stopImmediatePropagation()
    if(active.value)close()
    const entry={...plan,previous:target.getAttribute('aria-expanded')}
    active.value=entry
    entry.menu.setAttribute(SOURCE,'')
    target.setAttribute('aria-expanded','true')
    void nextTick(()=>{
      if(active.value===entry&&target.isConnected)flyout.ShowAt(target)
      else if(active.value===entry)closed()
    })
  }
  function sync(enabled){
    if(!enabled||location.hostname!=='learn.microsoft.com'){if(listener)reset();return}
    if(!scope.host.isConnected)document.body.append(scope.host)
    if(!listener){
      listener=new AbortController()
      document.addEventListener('click',openFrom,{capture:true,signal:listener.signal})
      document.addEventListener('keydown',openFrom,{capture:true,signal:listener.signal})
    }
    if(active.value&&!active.value.btn.isConnected)close()
  }
  function reset(){
    listener?.abort();listener=null
    close();closed()
    scope.host.remove()
  }
  function render(Teleport){
    return h(Teleport,{to:scope.mount},[h(MenuFlyout,{
      Placement:'BottomEdgeAlignedLeft',ref:api=>{flyout=api},onClosed:closed
    },{default:()=>active.value?.items.map(({a,text})=>h(MenuFlyoutItem,{
      key:a.href,Text:text,
      onClick:()=>{if(a.isConnected)a.click()}
    }))||[]})])
  }
  return {...scope,sync,reset,render}
}
