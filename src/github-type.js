import { h, nextTick, shallowRef } from 'vue'
import { MenuFlyout } from 'winuionweb'
import { MenuFlyoutItem } from 'winuionweb/runtime'

const trigger='button[data-testid="type-switcher"][data-telemetry-action="search.type_filter.open_menu"]'
const menu='ul[data-testid="type-switcher-options"][role=menu]'
const clean=s=>String(s??'').trim().replace(/\s+/g,' ')
function read(list){
  const items=[...list.querySelectorAll('[role=menuitemradio][data-testid^="nav-item-"]')]
  if(items.length<2||items.length>24||list.querySelector('[role=menuitemcheckbox],form,input'))return null
  return items.map(node=>{
    const label=clean(node.querySelector('[data-component="ActionList.Item.Label"]')?.textContent)
    const count=clean(node.querySelector('[data-testid=resolved-count-label]')?.textContent)
    return {node,label,count,selected:node.getAttribute('aria-checked')==='true',key:node.getAttribute('aria-keyshortcuts'),disabled:node.getAttribute('aria-disabled')==='true'}
  }).filter(x=>x.label)
}
export function createGithubType({makeScope}){
  const scope=makeScope('div')
  scope.host.setAttribute('data-wow-github-type-flyout','')
  const value=shallowRef(null)
  let api=null,control=null
  const bypassed=new WeakSet()
  function finish(closeNative){
    const entry=value.value
    if(!entry)return
    value.value=null
    if(closeNative&&entry.button.isConnected&&entry.button.getAttribute('aria-expanded')==='true'){
      bypassed.add(entry.list)
      entry.button.click()
    }
  }
  function reset(){if(api?.IsOpen)api.Hide();finish(false);control?.abort();control=null;scope.host.remove()}
  function invoke(row){
    if(row.disabled||!value.value||location.href!==value.value.href)return
    const kind=row.node.dataset.testid?.replace(/^nav-item-/,'')
    if(!/^(?:code|repositories|issues|pullrequests|discussions|users|commits|packages|topics|wikis|marketplace|ai_resources)$/.test(kind||''))return
    const url=new URL(location.href)
    url.searchParams.set('type',kind)
    url.searchParams.delete('p')
    if(url.href!==location.href)location.assign(url.href)
  }
  function key(e){
    if(!value.value||!api?.IsOpen||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return
    if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();api.Hide();return}
    const row=value.value.items.find(x=>x.key===e.key)
    if(row){e.preventDefault();e.stopImmediatePropagation();invoke(row);api.Hide()}
  }
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'||location.pathname!=='/search'){if(control)reset();return}
    if(!scope.host.isConnected)document.body.append(scope.host)
    if(!control){control=new AbortController();document.addEventListener('keydown',key,{capture:true,signal:control.signal})}
    if(value.value){
      if(!value.value.button.isConnected||value.value.href!==location.href){
        if(api?.IsOpen)api.Hide()
        finish(false)
      }
      return
    }
    const button=document.querySelector(trigger)
    const list=document.querySelector(menu)
    if(!api||!button?.offsetWidth||button.getAttribute('aria-expanded')!=='true'||!list?.offsetWidth||bypassed.has(list))return
    if([...new URL(location.href).searchParams.keys()].some(k=>!['q','type','p'].includes(k)))return
    const items=read(list)
    if(!items?.length)return
    const entry={button,list,items,href:location.href}
    value.value=entry
    bypassed.add(list)
    button.click()
    void nextTick(()=>{
      if(value.value!==entry||!button.isConnected)return
      api.ShowAt(button)
      // The native picker has already closed; the WinUI menu owns focus.
    })
  }
  function render(Teleport){
    return h(Teleport,{to:scope.mount},[h(MenuFlyout,{Placement:'BottomEdgeAlignedLeft',ref:x=>{api=x},onClosed:()=>finish(true)},
      {default:()=>value.value?.items.map(row=>h(MenuFlyoutItem,{
        key:row.node.dataset.testid,Text:row.count?row.label+' '+row.count:row.label,
        Icon:row.selected?{Glyph:'\uE73E'}:undefined,IsEnabled:!row.disabled,KeyboardAcceleratorTextOverride:row.key||undefined,onClick:()=>invoke(row)
      }))||[]}
    )])
  }
  return {...scope,sync,reset,render}
}
