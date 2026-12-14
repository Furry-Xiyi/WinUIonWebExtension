import {h, nextTick, shallowRef} from 'vue'
import {MenuFlyout} from 'winuionweb'
import {MenuFlyoutItem, MenuFlyoutSeparator, MenuFlyoutSubItem, RadioMenuFlyoutItem, ToggleMenuFlyoutItem} from 'winuionweb/runtime'

const hiddenMenu = 'data-wow-site-menu-body-source'
export const siteMenuBodyCss = '['+hiddenMenu+']{opacity:0!important;pointer-events:none!important}'


const itemRoles='button:is([role=menuitem],[role=menuitemcheckbox],[role=menuitemradio])'
let menuSequence=0


const submenuTrigger='button[role=menuitem][aria-haspopup=menu][aria-controls][aria-expanded]'
function describeSubmenu(trigger, menu) {
  const id=trigger.getAttribute('aria-controls')
  const sub=id&&menu.ownerDocument.getElementById(id)
  if (sub?.parentElement!==menu || sub===trigger || !sub.matches('[role=menu]') ||
      !['true','false'].includes(trigger.getAttribute('aria-expanded')) ||
      hasUnmappedText(sub)) return null
  const rows=[]
  if (!sub.children.length || sub.children.length>12) return null
  for(const child of sub.children) {
    if (child.matches('hr,[role=separator]') && !child.children.length && !child.textContent.trim()) {
      rows.push({node:child,separator:true})
      continue
    }
    if (!child.matches('button[role=menuitem]') || child.form ||
        child.matches('[hidden],[inert],[aria-haspopup],[aria-controls],[aria-hidden=true],[aria-labelledby],[popovertarget]') ||
        child.querySelector('svg,img,button,a,input,[tabindex],[role]')) return null
    const text=child.textContent.trim().replace(/\s+/g,' ')
    if (!text || text.length>48) return null
    rows.push({node:child,text,label:child.getAttribute('aria-label')||text,enabled:!child.disabled&&child.getAttribute('aria-disabled')!=='true'})
  }
  return rows.some(row=>row.enabled)?{menu:sub,rows}:null
}
function sameRows(a,b) {
  return a.length===b.length && a.every((row,i)=>{
    const next=b[i]
    return Object.keys(row).every(key=>key==='branch'
      ? row.branch?.menu===next.branch?.menu && (!row.branch || sameRows(row.branch.rows,next.branch.rows))
      : row[key]===next[key])
  })
}

function readItems(menu) {
  if (!menu.isConnected || menu.closest('[hidden],[inert]') || !menu.checkVisibility({checkVisibilityCSS:true,checkOpacity:!menu.hasAttribute(hiddenMenu)})) return null
  if (hasUnmappedText(menu)) return null
  const {width,height}=menu.getBoundingClientRect()
  if (width<96 || height<20 || !['absolute','fixed'].includes(getComputedStyle(menu).position)) return null
  const items=[]
  const triggers=[...menu.children].filter(child=>child.matches(submenuTrigger))
  if (triggers.length>1) return null
  const submenu=triggers.length?describeSubmenu(triggers[0],menu):null
  if (triggers.length && !submenu) return null
  const radioSelections=new Map()
  let directGroup=0, explicitGroup=0
  function add(child,group,groupName='') {
    const branch=child===triggers[0]?submenu:undefined
    if (!child.matches(itemRoles) || child.form ||
        (!branch&&child.matches('[aria-haspopup],[aria-controls]')) || child.matches('[popovertarget],[aria-hidden=true],[aria-labelledby]') ||
        child.querySelector('svg,img,button,a,input,[tabindex],[role]') || !child.checkVisibility({checkVisibilityCSS:true})) return false
    const role=child.getAttribute('role')
    const checked=child.getAttribute('aria-checked')
    if (role!=='menuitem' && !['true','false'].includes(checked)) return false
    if (role==='menuitemradio' && checked==='true') {
      if (radioSelections.has(group)) return false
      radioSelections.set(group,child)
    }
    const text=child.textContent.trim().replace(/\s+/g,' ')
    const name=child.getAttribute('aria-label')||text
    if (!text || text.length>60 || !name) return false
    const range=document.createRange()
    range.selectNodeContents(child)
    if (range.getBoundingClientRect().width+(branch?56:role==='menuitem'?38:64)>width) return false
    const label=groupName?groupName+': '+name:name
    items.push({node:child,text,label,role,group,branch,checked:checked==='true',
      enabled:!child.disabled&&child.getAttribute('aria-disabled')!=='true'})
    return true
  }
  for (const child of menu.children) {
    if (child===submenu?.menu) continue
    if (child.matches('hr,[role=separator]') && !child.children.length && !child.textContent.trim()) {
      items.push({node:child,separator:true})
      ++directGroup
      continue
    }
    if (child.matches('[role=group]')) {
      if (!child.children.length || child.getAttribute('aria-hidden')==='true' ||
          child.hasAttribute('aria-labelledby') || hasUnmappedText(child)) return null
      const group='explicit-'+ ++explicitGroup, name=child.getAttribute('aria-label')?.trim()
      if ([...child.children].some(row=>!row.matches('button[role=menuitemradio]')||!add(row,group,name))) return null
      continue
    }
    if (!add(child,'direct-'+directGroup)) return null
  }
  return items.some(item=>item.enabled) && items.length<=24 ? {width,items} : null
}
function hasUnmappedText(node) {
  return [...node.childNodes].some(child=>child.nodeType===Node.TEXT_NODE&&child.textContent.trim())
}


export function createMenuBody(entry) {
  const menuKey='wow-site-menu-'+ ++menuSequence+':'
  const state=shallowRef(null)
  const armed=shallowRef(false)
  let api=null, masked=null, bypass=null, generation=0, closingGeneration=-1, observer=null, activeBranch=null
  let geometry = null, geometryFrame = 0, geometryResize = null, lastOffset = null
  function sourceOffset(menu, anchor) {
    const original=menu.getBoundingClientRect(), bounds=anchor.getBoundingClientRect()
    return {X:original.left-bounds.left,Y:original.top-bounds.top}
  }
  function queuePosition() {
    if (geometryFrame || !state.value) return
    const id=generation
    geometryFrame=requestAnimationFrame(()=>{
      geometryFrame=0
      const menu=state.value?.menu, anchor=entry.menuAnchor()
      if (id!==generation || !api?.IsOpen || !menu?.isConnected || !anchor?.isConnected ||
          entry.node.getAttribute('aria-expanded')!=='true') return
      const point=sourceOffset(menu,anchor)
      if (lastOffset && Math.abs(lastOffset.X-point.X)<0.5 && Math.abs(lastOffset.Y-point.Y)<0.5) return
      lastOffset=point
      // An already-open package MenuFlyout updates its placement without
      // replaying opening events or affecting the focused item.
      void api.ShowAt(anchor,{Position:point})
    })
  }
  function observePosition(menu) {
    geometry=new AbortController()
    const signal=geometry.signal
    const refresh=()=>sync({menu,expanded:entry.node.getAttribute('aria-expanded')==='true'})
    geometryResize=new ResizeObserver(refresh)
    geometryResize.observe(menu)
    geometryResize.observe(entry.node)
    window.addEventListener('resize',refresh,{signal})
    document.addEventListener('scroll',queuePosition,{capture:true,passive:true,signal})
    window.visualViewport?.addEventListener('resize',refresh,{signal})
    window.visualViewport?.addEventListener('scroll',queuePosition,{passive:true,signal})
  }
  function unmask() {
    if (!masked) return
    const {menu,aria}=masked
    masked=null
    menu.removeAttribute(hiddenMenu)
    if (menu.getAttribute('aria-hidden')==='true') {
      if (aria===null) menu.removeAttribute('aria-hidden')
      else menu.setAttribute('aria-hidden',aria)
    }
  }
  function clear() {
    ++generation
    observer?.disconnect()
    observer=null
    geometry?.abort();geometry=null
    geometryResize?.disconnect();geometryResize=null
    if (geometryFrame) cancelAnimationFrame(geometryFrame)
    geometryFrame=0;lastOffset=null
    activeBranch=null
    unmask()
    state.value=null
    api?.Hide(false)
  }
  function fallBack(menu) {
    const active=document.activeElement?.shadowRoot?.activeElement
    const idx=state.value?.items.findIndex((_,i)=>api?.Items.GetAt(i)?.Element?.contains(active))??-1
    let focused=idx>=0?state.value.items[idx]?.node:null
    state.value?.items.forEach((row,i)=>row.branch?.rows.forEach((child,j)=>{
      if (api?.Items.GetAt(i)?.Items?.GetAt?.(j)?.Element?.contains(active)) focused=child.node
    }))
    bypass=menu
    clear()
    if (focused?.isConnected && menu.contains(focused) && !focused.disabled) focused.focus({preventScroll:true})
  }
  function sync({menu,expanded}) {
    if (!expanded) { bypass=null; if (state.value) clear(); return }
    if (bypass===menu) return
    const data=readItems(menu)
    if (!data) { if (state.value) fallBack(menu); return }
    const old=state.value
    if (activeBranch && !nativeSubmenuOpen(activeBranch.node)) activeBranch.hide()
    const expected=data.items.find(row=>row.branch && nativeSubmenuOpen(row.node))
    if (expected && activeBranch?.node!==expected.node) {fallBack(menu);return}
    if (old?.menu!==menu) {
      if (old) clear()
      armed.value=true
      const openingFocus=document.activeElement
      const id=++generation
      state.value={...data,menu}
      observer=new MutationObserver(()=>sync({menu,expanded:entry.node.getAttribute('aria-expanded')==='true'}))
      observer.observe(menu,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','disabled','role','aria-label','aria-labelledby','aria-disabled','aria-checked','aria-hidden','aria-expanded','aria-haspopup','aria-controls','id','style','class']})
      nextTick(async ()=>{
        if (id!==generation || !api || !menu.isConnected) return
        const anchor=entry.menuAnchor()
        if (!anchor) {clear();return}
        lastOffset=sourceOffset(menu,anchor)
        await api.ShowAt(anchor,{Position:lastOffset})
      })
      entry.menuOpened=()=>{
        if (id!==generation || !menu.isConnected || entry.node.getAttribute('aria-expanded')!=='true' || !readItems(menu)) {
          if (id===generation) clear()
          return
        }
        const index=data.items.findIndex(row=>row.node===openingFocus)
        const presenter=api.Items.GetAt(index<0?data.items.findIndex(item=>item.enabled):index)?.Element?.closest('.win-menu-flyout-presenter')
        if (!presenter || !presenter.offsetWidth || !presenter.offsetHeight ||
            [...presenter.querySelectorAll('.win-menu-flyout-label')].some(label=>label.scrollWidth>label.clientWidth+1)) {
          fallBack(menu);return
        }
        masked={menu,aria:menu.getAttribute('aria-hidden')}
        menu.setAttribute('aria-hidden','true')
        menu.setAttribute(hiddenMenu,'')
        presenter.setAttribute('aria-label',menu.getAttribute('aria-label')||entry.state.value.aria)
        observePosition(menu)
        if (index>=0) presenter.querySelector('.wow-menu-row-'+index)?.focus({preventScroll:true})
      }
    } else if (old.width!==data.width || data.items.length!==old.items.length ||
      !sameRows(data.items,old.items)) state.value={...data,menu}
    queuePosition()
  }
  function dismiss() {
    const current=state.value
    if (!current || generation!==closingGeneration) return
    bypass=current.menu
    // Give the website the original Escape path. If it ignores synthetic
    // events, leave its menu visible rather than trapping it behind our layer.
    const target=current.items.find(it=>it.enabled)?.node||current.menu
    clear()
    if (entry.node.getAttribute('aria-expanded')==='true' && target.isConnected) {
      target.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true}))
      if (entry.node.getAttribute('aria-expanded')!=='true') {
        bypass=null
        entry.forwardFocus()
      }
    }
  }


  function nativeSubmenuOpen(node) { return node.getAttribute('aria-expanded')==='true' }
  function closeSubmenu() {
    const branch=activeBranch
    if (!branch) return
    activeBranch=null
    const focus=document.activeElement?.shadowRoot?.activeElement??document.activeElement
    const presenter=focus?.closest('.win-menu-flyout-presenter')
    const inChild=presenter && presenter!==branch.anchor.closest('.win-menu-flyout-presenter')
    if (entry.node.getAttribute('aria-expanded')==='true' && branch.node.isConnected && nativeSubmenuOpen(branch.node)) {
      branch.node.click()
      if (nativeSubmenuOpen(branch.node) && state.value) {fallBack(state.value.menu);return}
    }
    if (branch.anchor.isConnected && (inChild || document.activeElement===branch.node) && entry.node.getAttribute('aria-expanded')==='true') branch.anchor.focus({preventScroll:true})
  }
  function openSubmenu(row, hide, anchor) {
    const live=state.value
    if (!live || bypass===live.menu || !row.node.isConnected) return false
    if (activeBranch?.node===row.node) return true
    if (nativeSubmenuOpen(row.node)) {fallBack(live.menu);return false}
    row.node.click()
    const current=readItems(live.menu)?.items.find(item=>item.node===row.node)?.branch
    const bounds=current?.menu.getBoundingClientRect()
    if (!bounds || current.menu!==row.branch.menu || !nativeSubmenuOpen(row.node) ||
        bounds.width<96 || bounds.height<20 || !['absolute','fixed'].includes(getComputedStyle(current.menu).position) ||
        current.rows.some(item=>!item.separator && !childFits(item,bounds.width))) {
      fallBack(live.menu)
      return false
    }
    activeBranch={node:row.node,menu:current.menu,hide,anchor,width:bounds.width}
    if (current.menu.contains(document.activeElement)) anchor.focus({preventScroll:true})
    return true
  }
  function childFits(row,width) {
    const range=document.createRange()
    range.selectNodeContents(row.node)
    const box=range.getBoundingClientRect()
    return row.node.checkVisibility({checkVisibilityCSS:true}) && box.width>0 && box.width+38<=width
  }
  function renderSubmenu(row,index) {
    return h(MenuFlyoutSubItem,{
      key:row.node,class:'wow-menu-row-'+index,Text:row.text,IsEnabled:row.enabled,
      'AutomationProperties.Name':row.label,
      onWowSubmenuOpening:(hide,anchor)=>openSubmenu(row,hide,anchor),
      onWowSubmenuClosing:()=>{if(activeBranch?.node===row.node)closeSubmenu()},
      wowSubmenuStyle:()=>({Width:activeBranch?.node===row.node?activeBranch.width:undefined})
    },{default:()=>row.branch.rows.map(item=>item.separator?h(MenuFlyoutSeparator,{key:item.node}):
      h(MenuFlyoutItem,{
        key:item.node,Text:item.text,IsEnabled:item.enabled,PreventDismissOnPointer:true,
        'AutomationProperties.Name':item.label,
        onClick:()=>{
          const current=state.value
          const model=current&&readItems(current.menu)?.items.find(it=>it.node===row.node)
          if (activeBranch?.node!==row.node || !nativeSubmenuOpen(row.node) ||
              !model?.branch?.rows.some(it=>it.node===item.node && it.enabled)) return
          item.node.click()
          if (entry.node.getAttribute('aria-expanded')!=='true') {
            sync({menu:current.menu,expanded:false})
            entry.forwardFocus()
          } else if (!nativeSubmenuOpen(row.node)) activeBranch?.hide()
        }
      })
    )})
  }

  function renderRow(row,index) {
    if (row.separator) return h(MenuFlyoutSeparator,{key:row.node})
    if (row.branch) return renderSubmenu(row,index)
    const selection=row.role!=='menuitem'
    const component=row.role==='menuitemcheckbox'?ToggleMenuFlyoutItem:
      row.role==='menuitemradio'?RadioMenuFlyoutItem:MenuFlyoutItem
    return h(component,{
      key:row.node,Text:row.text,IsEnabled:row.enabled,class:'wow-menu-row-'+index,
      'AutomationProperties.Name':row.label,
      ...(selection?{IsChecked:row.checked,GroupName:menuKey+row.group,PreventDismissOnPointer:true}:{}),
      onClick:()=>{
        const live=state.value
        const before=live?.menu.contains(row.node)&&readItems(live.menu)?.items.find(item=>item.node===row.node)
        if (!before?.enabled) return
        row.node.click()
        if (entry.node.getAttribute('aria-expanded')!=='true') {
          sync({menu:live.menu,expanded:false})
          entry.forwardFocus()
        } else if (selection) {
          const actual=readItems(live.menu)
          // Package items optimistically toggle before Click. The native
          // application's state wins, even if it rejects the action.
          if (actual) for (const [i,item] of actual.items.entries()) {
            if (!item.role || item.role==='menuitem') continue
            const proxy=api?.Items.GetAt(i)
            if (proxy?.Element?.classList.contains('wow-menu-row-'+i) && actual.items[i].node===live.items[i]?.node) {
              proxy.IsChecked=item.checked
            }
          }
          sync({menu:live.menu,expanded:true})
        }
      }
    })
  }

  function render() {
    if (!armed.value) return null
    const model=state.value
    return h(MenuFlyout,{
      ref:value=>{api=value},MenuFlyoutPresenterStyle:model?{Width:model.width}:undefined,
      OverlayInputPassThroughElement:entry.host,LightDismissOverlayMode:'Off',
      onOpened:()=>entry.menuOpened?.(),onClosing:()=>{closingGeneration=generation},onClosed:dismiss
    },{default:()=>state.value?.items.map(renderRow)??[]})
  }
  return {sync,clear,render}
}
