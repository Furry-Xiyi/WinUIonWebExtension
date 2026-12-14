import {h, nextTick, shallowRef} from 'vue'
import {DropDownButton, SplitButton} from 'winuionweb'
import {createMenuBody, siteMenuBodyCss} from './site-menu-body.js'
import {siteButtonAppearance} from './site-controls.js'

const ariaTrigger = 'button[aria-haspopup="menu"][aria-controls][aria-expanded]'
const bootstrapTrigger = 'button.dropdown-toggle[type=button][data-bs-toggle=dropdown][aria-expanded]'
const trigger = ariaTrigger+','+bootstrapTrigger
const source = 'data-wow-site-menu-source'
const host = 'data-wow-site-menu-trigger'
export const siteMenuTriggerCss = siteMenuBodyCss + `
  [${source}]{opacity:0!important;pointer-events:none!important}
  [${host}]{position:absolute;display:block;box-sizing:border-box;margin:0}
  [${host}][hidden]{display:none!important}
`
export const siteMenuTriggerShadowCss = `
  :host([${host}]) .wow-bridge-scope {width:100%;height:100%}
  :host([${host}]) .win-dropdown-button {
    width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;display:flex
  }
  :host([${host}]) .win-button-content-presenter {width:100%;height:100%;padding-inline:5px!important;box-sizing:border-box}
  :host([${host}]) .win-dropdown-root-grid {min-width:0}
  :host([${host}]) .win-button-default-text {white-space:nowrap;font:var(--wow-menu-trigger-font)}
  :host([${host}=split]) :is(.win-split-button,.win-split-root-grid) {
    width:100%!important;height:100%!important;min-width:0!important;min-height:0!important
  }
  :host([${host}=split]) .win-split-root-grid {
    grid-template-columns:minmax(0,1fr) 1px var(--wow-menu-split-secondary)!important;
    grid-template-rows:minmax(0,1fr)!important
  }
  :host([${host}=split]) .win-split-main-button .win-button-content-presenter {
    padding-inline-start:var(--wow-menu-split-ink,0px)!important;min-width:0!important
  }
  :host([${host}=split]) .win-split-secondary-button .win-button-content-presenter {
    display:grid;place-items:center;padding:0!important;position:relative
  }
  :host([${host}=split]) .win-split-secondary-button .win-animated-icon {
    position:absolute!important;inset:50% auto auto 50%!important;
    translate:-50% -50%;margin:0!important
  }
  :host([${host}=split]) .win-split-root-grid {
    background:var(--ButtonBackground)!important;
    transition:background-color var(--fast-duration) var(--fast-out-slow-in)
  }
  :host([${host}=split]) .win-split-root-grid:hover {background:var(--ButtonBackgroundPointerOver)!important}
  :host([${host}=split]) .win-split-root-grid:active {background:var(--ButtonBackgroundPressed)!important}
  :host([${host}=split]) .win-split-button.is-disabled .win-split-root-grid {background:var(--ButtonBackgroundDisabled)!important}
  :host([${host}=split]) :is(.win-split-primary-background,.win-split-secondary-background,.win-split-root-grid .win-button-content-presenter) {background:transparent!important}
`
export const isSiteMenuTriggerSource = node => node.hasAttribute(source)


function plainText(node) {
  return node.textContent.replace(/\s+/g,' ').trim()
}
function controlsMenu(node) {
  if (node.matches(ariaTrigger)) {
    const menu=document.getElementById(node.getAttribute('aria-controls'))
    return menu?.matches('[role=menu]')?menu:null
  }
  if (!node.matches(bootstrapTrigger) ||
      !node.parentElement?.matches('.dropdown,.btn-group,.dropup,.dropstart,.dropend,.dropdown-center,.dropup-center')) return null
  const sibling=node.nextElementSibling
  const menu=sibling?.hasAttribute(host)?sibling.nextElementSibling:sibling
  return menu?.matches('ul.dropdown-menu,div.dropdown-menu') &&
    [...node.parentElement.children].filter(el=>el.matches('.dropdown-menu')).length===1?menu:null
}
const groups='[role=group],[data-split-button]'
const managedSite=()=>/^(?:.+\.)?(?:bing\.com|github\.com|learn\.microsoft\.com)$/.test(location.hostname)
const blocked='form,dialog,[popover],[role=toolbar],[role=menu],[contenteditable],[inert],[data-xaml-root],.win-theme-scope'
const ariaControl='[aria-expanded],[aria-pressed],[aria-controls],[aria-haspopup],[popovertarget],[commandfor]'
const innerAction='svg,img,input,button,a,canvas,[tabindex],[role]'
const bootstrapSplit=(node,parent)=>node.matches(bootstrapTrigger+'.dropdown-toggle-split')&&parent.matches('.btn-group')
const isDisabled=node=>node.disabled||node.getAttribute('aria-disabled')==='true'
const available=node=>node.hasAttribute(source) || node.tabIndex===0 && !node.closest('[aria-hidden=true]') &&
  node.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})
const fontFor=css=>[css.fontWeight,css.fontSize,css.fontFamily].join(' ')
function rangeBox(el) {
  const range=document.createRange()
  range.selectNodeContents(el)
  return range.getBoundingClientRect()
}
function accessible(node) {
  const by=(node.getAttribute('aria-labelledby')||'').split(/\s+/).filter(Boolean)
    .map(id=>document.getElementById(id)?.textContent?.trim()).filter(Boolean).join(' ')
  return by||node.getAttribute('aria-label')||plainText(node)
}
function simpleButton(node,parent) {
  if (!node?.matches('button[type=button]') || node.assignedSlot || node.form || !available(node) ||
      node.offsetParent!==parent || node.offsetHeight<24) return false
  const css=getComputedStyle(node)
  return css.visibility==='visible' && css.transform==='none' &&
    css.writingMode==='horizontal-tb' && css.direction==='ltr'
}

export function isSiteSplitMember(node) {
  if (managedSite()) return false
  const parent=node.parentElement
  if (!parent || !node.matches('button') || node.getRootNode()!==document) return false
  const secondary=node.matches('button[aria-haspopup=menu],'+bootstrapTrigger+'.dropdown-toggle-split')?node:node.nextElementSibling
  return secondary?.parentElement===parent && (parent.matches(groups)&&secondary.matches('button[aria-haspopup=menu]') || bootstrapSplit(secondary,parent)) &&
    (secondary===node || node.matches('button[type=button]'))
}

function readSplit(node,parent,menu) {
  const bs=bootstrapSplit(node,parent)
  if (!menu || (!parent.matches(groups)&&!bs) || !simpleButton(node,parent) || menu.parentElement!==parent) return null
  const paired=[...parent.children].filter(el=>el!==menu&&!el.hasAttribute(host))
  if (paired.length!==2 || paired[1]!==node) return null
  const primary=paired[0]
  if (!simpleButton(primary,parent) || primary.matches(ariaControl) || primary.querySelector(innerAction) ||
      primary.hasAttribute('data-wow-bridge-native') || isDisabled(primary)!==isDisabled(node)) return null
  const hiddenLabel=bs&&node.children.length===1&&node.firstElementChild.matches('span.visually-hidden')?node.firstElementChild:null
  const arrowText=hiddenLabel?'':plainText(node)
  if ((node.children.length && !hiddenLabel && (!node.querySelector(':scope > svg:only-child') || node.children.length!==1)) ||
      (arrowText && !/^[▾▼⌄↓﹀]$/.test(arrowText)) ||
      (!hiddenLabel&&!node.matches('[aria-label],[aria-labelledby]'))) return null
  const label=plainText(primary)
  const aria=accessible(node)
  if (!label || label.length>48 || !aria || aria===arrowText || node.offsetWidth<24 || node.offsetWidth>55) return null
  const a=primary.getBoundingClientRect(), b=node.getBoundingClientRect(), ink=rangeBox(primary)
  if (a.width<40 || Math.abs(a.right-b.left)>1.1 || Math.abs(a.top-b.top)>1 ||
      Math.abs(a.height-b.height)>1 || ink.width+2>a.width || ink.height+2>a.height) return null
  const font=fontFor(getComputedStyle(primary))
  return {menu,parent,primary,label,aria,mainAria:accessible(primary),font,inkX:Math.max(0,ink.left-a.left),
    expanded:node.getAttribute('aria-expanded')==='true',disabled:isDisabled(node)}
}

function read(node) {
  if (!node.matches(trigger) || !/^(true|false)$/.test(node.getAttribute('aria-expanded')) ||
      node.matches('[type=submit],[type=reset],[popovertarget],[commandfor]') || node.form || node.assignedSlot ||
      !available(node) || node.closest(blocked)) return null
  const menu=controlsMenu(node)
  const parent=node.parentElement
  if (!menu || !parent || node.offsetParent!==parent || getComputedStyle(parent).position!=='relative' ||
      parent.localName.includes('-')) return null
  if (parent.matches(groups)||bootstrapSplit(node,parent)) return readSplit(node,parent,menu)
  if (node.closest(groups) || node.querySelector(innerAction)) return null
  const css=getComputedStyle(node)
  const label=plainText(node)
  if (!label || label.length>48 || node.offsetWidth<48 || node.offsetHeight<24 ||
      css.visibility!=='visible' || css.transform!=='none' || css.writingMode!=='horizontal-tb' || css.direction!=='ltr') return null
  const ink=rangeBox(node)
  if (ink.width+28>node.offsetWidth || ink.height+2>node.offsetHeight) return null
  const appearance=siteButtonAppearance(node,css)
  return {menu,parent,label,aria:accessible(node),expanded:node.getAttribute('aria-expanded')==='true',
    variant:appearance.Style,background:appearance.Background,foreground:appearance.Foreground,
    disabled:isDisabled(node),font:fontFor(css)}
}


export function createSiteMenuTrigger({makeScope}) {
  const current=shallowRef([])
  const records=new Map()
  const put=(node,name,value)=>value===null?node.removeAttribute(name):node.setAttribute(name,value)

  function mask(entry,node,forward) {
    entry.sources.set(node,{tabindex:node.getAttribute('tabindex'),hidden:node.getAttribute('aria-hidden'),forward})
    node.setAttribute(source,'')
    node.setAttribute('aria-hidden','true')
    node.tabIndex=-1
    node.addEventListener('focus',forward)
  }
  function restore(entry) {
    const {node,shadow}=entry
    const active=shadow.activeElement
    const focused=active?.closest('.win-split-main-button')?entry.primary:active?node:null
    entry.body.clear()
    entry.resize.disconnect()
    for (const [original,saved] of entry.sources) {
      original.removeEventListener('focus',saved.forward)
      original.removeAttribute(source)
      put(original,'tabindex',saved.tabindex)
      put(original,'aria-hidden',saved.hidden)
    }
    entry.host.remove()
    records.delete(node)
    if (focused?.isConnected) focused.focus({preventScroll:true})
  }
  function reset() {
    for (const record of records.values()) restore(record)
    current.value=[]
  }
  function syncBody(entry) {
    const state=entry.state.value
    const menu=controlsMenu(entry.node)
    entry.body.sync({menu:menu??state.menu,expanded:menu===state.menu&&entry.node.getAttribute('aria-expanded')==='true'})
  }
  function activateMenu(entry) {
    if (!entry.node.isConnected || entry.state.value.disabled || controlsMenu(entry.node)!==entry.state.value.menu) return
    entry.node.click()
    syncBody(entry)
  }
  function mount(node,state) {
    const scope=makeScope('span')
    scope.host.setAttribute(host,state.primary?'split':'dropdown')
    const entry={...scope,node,parent:state.parent,primary:state.primary,state:shallowRef(state),sources:new Map()}
    entry.menuAnchor=()=>scope.shadow.querySelector(state.primary?'button.win-split-secondary-button':'button.win-dropdown-button')
    entry.primaryAnchor=()=>scope.shadow.querySelector('button.win-split-main-button')
    entry.forwardFocus=()=>entry.menuAnchor()?.focus({preventScroll:true})
    entry.forwardPrimary=()=>entry.primaryAnchor()?.focus({preventScroll:true})
    entry.layout=()=>{
      const first=entry.primary||node
      const width=node.offsetLeft+node.offsetWidth-first.offsetLeft
      Object.assign(scope.host.style,{left:first.offsetLeft+'px',top:first.offsetTop+'px',width:width+'px',height:first.offsetHeight+'px'})
      if (state.primary) scope.mount.style.setProperty('--wow-menu-split-secondary',node.offsetWidth+'px')
    }
    entry.resize=new ResizeObserver(entry.layout)
    entry.resize.observe(node)
    entry.resize.observe(state.parent)
    if (state.primary) entry.resize.observe(state.primary)
    node.after(scope.host)
    entry.layout()
    scope.host.addEventListener('click',event=>event.stopPropagation())
    scope.host.addEventListener('keydown',event=>{
      if (!['ArrowDown','ArrowUp','Escape'].includes(event.key) || entry.state.value.disabled ||
          (entry.primary && !event.composedPath().includes(entry.menuAnchor()))) return
      const forwarded=new KeyboardEvent('keydown',{key:event.key,code:event.code,bubbles:true,cancelable:true,
        altKey:event.altKey,ctrlKey:event.ctrlKey,shiftKey:event.shiftKey,metaKey:event.metaKey})
      event.stopPropagation()
      if (!node.dispatchEvent(forwarded)) event.preventDefault()
      syncBody(entry)
    })
    const focused=document.activeElement
    mask(entry,node,entry.forwardFocus)
    if (state.primary) mask(entry,state.primary,entry.forwardPrimary)
    entry.body=createMenuBody(entry)
    records.set(node,entry)
    entry.body.sync(state)
    if (focused===node) nextTick(entry.forwardFocus)
    if (focused===state.primary) nextTick(entry.forwardPrimary)
  }
  function sync(enabled) {
    // Existing site-specific adapters remain in charge of their overlays.
    if (!enabled || managedSite()) {
      if (records.size) reset()
      return
    }
    for (const entry of records.values()) {
      const state=entry.node.isConnected&&read(entry.node)
      if (!state || state.parent!==entry.parent || state.primary!==entry.primary || !entry.host.isConnected) {restore(entry);continue}
      entry.layout()
      if (Object.keys(state).some(key=>state[key]!==entry.state.value[key])) entry.state.value=state
      syncBody(entry)
    }
    for (const node of document.querySelectorAll(trigger)) {
      if (records.size>=60) break
      if (records.has(node)) continue
      const state=read(node)
      if (state) mount(node,state)
    }
    const entries=[...records.values()]
    if (entries.length!==current.value.length || entries.some((entry,i)=>entry!==current.value[i])) current.value=entries
  }
  function wireAria(entry,props) {
    nextTick(()=>{
      const button=entry.menuAnchor()
      if (!button?.isConnected) return
      button.setAttribute('aria-label',props.aria)
      if (props.menu.matches('[role=menu]')) button.setAttribute('aria-haspopup','menu')
      else button.removeAttribute('aria-haspopup')
      button.setAttribute('aria-expanded',String(props.expanded))
      if (props.menu.id) button.setAttribute('aria-controls',props.menu.id)
      else button.removeAttribute('aria-controls')
      if ('ariaControlsElements' in button) button.ariaControlsElements=[props.menu]
      const primary=entry.primaryAnchor()
      if (!primary) return
      primary.setAttribute('aria-label',props.mainAria)
      primary.tabIndex=props.disabled?-1:0
      button.tabIndex=props.disabled?-1:0
    })
  }
  function render(Teleport) {
    return current.value.map(entry=>{
      const p=entry.state.value
      entry.mount.style.setProperty('--wow-menu-trigger-font',p.font)
      if (p.primary) entry.mount.style.setProperty('--wow-menu-split-ink',p.inkX+'px')
      const shared={Content:p.label,Padding:0,IsEnabled:!p.disabled,ref:control=>{if(control)wireAria(entry,p)}}
      const widget=p.primary?h(SplitButton,{
        ...shared,IsTabStop:false,role:'group',HorizontalContentAlignment:'Left',
        Flyout:{ShowAt:()=>{entry.forwardFocus();activateMenu(entry)},get IsOpen(){return entry.state.value.expanded}},
        onClick:()=>{
          if (!entry.primary?.isConnected || entry.state.value.disabled) return
          entry.forwardPrimary()
          entry.primary.click()
        }
      }):h(DropDownButton,{...shared,Style:p.variant,Background:p.background,Foreground:p.foreground,onClick:()=>activateMenu(entry)})
      return h(Teleport,{key:entry.host,to:entry.mount},[widget,entry.body.render()])
    })
  }
  return {current,sync,reset,render}
}
