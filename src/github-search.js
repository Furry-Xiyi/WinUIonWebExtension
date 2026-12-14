import { h, nextTick, shallowRef } from 'vue'
import { prepareQuickSearch, startQuickSearch, quickSearchBody, quickSearchCss, quickSearchShadowCss } from './github-quick-search.js'
import { ContentDialog } from 'winuionweb'
import { isDashboardPage, sharedGithubHeader, dashboardKind, dashboardNavigation } from './github-dashboard.js'

const HOST='data-wow-github-search-dialog'
const FOOTER='data-wow-github-search-commands'
const SOURCE='data-wow-github-original-dialog'
const inputSelector='[role=dialog][data-component=Dialog] input[role=combobox][aria-controls]'
const repoSearchTrigger='nav[data-testid=dashboard-repositories] button[data-testid=dynamic-side-panel-items-search-button]'
const filterSelector='[role=dialog][data-component=AnchoredOverlay]'
export const githubSearchCss=[
  quickSearchCss,
  '['+HOST+'=search] ['+FOOTER+']{display:none!important}',
  '['+SOURCE+']{background:transparent!important;border-color:transparent!important;box-shadow:none!important;overflow:visible!important}',
  '['+HOST+']{display:block;min-width:0;max-width:100%;width:100%}',
  '#dashboard-preview-feedback-dialog['+SOURCE+'] > .Overlay-header{display:none!important}',
  ':is(['+SOURCE+'=dashboard-drawer],['+SOURCE+'=dashboard-account]){background:none!important;border:0!important;box-shadow:none!important;padding:0!important;overflow:visible!important}',
  '['+SOURCE+'=dashboard-drawer]{position:fixed!important;inset-block:0!important;inset-inline:0 auto!important;margin:0!important;width:var(--wow-nav-drawer-width,320px);max-width:calc(100vw - 12px);height:100dvh!important;max-height:100dvh!important}'
].join('')
export const githubSearchShadowCss=[
  ':host(['+HOST+'=search]) .content-dialog{border-width:var(--ContentDialogBorderWidth);border-radius:var(--OverlayCornerRadius);overflow:hidden}',
  ':host(['+HOST+'=search]) .content-dialog-content-grid{border-width:var(--ContentDialogSeparatorThickness)}',
  ':host(['+HOST+'=search]) .content-dialog-command-space{padding:min(3vw,var(--ContentDialogPadding))!important}',
  ':host(['+HOST+'=search]) .content-dialog-button .win-button-default-text{white-space:normal;overflow-wrap:anywhere;text-align:center}',
  '@media(max-width:550px){:host(['+HOST+'=search]) .content-dialog-button .win-button-content-presenter{padding-inline:3px!important}}',
  ':host(['+HOST+']) .content-dialog-in-place{position:relative;inset:auto;width:100%;min-width:0;max-width:100%;min-height:0}',
  ':host(['+HOST+']) .content-dialog-layout-root{width:100%;height:auto;min-height:0;align-items:stretch}',
  ':host(['+HOST+']) .content-dialog-smoke-layer{display:none}',
  ':host(['+HOST+']) .content-dialog{box-sizing:border-box;max-width:100%;min-width:0;width:100%;height:auto;min-height:0;max-height:min(80vh,660px)}',
  ':host(['+HOST+']) .content-dialog-content-grid{padding:12px!important}',
  ':host(['+HOST+']) ::slotted([slot=wow-search-body]){min-width:0;max-width:100%}',
  ':host(['+HOST+']) .content-dialog-content-scroll-viewer{min-height:0;max-height:min(64vh,550px)}',
  ':host(['+HOST+'=dashboard-drawer]) .content-dialog{min-height:100dvh;max-height:100dvh;border-radius:0 8px 8px 0}',
  ':host(['+HOST+'=dashboard-drawer]) .content-dialog-content-grid{padding:8px!important}',
  ':host(['+HOST+'=dashboard-drawer]) .content-dialog-content-scroll-viewer{max-height:calc(100dvh - 16px)}',
  ':host(['+HOST+'=dashboard-account]) .content-dialog{border-radius:8px;max-height:min(85dvh,720px)}',
  ':host(:is(['+HOST+'=filter],['+HOST+'=branch],['+HOST+'=mobile-filters])) .content-dialog-content-grid{padding:0!important}',
  ':host(:is(['+HOST+'=filter],['+HOST+'=branch],['+HOST+'=mobile-filters])) .content-dialog{max-height:min(78vh,560px)}',
  ':host(:is(['+HOST+'=filter],['+HOST+'=branch],['+HOST+'=mobile-filters])) .content-dialog-content-scroll-viewer{max-height:min(76vh,545px)}'
].join('')+quickSearchShadowCss

// Keep the React footer mounted. Use the original targets (including
// target=_blank and site handlers) and only replace simple action rows.
function searchCommands(entry){
  const footer=entry.footer
  if(!footer?.isConnected)return []
  const buttons=[...footer.querySelectorAll('a[href],button')].filter(el=>!el.closest('[hidden],[aria-hidden=true]'))
  const labels=buttons.map(el=>el.textContent.trim()||el.getAttribute('aria-label'))
  const compact=text=>text.replace(/\s+/g,'')
  if(!buttons.length||buttons.length>2||labels.some(label=>!label)||
     compact(footer.textContent)!==compact(buttons.map(el=>el.textContent).join('')))return []
  return buttons.map((node,i)=>({node,label:labels[i],enabled:!node.disabled&&node.getAttribute('aria-disabled')!=='true'}))
}
function read(repoSearch,account){
  if(repoSearch&&performance.now()-repoSearch.at<1800&&repoSearch.button.isConnected&&isDashboardPage()){
    const trigger=repoSearch.button
    const controlled=document.getElementById(trigger.getAttribute('aria-controls')||'')
    const panels=[...document.querySelectorAll('dialog[open],[role=dialog]')]
    for(const panel of panels){
      if(panel.id==='dashboard-preview-feedback-dialog'||!panel.getClientRects().length||panel.closest('[hidden],[inert],[aria-hidden=true]')||
         !(controlled===panel||controlled&&panel.contains(controlled)||trigger.id&&panel.getAttribute('aria-labelledby')?.split(/\s+/).includes(trigger.id)||panel.closest('nav[data-testid=dashboard-repositories]')))continue
      const input=panel.querySelector('input:is([role=combobox],[type=search],[role=searchbox])')
      if(!input?.offsetWidth||panel.querySelector('input[type=password],input[autocomplete=one-time-code]'))continue
      const heading=document.getElementById(panel.getAttribute('aria-labelledby')||'')||panel.querySelector('h1,h2,h3,[data-component="Dialog.Title"]')
      const text=heading?.textContent.trim()||trigger.getAttribute('aria-label')?.trim()
      const wrappers=[...panel.children].filter(node=>!node.matches('script,style,template'))
      const nativeList=document.getElementById(input.getAttribute('aria-controls')||'')||panel.querySelector('[role=listbox],[data-component=FilteredActionList]')
      if(text&&nativeList&&panel.contains(nativeList)&&wrappers.some(node=>node.contains(input)))return {kind:'dashboard-repositories',panel,input,text,wrappers}
    }
  }
  if(isDashboardPage()||sharedGithubHeader()){
    if(account&&performance.now()-account.at<1600&&account.button.isConnected){
      const trigger=account.button
      const controlled=document.getElementById(trigger.getAttribute('aria-controls')||'')
      const panels=[...document.querySelectorAll('dialog[open],[role=dialog]')]
      const panel=panels.find(node=>{
        if(!node.offsetWidth||node.closest('[hidden],[inert],[aria-hidden=true]')||node.querySelector('input[type=password],input[autocomplete=one-time-code]'))return false
        if(controlled&&(controlled===node||node.contains(controlled)))return true
        if(trigger.id&&node.getAttribute('aria-labelledby')?.split(/\s+/).includes(trigger.id))return true
        return !account.before.has(node)&&node.matches('[data-testid*=user-menu],[data-testid*=account-menu],[class*=UserMenu__],[class*=AccountMenu__]')&&!!node.querySelector('a[href]')
      })
      if(panel){
        const wrappers=[...panel.children].filter(node=>!node.matches('script,style,template'))
        const input=panel.querySelector('button:is([data-component="Dialog.CloseButton"],.Overlay-closeButton),a[href],button:not([hidden])')
        if(input&&wrappers.some(n=>n.contains(input)))return {kind:'dashboard-account',panel,input,text:trigger.getAttribute('aria-label')||'Account',wrappers}
      }
    }
    for(const panel of document.querySelectorAll('dialog[open],[role=dialog]')){
      if(!panel.offsetWidth||panel.closest('[hidden],[inert],[aria-hidden=true]'))continue
      const nav=[...panel.querySelectorAll(dashboardNavigation)].find(list=>dashboardKind(list)==='dashboard-drawer')
      if(!nav)continue
      const input=panel.querySelector('button:is([data-component="Dialog.CloseButton"],.Overlay-closeButton,[data-close-dialog-id])')||nav.querySelector('a[href]')
      const text=panel.getAttribute('aria-label')||document.getElementById(panel.getAttribute('aria-labelledby')||'')?.textContent.trim()||
        (document.documentElement.lang?.startsWith('zh')?'站点导航':'Site navigation')
      const wrappers=[...panel.children].filter(node=>!node.matches('script,style,template'))
      if(input&&wrappers.some(node=>node.contains(nav)))return {kind:'dashboard-drawer',panel,input,text,wrappers}
    }
    const panel=document.querySelector('dialog#dashboard-preview-feedback-dialog[open]')
    const body=panel?.querySelector(':scope > scrollable-region')
    const input=body?.querySelector('textarea#dashboard-feedback-content')
    const heading=panel?.querySelector('#dashboard-preview-feedback-dialog-title')
    if(panel?.offsetHeight&&input&&heading?.textContent.trim())return {kind:'dashboard-feedback',panel,input,text:heading.textContent.trim(),wrappers:[body]}
  }
  for(const input of document.querySelectorAll(inputSelector)){
    const panel=input.closest('[role=dialog]')
    if(!panel||!panel.getClientRects().length||!input.offsetWidth)continue
    const overlay=panel.querySelector('[data-testid=quick-search-input-overlay]')
    const list=document.getElementById(input.getAttribute('aria-controls'))
    if(!overlay||!list?.matches('[role=listbox]')||!panel.contains(list))continue
    const title=document.getElementById(panel.getAttribute('aria-labelledby'))
    const text=title?.textContent.trim()
    const first=[...panel.children].find(x=>x.contains(input))
    const second=[...panel.children].find(x=>x.contains(list))
    if(!text||!first||!second||first===second)continue
    // Only relocate the two stable layout wrappers. React remains responsible for
    // the input, shortcut focus, async list items and the original dismissal.
    const footer=[...panel.children].find(x=>x.matches('[class*="footer__"]'))
    return {kind:'search',panel,input,text,footer,wrappers:footer?[first,second,footer]:[first,second]}
  }
  if(location.pathname==='/search')for(const panel of document.querySelectorAll('[role=dialog][data-component=Dialog][data-position-narrow=bottom]')){
    if(!panel.offsetHeight||!panel.querySelector('[data-testid=mobile-filters]'))continue
    const header=panel.querySelector(':scope > [data-component="Dialog.Header"]')
    const body=panel.querySelector(':scope > [data-component=ScrollableRegion]')
    const input=header?.querySelector('[data-component="Dialog.CloseButton"]')
    const text=header?.querySelector('[data-component="Dialog.Title"]')?.textContent.trim()
    if(header&&body&&input&&text)return {kind:'mobile-filters',panel,input,text,wrappers:[header,body]}
  }
  if(/^\/[^/]+\/[^/]+\/(?:issues|pulls)(?:\/|$)/.test(location.pathname)){
    for(const panel of document.querySelectorAll(filterSelector)){
      if(!panel.offsetHeight||getComputedStyle(panel).visibility!=='visible')continue
      const wrapper=panel.querySelector(':scope > [data-component=SelectPanel]')
      const list=wrapper?.querySelector('[data-component=FilteredActionList]')
      const input=list?.querySelector('input[role=combobox]')
      const header=wrapper?.querySelector('[data-component="SelectPanel.Title"]')
      const text=header?.textContent.trim()
      if(input&&text)return {kind:'filter',panel,input,text,wrappers:[wrapper]}
    }
  }
  for(const panel of document.querySelectorAll(filterSelector)){
    if(!panel.offsetHeight||getComputedStyle(panel).visibility!=='visible')continue
    const wrapper=panel.querySelector(':scope > [data-testid=overlay-content][id=selectPanel]')
    const input=wrapper?.querySelector('input[data-component=input]')
    const heading=wrapper?.querySelector('[data-component=Heading]')
    const text=heading?.textContent.trim()
    if(input&&text&&wrapper.querySelector('button[data-telemetry-action="code_view.ref_selector.close"]'))return {kind:'branch',panel,input,text,wrappers:[wrapper]}
  }
  return null
}

export function createGithubSearch({makeScope,onReady,theme}){
  const current=shallowRef(null)
  const bypassed=new WeakSet()
  let active=null,repoSearch,account,controller
  function trackRepoSearch(event){
    const button=event.composedPath().find(x=>x instanceof HTMLButtonElement&&x.matches(repoSearchTrigger))
    if(button)repoSearch={button,at:performance.now()}
    const avatar=event.composedPath().find(x=>x instanceof HTMLButtonElement&&x.getAttribute('data-wow-dashboard-menu-kind')==='account')
    if(avatar&&!avatar.closest('[role=dialog]'))account={button:avatar,at:performance.now(),before:new Set([...document.querySelectorAll('dialog[open],[role=dialog]')].filter(n=>n.offsetWidth))}
  }
  function restore(entry){
    if(entry.restored)return
    entry.restored=true
    if(entry.stopQuick)entry.stopQuick()
    else entry.detachEditor?.()
    entry.panel.removeAttribute(SOURCE)
    entry.footer?.removeAttribute(FOOTER)
    if(entry.kind==='dashboard-drawer')entry.panel.style.removeProperty('--wow-nav-drawer-width')
    for(const item of entry.items){
      if(item.placeholder.parentNode===entry.panel)entry.panel.insertBefore(item.node,item.placeholder)
      if(item.slot===null)item.node.removeAttribute('slot')
      else item.node.setAttribute('slot',item.slot)
      item.placeholder.remove()
    }
    entry.observer?.disconnect()
  }
  function close(entry,dismiss){
    if(active!==entry)return
    active=null
    restore(entry)
    current.value=null
    entry.host.remove()
    if(!dismiss||!entry.panel.isConnected)return
    if(['dashboard-repositories','dashboard-drawer','dashboard-account'].includes(entry.kind)){
      const closer=entry.panel.querySelector('button[data-component="Dialog.CloseButton"],button.Overlay-closeButton')
      if(closer){closer.click();return}
      if(entry.panel instanceof HTMLDialogElement){entry.panel.close();return}
    }
    if(entry.kind==='dashboard-feedback'){
      entry.panel.querySelector('button.Overlay-closeButton')?.click()
      return
    }
    bypassed.add(entry.panel)
    const input=entry.input.isConnected?entry.input:entry.panel
    input.focus?.({preventScroll:true})
    input.dispatchEvent(new KeyboardEvent('keydown',{
      key:'Escape',code:'Escape',keyCode:27,which:27,bubbles:true,cancelable:true,composed:true
    }))
  }
  function requestNativeClose(entry){
    if(active!==entry)return
    close(entry,true)
  }
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){
      reset()
      return
    }
    if(!controller){
      controller=new AbortController()
      document.addEventListener('click',trackRepoSearch,{capture:true,signal:controller.signal})
    }
    if(active){
      if(!active.panel.isConnected||!active.input.isConnected||!active.host.isConnected||
         (active.panel instanceof HTMLDialogElement&&!active.panel.open))close(active,false)
      return
    }
    const source=read(repoSearch,account)
    if(!source||bypassed.has(source.panel))return
    const scope=makeScope('div')
    scope.host.setAttribute(HOST,source.kind)
    const entry={...scope,...source,items:[]}
    entry.commands=shallowRef(searchCommands(entry))
    if(entry.kind==='search')prepareQuickSearch(entry)
    active=entry
    if(source.kind==='dashboard-drawer')source.panel.style.setProperty('--wow-nav-drawer-width',Math.max(240,source.panel.getBoundingClientRect().width)+'px')
    source.panel.insertBefore(scope.host,source.wrappers[0])
    if(source.panel instanceof HTMLDialogElement)source.panel.addEventListener('close',()=>close(entry,false),{once:true})
    current.value=entry
  }
  function render(Teleport){
    const entry=current.value
    if(!entry)return null
    const [primary,secondary]=entry.commands.value
    const invoke=command=>(_sender,args)=>{
      args.Cancel=true
      if(active===entry&&command?.enabled&&command.node.isConnected&&command.node.getAttribute('aria-disabled')!=='true')command.node.click()
    }
    return h(Teleport,{key:entry.host,to:entry.mount},[h(ContentDialog,{
      Title:['search','dashboard-feedback'].includes(entry.kind)?entry.text:undefined,
      'AutomationProperties.Name':entry.text,
      PrimaryButtonText:primary?.label,IsPrimaryButtonEnabled:!!primary?.enabled,
      SecondaryButtonText:secondary?.label,IsSecondaryButtonEnabled:!!secondary?.enabled,
      onPrimaryButtonClick:invoke(primary),onSecondaryButtonClick:invoke(secondary),
      CloseButtonText:['search','dashboard-feedback'].includes(entry.kind)?(document.documentElement.lang?.startsWith('zh')?'关闭':'Close'):undefined,
      XamlRoot:entry.host,
      onOpened:()=>{if(entry.input.isConnected)entry.input.focus({preventScroll:true})},
      onClosed:()=>requestNativeClose(entry),
      ref:api=>{
        if(!api||entry.started)return
        entry.started=true
        void nextTick(async()=>{
          if(active!==entry||!entry.panel.isConnected)return
          const op=api.ShowAsync('InPlace')
          try{
            await nextTick()
            if(active!==entry||!entry.mount.querySelector('slot[name=wow-search-body]')){
              void op.catch(()=>{})
              bypassed.add(entry.panel)
              close(entry,false)
              return
            }
            for(const node of entry.wrappers){
              if(node.parentNode!==entry.panel)throw Error('Search content changed before opening')
              const placeholder=document.createComment('winui search original position')
              const slot=node.getAttribute('slot')
              entry.panel.insertBefore(placeholder,node)
              entry.items.push({node,placeholder,slot})
              node.setAttribute('slot','wow-search-body')
              entry.host.append(node)
            }
            if(entry.kind==='search')startQuickSearch(entry)
            entry.panel.setAttribute(SOURCE,['search','dashboard-drawer','dashboard-account'].includes(entry.kind)?entry.kind:'')
            entry.footer?.toggleAttribute(FOOTER,!!entry.commands.value.length)
            onReady?.()
            entry.observer=new MutationObserver(records=>{
              if(active===entry&&(!entry.input.isConnected||entry.items.some(({node})=>node.parentElement!==entry.host))){
                bypassed.add(entry.panel)
                close(entry,false)
              }else if(entry.footer&&records.some(r=>entry.footer.contains(r.target))){
                const commands=searchCommands(entry)
                entry.footer.toggleAttribute(FOOTER,!!commands.length)
                entry.commands.value=commands
              }
            })
            entry.observer.observe(entry.panel,{childList:true,subtree:true})
            if(entry.footer)entry.observer.observe(entry.footer,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','disabled','aria-disabled','hidden','aria-hidden','href']})
            entry.input.focus({preventScroll:true})
            await op
          }catch{
            if(active===entry){bypassed.add(entry.panel);close(entry,false)}
          }
        })
      }
    },{default:()=>entry.kind==='search'?quickSearchBody(entry,theme):h('slot',{name:'wow-search-body'})})])
  }
  function reset(){controller?.abort();controller=null;repoSearch=null;account=null;if(active){bypassed.add(active.panel);close(active,false)}}
  return {current,sync,reset,render}
}
