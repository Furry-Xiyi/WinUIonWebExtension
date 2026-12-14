import { h, nextTick, shallowRef } from 'vue'
import { Button, FontIcon, HyperlinkButton, SelectorBar, SelectorBarItem, ToolTip, DropDownButton, PersonPicture } from 'winuionweb'
import { dashboardKind, dashboardNavigation, isDashboardPage, sharedGithubHeader } from './github-dashboard.js'
import { originalDashboardIcon, copyDashboardSvg } from './github-dashboard-menu.js'

const SOURCE='data-wow-github-toolbar-source'
const HOST='data-wow-github-toolbar'
const modes='button[data-telemetry-action^="code_view.blob.select_"][aria-pressed]'

const density='button[data-telemetry-action^="shared.list_view.select_"][data-telemetry-action$="_density"][aria-pressed]'
const modesGroup='[data-component="SegmentedControl"]:has('+modes+')'
const densityGroup='[data-component="SegmentedControl"]:has('+density+')'
const cloneProtocol='button[data-telemetry-action="code_view.code_menu.select_protocol"][aria-pressed]'
const cloneGroup='[data-component="AnchoredOverlay"] [data-component="SegmentedControl"]:has('+cloneProtocol+')'
const stateGroup=':is([id$="-list-view-metadata"],[id$="-list-view-metadata"] > div):has(>a[href*="state%3Aopen"]):has(>a[href*="state%3Aclosed"])'
const groups=[modesGroup,densityGroup,stateGroup].join(',')
const prFilter='[role="toolbar"] button[data-action-bar-picker-anchor]'
const filters='button:is('+[
  'authors','labels','projects','milestones','assignees','issue-types',
].map(name=>'[data-testid="'+name+'-anchor-button"]').join(',')+'),'+prFilter
const searchFacetButtons=':is([data-testid="desktop-filters"],[data-testid="mobile-filters"]) [data-component="ActionList.Item"] > button[aria-labelledby],button[data-testid="filter-button"][data-telemetry-action="search.filters.open_filter_dialog"],button[data-testid="type-switcher"][data-telemetry-action="search.type_filter.open_menu"]'
const toolbarSubmit='button[data-telemetry-action="shared.filter.submit"]'
const raw='a[data-testid="raw-button"][href]'
const copy='button[data-testid="copy-raw-button"]'
const download='button[data-testid="download-raw-button"]'
const drawerClose=':is(dialog[open],[role=dialog][data-component=Dialog]) button:is([data-component="Dialog.CloseButton"],.Overlay-closeButton)'
const dashboardGroup=`header [data-testid=top-nav-center] [data-component=ButtonGroup]:has(button[id=global-nav-command-palette-button]),header [data-testid=top-nav-right] [data-component=ButtonGroup]:has(button[class*=CopilotMenu__])`
const groupedActions=dashboardGroup.split(',').map(sel=>sel+' :is(button,a[data-component=IconButton][href])').join(',')
const accountPanel='[data-wow-github-search-dialog=dashboard-account]'
const accountActions=accountPanel+' :is(button,a[href]):is([data-component="ActionList.Item"],.ActionListContent,[data-component="Dialog.CloseButton"],.Overlay-closeButton)'
const dashActivity='#dashboard [class^=List__] button:is([data-component=IconButton],[data-testid=action-menu-button])'
const dashButtons=[
  groupedActions,
  drawerClose,
  '#dashboard-preview-menu-button',
  'nav[data-testid=dashboard-repositories] button[data-testid^=dynamic-side-panel-items-]',
  dashActivity,accountActions,
  'header [data-testid=top-nav-left] button[aria-haspopup=dialog]',
  'header [data-testid=top-nav-center] button:is([class*=searchButton__],#global-nav-command-palette-button)',
  'header [data-testid=top-nav-right] :is(button[data-component="ActionMenu.Button"],button[aria-haspopup=menu],#global-nav-more-actions-button,a[data-component=IconButton])',
].join(',')
const actionSelector=[dashButtons,raw,copy,download,filters,toolbarSubmit,searchFacetButtons].join(',')
const text=value=>String(value??'').replace(/\s+/g,' ').trim()

export const isGithubToolbarSource=el=>!!el.closest('['+SOURCE+']')
export const githubToolbarCss=`
[${SOURCE}]:not([${SOURCE}=anchor]){display:none!important}
[${SOURCE}=anchor]{opacity:0!important;pointer-events:none!important}
[${HOST}=filter]{position:absolute;display:grid;align-items:stretch;justify-items:stretch}
[${HOST}=filter][hidden]{display:none!important}
[${HOST}]{display:inline-block;box-sizing:border-box;vertical-align:middle;max-inline-size:100%;min-inline-size:0}
[${HOST}=mode],[${HOST}=states]{overflow:visible}
[${HOST}=action]{display:inline-grid;align-items:center;justify-items:stretch}
`
export const githubToolbarShadowCss=`
:host([data-wow-github-dashboard-group]) .win-btn{border-radius:var(--wow-group-radius)!important;min-inline-size:0!important;min-block-size:0!important;overflow:hidden;text-align:start}
:host([data-wow-github-dashboard-group][data-wow-github-toolbar]) .win-button-content-presenter{padding:0!important;max-width:100%!important;max-height:100%!important;box-sizing:border-box}
.wow-dashboard-group-content{display:flex;align-items:center;justify-content:center;gap:3px;min-width:0;width:100%;height:100%;white-space:nowrap;overflow:hidden}
.wow-dashboard-group-content.has-label{justify-content:start;padding-inline:8px}
.wow-dashboard-group-content > span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wow-dashboard-group-content > svg{flex:0 1 auto;min-width:0;max-width:100%;max-height:100%}
:host([data-wow-github-dashboard-activity]) .win-button-content-presenter{width:100%!important;height:100%!important;padding:0!important;display:grid;place-items:center}
:host([data-wow-github-dashboard-activity]) svg{max-width:100%;max-height:100%}
.wow-dashboard-group-content > kbd{font:inherit;font-size:11px;border:1px solid var(--ControlStrokeColorDefaultBrush);border-radius:3px;padding:0 4px;margin-inline-start:auto;flex:none}

:host([data-wow-github-dashboard-toolbar]) .wow-github-icon .win-button-content-presenter{padding:0!important;width:100%!important;height:100%!important;justify-content:center;max-width:none!important;max-height:none!important}
:host(:is([${HOST}=mode],[${HOST}=density],[${HOST}=states],[${HOST}=clone-protocol])) .win-selector-bar {display:flex;align-items:center;min-width:0;max-width:100%}
:host([${HOST}=clone-protocol]) .win-selector-bar {flex-wrap:wrap}
:host([${HOST}=action]) .win-btn,:host([${HOST}=action]) .win-hyperlink-button {
  min-height:28px;min-width:28px;margin:0;box-sizing:border-box}
:host([${HOST}=action]) .win-button-content-presenter,:host([${HOST}=action]) .win-hyperlink-content-presenter {
  min-height:28px;padding:0 8px}
:host([${HOST}=filter]) .wow-bridge-scope,
:host([${HOST}=filter]) .win-btn {width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;box-sizing:border-box}
:host([${HOST}=filter]) .win-button-content-presenter {width:100%;height:100%;min-height:0;padding:0 8px!important}
.wow-github-filter-label {display:flex;align-items:center;justify-content:center;gap:4px;min-width:0;white-space:nowrap}
.wow-github-filter-label .win-font-icon {flex:none}
:host([${HOST}=action]) .wow-github-icon .win-button-content-presenter {padding:0;width:28px;height:28px}
`

function label(el) {
  const title=el.getAttribute('aria-label')
  if(title)return text(title)
  const ids=el.getAttribute('aria-labelledby')?.split(/\s+/)||[]
  return text(ids.map(id=>document.getElementById(id)?.textContent).join(' ')) || text(el.title||el.textContent)
}

function read(node) {
  if(node.hasAttribute('data-wow-dashboard-split-member'))return null
  if(node.matches(cloneGroup)) {
    const buttons=[...node.querySelectorAll(':scope > li > '+cloneProtocol)]
    if(buttons.length!==node.querySelectorAll('button').length)return null
    const rows=buttons.map(el=>{
      const caption=el.querySelector('[data-text]')?.getAttribute('data-text')||label(el)
      return {el,tag:caption,label:caption,disabled:el.disabled||el.getAttribute('aria-disabled')==='true',
        selected:el.getAttribute('aria-pressed')==='true'}
    })
    const active=rows.filter(row=>row.selected)
    if(rows.length<2||active.length!==1||rows.some(row=>!row.tag)||new Set(rows.map(row=>row.tag)).size!==rows.length)return null
    return {type:'clone-protocol',rows,active:active[0].tag,label:node.getAttribute('aria-label')||'Clone protocol'}
  }
  if(node.matches(stateGroup)) {
    const links=[...node.querySelectorAll(':scope > a[href]')]
    if(links.length!==2 || node.querySelector('button,input,[role=button]'))return null
    const rows=links.map(el=>{
      const url=new URL(el.href,location.href)
      const tag=/(?:^|\s)(?:state|is):(open|closed)(?:\s|$)/.exec(url.searchParams.get('q')||'')?.[1]
      const title=text(el.firstElementChild?.textContent)
      const count=text(el.querySelector('[data-component="CounterLabel"]')?.textContent)
      return {el,tag:url.origin===location.origin&&url.pathname===location.pathname&&tag,
        label:count?title+' '+count:title,selected:el.matches('[aria-current="true"],[aria-current="page"]')}
    })
    if(rows.some(r=>!r.tag||!r.label)||new Set(rows.map(r=>r.tag)).size!==2)return null
    const query=new URLSearchParams(location.search).get('q')||''
    const route=/(?:^|\s)(?:state|is):(open|closed)(?:\s|$)/.exec(query)?.[1]
    const active=rows.find(row=>row.tag===route)||rows.find(row=>row.selected)
    if(!active)return null
    for(const row of rows)row.selected=row===active
    return {type:'states',rows,active:active.tag,label:node.getAttribute('aria-label')||'Status'}
  }
  if(node.matches(groups)) {
    const isDensity=node.matches(densityGroup)
    const buttons=[...node.querySelectorAll(isDensity ? density : modes)]
    const rows=buttons.filter(b=>b.closest('[data-component="SegmentedControl"]')===node)
      .map(el=>({el,tag:el.dataset.telemetryAction,label:label(el),glyph:isDensity ?
        (el.dataset.telemetryAction.endsWith('compact_density')?'\uE8FD':'\uE8F1') : undefined,disabled:el.disabled||el.getAttribute('aria-disabled')==='true',
        selected:el.getAttribute('aria-pressed')==='true'}))
    const active=rows.find(row=>row.selected)
    if(rows.length<2 || rows.some(row=>!row.label) || !active)return null
    return {type:isDensity?'density':'mode',rows,active:active.tag,label:node.getAttribute('aria-label')||(isDensity?'Display density':'File view')}
  }
  const name=label(node) || text(node.getAttribute('aria-describedby')?.split(/\s+/).map(id=>document.getElementById(id)?.textContent).join(' '))
  if(!name)return null
  if(node.matches(dashButtons)){
    if(!isDashboardPage()&&!node.matches(accountActions)&&!(sharedGithubHeader()&&node.matches(drawerClose)))return null
    const grouped=!!node.closest(dashboardGroup)
    const account=node.matches(accountActions)
    const activity=!account&&node.matches(dashActivity)
    if(grouped&&node instanceof HTMLAnchorElement&&(node.origin!==location.origin||node.hasAttribute('download')))return null
    const isDrawerClose=node.matches(drawerClose)
    if(isDrawerClose&&!account&&!Array.from(node.closest('dialog,[role=dialog]')?.querySelectorAll(dashboardNavigation)||[]).some(list=>dashboardKind(list)==='dashboard-drawer'))return null
    const nameText=text(node.querySelector('.Button-content,[data-component=buttonContent],[data-component="ActionList.Item.Label"]')?.innerText)
    const icon=[...node.querySelector('svg.octicon')?.classList||[]].find(v=>v.startsWith('octicon-'))?.slice(8)
    const glyph=isDrawerClose?'\uE711':({search:'\uE721','three-bars':'\uE700','triangle-down':'\uE70D','chevron-down':'\uE70D',gear:'\uE713',plus:'\uE710',
      'issue-opened':'\uE946','git-pull-request':'\uE8AD',repo:'\uE8B7',bell:'\uEA8F',inbox:'\uE715',x:'\uE711',
      'command-palette':'\uE756',command:'\uE756','kebab-horizontal':'\uE712',copilot:'\uE945',pin:'\uE718'})[icon] || (node.hasAttribute('aria-haspopup')?'\uE712':undefined)
    const hasPopup=node.getAttribute('aria-haspopup')||(node.matches('button[data-testid=action-menu-button]')?'menu':undefined)
    const href=node instanceof HTMLAnchorElement&&node.origin===location.origin?node.href:null
    const image=node.querySelector('img')
    let avatar=null
    if(image){try{const photo=new URL(image.currentSrc||image.src); if(photo.protocol==='https:'&&photo.hostname==='avatars.githubusercontent.com'&&!photo.username&&!photo.password)avatar=photo.href}catch{} }
    if(image&&!avatar)return null
    const nativeIcon=(grouped||activity||account)?originalDashboardIcon(node):null
    const trailingSvg=grouped?node.querySelector('[data-component=trailingAction] svg'):null
    const tail=copyDashboardSvg(trailingSvg)
    const keyHint=grouped?text(node.querySelector('kbd')?.textContent):''
    const iconSig=(grouped||activity)?Array.from(node.querySelectorAll('svg path')).map(n=>n.getAttribute('d')).join('|'):''
    if(!avatar&&!glyph&&!nativeIcon&&!nameText&&!node.textContent.trim())return null
    return {type:hasPopup||grouped||activity?'filter':'action',dashboard:true,account,activity,grouped,nativeIcon,tail,keyHint,iconSig,
      caption:grouped?(node.id==='global-nav-command-palette-button'||node.matches('[class*=CopilotMenu__],a[data-component=IconButton]')?undefined:
        text(node.querySelector('[class*=placeholder__],[class*=searchButtonText],.Button-label,[data-component=text]')?.textContent)||nameText||undefined):nameText||(!glyph?text(node.textContent):undefined),
      label:name,glyph,avatar,href,target:node.target,hasPopup,expanded:node.hasAttribute('aria-expanded')?node.getAttribute('aria-expanded')==='true':undefined,
      disabled:node.disabled||node.getAttribute('aria-disabled')==='true'}
  }
  if(node.matches(searchFacetButtons))return {type:'filter',facet:true,label:name,caption:node.matches('[data-testid=type-switcher]')?text(node.querySelector('[data-component=text]')?.textContent||node.textContent):name,
    expanded:node.hasAttribute('aria-expanded')?node.getAttribute('aria-expanded')==='true':undefined,
    hasPopup:node.getAttribute('aria-haspopup')||undefined,disabled:node.disabled||node.getAttribute('aria-disabled')==='true'}
  if(node.matches(filters)) {
    const content=node.querySelector('[data-component="text"]') || node
    const walker=document.createTreeWalker(content,NodeFilter.SHOW_TEXT)
    const segments=[]
    const range=document.createRange()
    for(let n=walker.nextNode();n;n=walker.nextNode()){
      if(n.parentElement?.closest('[class*="VisuallyHidden"],[hidden]'))continue
      range.selectNodeContents(n)
      if(text(n.textContent)&&[...range.getClientRects()].some(r=>r.width>2&&r.height>5))segments.push(text(n.textContent))
    }
    const caption=text([...new Set(segments)].join(' '))
    if(!caption)return null
    return {type:'filter',label:name,caption,hasPopup:node.getAttribute('aria-haspopup')||'dialog',expanded:node.getAttribute('aria-expanded')==='true',
      disabled:node.disabled||node.getAttribute('aria-disabled')==='true'}
  }
  if(node.matches(toolbarSubmit))return {type:'action',label:name,glyph:'\uE721',disabled:node.disabled}
  if(node.matches(raw)) {
    const url=new URL(node.href)
    if(url.origin!==location.origin || !url.pathname.split('/').includes('raw') || url.username || url.password)return null
    return {type:'action',label:name,href:url.href,target:node.target||'_self'}
  }
  if(node.matches(copy)||node.matches(download))return {
    type:'action',label:name,glyph:node.matches(copy)?'\uE8C8':'\uE896',
    disabled:node.disabled||node.getAttribute('aria-disabled')==='true',
  }
  return null
}
const fingerprint=p=>JSON.stringify([p.type,p.grouped,p.iconSig,p.keyHint,p.active,p.label,p.href,p.target,p.glyph,p.avatar,p.disabled,p.caption,p.hasPopup,p.expanded,p.rows?.map(row=>[row.tag,row.label,row.disabled,row.selected])])

export function createGithubToolbar({makeScope}) {
  const current=shallowRef([])
  const entries=new Map()
  let hovered,timer,events
  function leave(){
    clearTimeout(timer)
    events?.abort()
    events=null
    if(hovered)hovered.hover.value=false
    hovered=null
  }
  function enter(entry,event){
    leave()
    if(event.pointerType==='touch'||event.buttons)return
    hovered=entry
    events=new AbortController()
    for(const type of ['scroll','pointercancel','pointerdown','blur','resize','keydown']){
      window.addEventListener(type,leave,{capture:true,signal:events.signal})
    }
    timer=setTimeout(()=>{
      if(hovered===entry&&entry.host.isConnected&&entry.host.matches(':hover'))entry.hover.value=true
      else leave()
    },500)
  }
  function clear(entry) {
    if(hovered===entry)leave()
    entry.anchorObserver?.disconnect()
    if(entry.forwardFocus)entry.node.removeEventListener('focus',entry.forwardFocus)
    if(entry.originalAria===null)entry.node.removeAttribute('aria-hidden')
    else if(entry.originalAria!==undefined)entry.node.setAttribute('aria-hidden',entry.originalAria)
    if(entry.state.value.activity)entry.originalTab===null?entry.node.removeAttribute('tabindex'):entry.node.setAttribute('tabindex',entry.originalTab)
    entry.node.removeAttribute(SOURCE)
    const focus=entry.shadow.activeElement
    entry.host.remove()
    if(focus && entry.node.isConnected)(entry.state.value.rows?.find(row=>row.selected)?.el||entry.node).focus({preventScroll:true})
    entries.delete(entry.node)
  }
  function reset(){
    for(const entry of entries.values())clear(entry)
    current.value=[]
  }
  function sync(enabled){
    const route=location.pathname.split('/')[3]
    if(!enabled || location.hostname!=='github.com'){
      if(entries.size)reset()
      return
    }
    const full=['blob','issues','pulls'].includes(route)||location.pathname==='/search'||isDashboardPage()||sharedGithubHeader()
    const candidates=full?groups+','+actionSelector+','+cloneGroup:cloneGroup
    for(const entry of entries.values()){
      const next=entry.node.isConnected && entry.node.matches(candidates) && read(entry.node)
      if(!next || !entry.host.isConnected){clear(entry);continue}
      entry.position?.()
      const previous=entry.state.value
      if(fingerprint(next)!==fingerprint(previous)||next.rows?.some((row,i)=>row.el!==previous.rows?.[i]?.el))entry.state.value=next
    }
    for(const node of document.querySelectorAll(candidates)){
      if(entries.has(node))continue
      const plan=read(node)
      if(!plan)continue
      const scope=makeScope('span')
      const parent=node.parentElement
      if(!parent)continue
      scope.host.setAttribute(HOST,plan.type)
      if(plan.dashboard)scope.host.dataset.wowGithubDashboardToolbar=''
      if(plan.grouped)scope.host.dataset.wowGithubDashboardGroup=''
      if(plan.activity)scope.host.dataset.wowGithubDashboardActivity=''
      const entry={...scope,node,state:shallowRef(plan),initialTag:plan.active,hover:shallowRef(false)}
      node.after(scope.host)
      scope.host.addEventListener('click',event=>event.stopPropagation())
      scope.host.addEventListener('pointerenter',event=>enter(entry,event))
      scope.host.addEventListener('pointerleave',()=>{if(hovered===entry)leave()})
      if(plan.type==='filter') {
        entry.position=()=>{
          const {width,height}=node.getBoundingClientRect()
          scope.host.hidden=!width||!height
          if(!width||!height)return
          scope.host.style.width=width+'px'
          scope.host.style.height=height+'px'
          scope.host.style.left=node.offsetLeft+'px'
          scope.host.style.top=node.offsetTop+'px'
          if(plan.grouped){
            const css=getComputedStyle(node)
            scope.host.style.setProperty('--wow-group-radius',[css.borderTopLeftRadius,css.borderTopRightRadius,css.borderBottomRightRadius,css.borderBottomLeftRadius].join(' '))
          }
        }
        entry.anchorObserver=new ResizeObserver(entry.position)
        entry.anchorObserver.observe(node)
        entry.anchorObserver.observe(parent)
        entry.forwardFocus=()=>entry.mount.querySelector('.win-btn')?.focus({preventScroll:true})
        node.addEventListener('focus',entry.forwardFocus)
        entry.position()
        if(plan.activity){entry.originalTab=node.getAttribute('tabindex');node.tabIndex=-1}
        entry.originalAria=node.getAttribute('aria-hidden')
        node.setAttribute('aria-hidden','true')
        scope.host.addEventListener('keydown',event=>{
          if(plan.activity&&event.key==='ArrowDown'&&['menu','true'].includes(entry.state.value.hasPopup)){
            event.preventDefault()
            event.stopPropagation()
            if(!event.repeat&&!entry.state.value.expanded&&!entry.state.value.disabled)node.click()
            return
          }
          if(!['ArrowRight','ArrowLeft','Home','End',...(plan.facet?['ArrowUp','ArrowDown']:[])].includes(event.key))return
          event.preventDefault()
          event.stopPropagation()
          node.dispatchEvent(new KeyboardEvent('keydown',{key:event.key,code:event.code,bubbles:true,cancelable:true}))
        })
        node.setAttribute(SOURCE,'anchor')
      } else node.setAttribute(SOURCE,'')
      entries.set(node,entry)
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length || next.some((entry,i)=>entry!==current.value[i]))current.value=next
  }

  function restoreSelection(entry,sender,tag) {
    if(!tag||sender.SelectedItem?.Tag===tag)return
    const selection=Array.from(sender.Items).find(item=>item.Tag===tag)
    if(!selection)return
    entry.restoring=true
    try {sender.SelectedItem=selection}
    finally {entry.restoring=false}
  }

  function choose(entry,sender) {
    const plan=read(entry.node)
    if(entry.restoring || !plan?.rows)return
    const row=plan.rows.find(item=>item.tag===sender.SelectedItem?.Tag)
    if(row?.tag===plan.active)return
    if(row?.el.isConnected && !row.disabled)row.el.click()
    requestAnimationFrame(()=>{
      if(entries.get(entry.node)!==entry)return
      const latest=read(entry.node)
      if(!latest)return
      restoreSelection(entry,sender,latest.active)
    })
  }

  function render(Teleport){
    return current.value.map(entry=>{
      const p=entry.state.value
      const invoke=()=>{if(entry.node.isConnected && !entry.node.disabled)entry.node.click()}
      let controls
      if(p.rows) {
        controls=[h(SelectorBar,{Padding:0,'aria-label':p.label,ref:api=>{if(api)nextTick(()=>restoreSelection(entry,api,entry.state.value.active))},onSelectionChanged:sender=>choose(entry,sender)},{
          default:()=>p.rows.map(row=>h(SelectorBarItem,{key:row.tag,Tag:row.tag,Text:row.glyph?'':row.label,Icon:row.glyph?h(FontIcon,{Glyph:row.glyph,FontSize:16,'aria-hidden':'true'}):undefined,'aria-label':row.label,
            IsSelected:row.tag===entry.initialTag,IsEnabled:!row.disabled,Padding:'9,4,9,4'}))
        })]
      } else if(p.grouped){
        const target=entry.mount.querySelector('.win-btn')
        const svg=p.nativeIcon||(p.glyph?h(FontIcon,{Glyph:p.glyph,FontSize:16,'aria-hidden':'true'}):null)
        controls=[h(Button,{Style:'DefaultButtonStyle',IsEnabled:!p.disabled,'aria-label':p.label,'aria-haspopup':p.hasPopup,
          'aria-expanded':p.expanded,IsTabStop:false,onClick:invoke},
           {default:()=>h('span',{class:['wow-dashboard-group-content',p.caption?'has-label':'']},[svg,p.caption?h('span',p.caption):null,
             p.keyHint?h('kbd',{'aria-hidden':'true'},p.keyHint):null,
             p.tail||((p.hasPopup==='true'||p.hasPopup==='menu')?h(FontIcon,{Glyph:'\uE70D',FontSize:10,'aria-hidden':'true'}):null)])}),
          entry.hover.value&&h(ToolTip,{PlacementTarget:target,Placement:'Bottom',Content:p.label,IsOpen:!!target,CornerRadius:4})]
      } else if(p.account){
        controls=[h(Button,{Style:'SubtleButtonStyle',HorizontalContentAlignment:'Left',Padding:'8,4',
          'aria-label':p.label,'aria-haspopup':p.hasPopup,'aria-expanded':p.expanded,IsEnabled:!p.disabled,onClick:invoke},
          {default:()=>h('span',{style:{display:'flex',alignItems:'center',gap:'8px'}},[p.nativeIcon,p.label])})]
      } else if(p.activity){
        const target=entry.mount.querySelector('.win-btn')
        controls=[h(Button,{
          Width:'100%',Height:'100%',Padding:0,Style:'SubtleButtonStyle',IsEnabled:!p.disabled,
          'aria-label':p.label,'aria-haspopup':p.hasPopup,'aria-expanded':p.expanded,onClick:invoke,
        },{default:()=>p.nativeIcon||(p.glyph?h(FontIcon,{Glyph:p.glyph,FontSize:16,'aria-hidden':'true'}):p.caption)}),
        entry.hover.value&&h(ToolTip,{PlacementTarget:target,Placement:'Top',CornerRadius:4,Content:p.label,IsOpen:!!target})]
      } else if(p.dashboard){
        const popup=p.hasPopup==='true'||p.hasPopup==='menu'
        const control=popup&&p.caption?DropDownButton:Button
        controls=[h(control,{class:p.caption?'wow-dashboard-caption':'wow-github-icon',
          Style:p.caption&&!popup?'DefaultButtonStyle':'SubtleButtonStyle',Padding:p.caption?undefined:0,
          Width:p.caption?undefined:28,Height:p.caption?undefined:28,IsEnabled:!p.disabled,
          'aria-label':p.label,'aria-haspopup':p.hasPopup,'aria-expanded':p.expanded,onClick:invoke,
          Content:p.caption||undefined},!p.caption&&(p.glyph||p.avatar)?{default:()=>p.avatar?h(PersonPicture,{ProfilePicture:p.avatar,Width:22,Height:22,'aria-hidden':'true'}):h(FontIcon,{Glyph:p.glyph,FontSize:16,'aria-hidden':'true'})}:undefined),
          entry.hover.value&&h(ToolTip,{PlacementTarget:entry.mount.querySelector('.win-btn'),Placement:'Top',Content:p.label,IsOpen:!!entry.mount.querySelector('.win-btn'),CornerRadius:4})]
      } else if(p.type==='filter') {
        controls=[h(Button,{
          Style:'SubtleButtonStyle',Padding:0,'aria-label':p.label,'aria-haspopup':p.hasPopup,'aria-expanded':p.expanded,
          IsEnabled:!p.disabled,IsTabStop:false,HorizontalContentAlignment:p.facet?'Left':'Center',VerticalContentAlignment:'Center',onClick:invoke,
        },{default:()=>h('span',{class:'wow-github-filter-label'},[
          p.caption,p.facet&&!p.hasPopup?null:h(FontIcon,{Glyph:'\uE70D',FontSize:10,'aria-hidden':'true'})
        ])})]
      } else if(p.href) {
        controls=[h(HyperlinkButton,{Content:p.label,NavigateUri:p.href,TargetName:p.target,Padding:0,HorizontalContentAlignment:'Center',VerticalContentAlignment:'Center',
          onClick:(_sender,args)=>{
            const event=args?.OriginalEvent
            if(!event||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||!entry.node.isConnected)return
            args.Handled=true
            invoke()
          }})]
      } else {
        const target=entry.mount.querySelector('.win-btn')
        controls=[h(Button,{class:'wow-github-icon',Width:28,Height:28,Padding:0,IsEnabled:!p.disabled,'aria-label':p.label,onClick:invoke},{
          default:()=>h(FontIcon,{Glyph:p.glyph,FontSize:16,'aria-hidden':'true'})
        }),entry.hover.value&&h(ToolTip,{PlacementTarget:target,Placement:'Top',Content:p.label,
          IsOpen:!!target,CornerRadius:4})]
      }
      return h(Teleport,{key:entry.host,to:entry.mount},controls)
    })
  }
  return {current,sync,reset,render}
}
