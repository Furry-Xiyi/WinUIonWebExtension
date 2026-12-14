import { h, shallowRef, nextTick } from 'vue'
import { TreeView } from 'winuionweb'

const selector='nav > ul[role=tree][class*="prc-TreeView-TreeViewRoot"],nav > ul[role=tree][data-tree-entry-type=root],#wiki-pages-toc > ul[data-filterable-for="wiki-pages-filter"]'
const hostAttr='data-wow-github-tree'
const originalAttr='data-wow-github-tree-original'
export const githubTreeCss='[data-wow-github-tree-original]{position:absolute!important;visibility:hidden!important;pointer-events:none!important}[data-wow-wiki-row]{position:absolute!important;visibility:hidden!important;pointer-events:none!important}[data-wow-github-tree]{width:100%;min-width:0;box-sizing:border-box}'
export const githubTreeShadowCss=':host([data-wow-github-tree]) :is(.win-tree,.win-tree-content,.win-tree-viewport){width:100%;max-width:100%;min-width:0;max-height:none;height:auto}:host([data-wow-github-tree]) .win-tree-item-content{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}:host([data-wow-github-tree]) [data-wow-tree-current]{background:var(--SubtleFillColorSecondaryBrush,rgba(127,127,127,.15))}'
export const isGithubTreeSource=el=>!!el.closest('['+originalAttr+'],#wiki-pages-toc > ul[data-filterable-for=wiki-pages-filter]')
const route=()=>/^\/[^/]+\/[^/]+\/(?:blob\/|tree\/|wiki(?:\/|$)|pull\/\d+\/files(?:\/|$))/.test(location.pathname)
function read(source){
  const byId=new Map()
  let bad=false
  function walk(list){
    return [...list.children].filter(e=>e.matches('li[role=treeitem]')).flatMap(el=>{
      const key=el.id
      const view=el.querySelector(':scope > div > .PRIVATE_TreeView-item-content')
      const label=view?.textContent.trim()
      if(!key||!label||byId.has(key)||byId.size>=600){bad=true;return []}
      const expansion=el.getAttribute('aria-expanded')
      const folder=expansion!==null
      const toggle=el.querySelector(':scope > div > .PRIVATE_TreeView-item-toggle')
      if(folder&&!toggle){bad=true;return []}
      const group=el.querySelector(':scope > ul[role=group]')
      const item={id:key,Content:label,IsExpanded:expansion==='true',HasUnrealizedChildren:folder,Children:[]}
      byId.set(key,{el,view,toggle,item,selected:el.getAttribute('aria-selected')==='true'||['page','true'].includes(el.getAttribute('aria-current'))})
      if(group)item.Children=walk(group)
      return [item]
    })
  }
  function wikiRows(){
    const base=location.pathname.match(/^\/[^/]+\/[^/]+\/wiki/)?.[0]
    if(!base)return []
    return [...source.children].filter(el=>el.matches('li.Box-row:not([hidden])')&&getComputedStyle(el).display!=='none').flatMap(el=>{
      const page=el.querySelector(':scope > .js-wiki-sidebar-page-container')
      const view=page?.querySelector(':scope > div > a[href]')
      if(!view&&el.classList.contains('wiki-more-pages-link'))return []
      if(!view||view.origin!==location.origin||(view.pathname!==base&&!view.pathname.startsWith(base+'/'))){bad=true;return []}
      const label=view.textContent.trim()
      if(!label||byId.size>=600||byId.has(view.pathname)){bad=true;return []}
      const toggle=page.querySelector(':scope > div > button.js-wiki-sidebar-toc-toggle-chevron-button[aria-controls]:not(.v-hidden)')
      const section=toggle&&document.getElementById(toggle.getAttribute('aria-controls'))
      const open=!!toggle&&toggle.getAttribute('aria-expanded')==='true'
      const item={id:view.pathname,Content:label,IsExpanded:open,HasUnrealizedChildren:!!toggle,Children:[]}
      byId.set(item.id,{el,view,toggle,item,level:1,selected:location.pathname===view.pathname&&!location.hash})
      if(open&&section&&page.contains(section))for(const link of section.querySelectorAll('a[href]')){
        if(link.origin!==location.origin||!link.hash)continue
        const id=link.pathname+link.hash
        if(byId.has(id))continue
        const child={id,Content:link.textContent.trim(),Children:[]}
        if(!child.Content)continue
        item.Children.push(child)
        byId.set(id,{el:link,view:link,item:child,selected:location.pathname===link.pathname&&location.hash===link.hash})
      }
      return [item]
    })
  }
  const diff=source.matches('[data-tree-entry-type=root]')
  function diffRows(list,path=[]){
    return [...list.children].filter(e=>e.matches('li[role=treeitem]:not([hidden])')&&getComputedStyle(e).display!=='none').flatMap(el=>{
      const folder=el.getAttribute('data-tree-entry-type')==='directory'
      const view=el.querySelector(folder?':scope > button.ActionList-content':':scope > a.ActionList-content[href^="#diff-"]')
      const text=view?.querySelector('.ActionList-item-label')?.textContent.trim()
      const group=el.querySelector(':scope > ul[role=group]')
      if(!view||!text||byId.size>=800){bad=true;return []}
      const key=folder?'dir:'+JSON.stringify([...path,text]):view.hash
      if(byId.has(key)){bad=true;return []}
      const open=folder&&view.getAttribute('aria-expanded')==='true'
      const item={id:key,Content:text,IsExpanded:open,HasUnrealizedChildren:folder,Children:[]}
      byId.set(key,{el,view,toggle:folder?view:null,item,selected:!folder&&location.hash===view.hash})
      if(open&&group)item.Children=diffRows(group,[...path,text])
      return [item]
    })
  }
  const wiki=source.matches('#wiki-pages-toc > ul')
  const rows=wiki?wikiRows():diff?diffRows(source):walk(source)
  if(bad||(!wiki&&!diff&&!rows.length))return null
  const sig=JSON.stringify([...byId].map(([id,row])=>[id,row.item.Content,row.item.IsExpanded,row.selected]))
  return {rows,byId,sig,wiki,diff}
}
export function createGithubTree({makeScope}){
  const current=shallowRef([])
  let entry=null
  const reset=()=>{
    if(!entry)return
    const item=entry
    const focused=!!item.shadow.activeElement
    entry=null
    item.observer.disconnect()
    item.visual.disconnect()
    window.removeEventListener('hashchange',item.refresh)
    item.source.removeAttribute(originalAttr)
    for(const row of item.source.querySelectorAll('[data-wow-wiki-row]'))row.removeAttribute('data-wow-wiki-row')
    item.source.inert=item.inert
    item.host.remove()
    if(focused&&item.source.isConnected)(item.source.querySelector('[role=treeitem][tabindex="0"]')||item.source.querySelector('[role=treeitem]'))?.focus({preventScroll:true})
    current.value=[]
  }
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'||!route()){reset();return}
    if(entry&&(!entry.source.isConnected||!entry.host.isConnected))reset()
    if(entry){entry.refresh();return}
    const source=[...document.querySelectorAll(selector)].find(e=>e.offsetWidth&&e.offsetHeight)
    if(!source)return
    const model=read(source)
    if(!model)return
    const scope=makeScope('div')
    scope.host.setAttribute(hostAttr,'')
    if(model.wiki)source.before(scope.host)
    else source.after(scope.host)
    const state=shallowRef(model)
    const item={...scope,source,inert:source.inert,state}
    item.mark=()=>{
      if(entry!==item)return
      const active=[...item.state.value.byId.values()].find(row=>row.selected)
      const level=active?.level||Number(active?.el.getAttribute('aria-level'))
      const same=active?[...item.mount.querySelectorAll('[role=treeitem]')].filter(node=>(!level||Number(node.getAttribute('aria-level'))===level)&&node.querySelector('.win-tree-item-content')?.textContent.trim()===active.item.Content):[]
      const current=same.length===1?same[0]:null
      for(const row of item.mount.querySelectorAll('[data-wow-tree-current]'))if(row!==current){row.removeAttribute('data-wow-tree-current');row.removeAttribute('aria-current')}
      if(current&&!current.hasAttribute('data-wow-tree-current')){current.setAttribute('data-wow-tree-current','');current.setAttribute('aria-current','page')}
    }
    item.refresh=()=>{
      if(entry!==item)return
      const next=read(source)
      if(!next){reset();return}
      if(next.sig!==state.value.sig){state.value=next;void nextTick(item.mark)}
      else if([...state.value.byId].some(([id,x])=>x.el!==next.byId.get(id)?.el))state.value=next
      item.mark()
    }
    window.addEventListener('hashchange',item.refresh)
    item.visual=new MutationObserver(item.mark)
    item.visual.observe(item.mount,{subtree:true,childList:true,characterData:true})
    item.observer=new MutationObserver(item.refresh)
    item.observer.observe(source,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-expanded','aria-selected','aria-current','hidden','style','class']})
    scope.host.addEventListener('click',ev=>ev.stopPropagation())
    entry=item
    current.value=[item]
  }
  function render(Teleport){
    return current.value.map(item=>{
      const model=item.state.value
      const resolve=node=>item.state.value.byId.get(node?.SourceItem?.id||node?.id)
      function toggle(node,open){
        const target=resolve(node)
        if(target?.toggle?.isConnected&&((model.diff||model.wiki?target.toggle:target.el).getAttribute('aria-expanded')==='true')!==open)target.toggle.click()
      }
      return h(Teleport,{key:item.host,to:item.mount},[h(TreeView,{
        RootNodes:model.rows,Width:'100%',Height:model.wiki?Math.min(530,Math.max(30,model.rows.length*34)):model.diff?Math.min(540,Math.max(32,item.source.scrollHeight)):Math.min(720,Math.max(240,item.source.scrollHeight)),SelectionMode:'None','aria-label':item.source.getAttribute('aria-label')||(model.wiki?'Wiki pages':'Files'),
        onExpanding:(_sender,args)=>toggle(args?.Node,true),
        onCollapsed:(_sender,args)=>toggle(args?.Node,false),
        onItemInvoked:(_sender,args)=>{
          const row=resolve(args?.InvokedItem)
          if(!row?.el.isConnected)return
          if(row.toggle&&!model.wiki)toggle(args.InvokedItem,(model.diff?row.toggle:row.el).getAttribute('aria-expanded')!=='true')
          else row.view.click()
        },
        ref:api=>{if(api)void nextTick(()=>{
          if(entry!==item||!item.mount.querySelector('[role=treeitem]'))return
          if(model.wiki){
            for(const row of item.source.querySelectorAll(':scope > li.Box-row:not(.wiki-more-pages-link)'))if(!row.hasAttribute('data-wow-wiki-row'))row.setAttribute('data-wow-wiki-row','')
          }else{
            item.source.setAttribute(originalAttr,'')
            item.source.inert=true
          }
          item.mark()
        })}
      })])
    })
  }
  return {current,sync,reset,render}
}
