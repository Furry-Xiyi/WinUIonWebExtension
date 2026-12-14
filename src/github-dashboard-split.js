import {h, shallowRef} from 'vue'
import {AnimatedIcon, Border, Button, DropDownButton, FontIcon, Grid, HyperlinkButton, PersonPicture, SplitButton, TextBlock, ToolTip} from 'winuionweb'
import {githubCopilotLaunch, githubCopilotMenuTrigger} from './github-copilot.js'
import {sharedGithubHeader} from './github-dashboard.js'
import {originalDashboardIcon, copyDashboardSvg} from './github-dashboard-menu.js'

const source='data-wow-dashboard-header-source'
const member='data-wow-dashboard-split-member'
const nodeKey='data-wow-dashboard-header-key'
const host='data-wow-dashboard-header'
const regions='[data-testid=top-nav-left],[data-testid=top-nav-center],[data-testid=top-nav-right]'
const trailingIcon='[data-component=trailingAction] svg,.octicon-triangle-down,.octicon-chevron-down'
const groupSelector='[data-component=ButtonGroup]'
const excluded='dialog,[role=dialog],[role=menu],[popover],[data-component=Tooltip],template,[hidden],[inert]'
const clean=s=>String(s??'').trim().replace(/\s+/g,' ')
export const isDashboardSplitSource=el=>!!el.closest('['+member+']')
export const dashboardSplitCss=`
[${source}=static]{position:relative!important}
[${source}]{box-sizing:border-box}
[${member}]{opacity:0!important;pointer-events:none!important}
[${host}]{position:absolute!important;inset:0;display:block!important;z-index:1;pointer-events:none!important;box-sizing:border-box}
`
export const dashboardSplitShadowCss=`
:host([${host}]) .wow-bridge-scope{width:100%;height:100%;box-sizing:border-box;pointer-events:none}
.wow-dashboard-header-grid,.wow-dashboard-header-background{position:absolute!important;inset:0;pointer-events:none!important}
.wow-dashboard-header-item[data-wow-header-kind=divider]{pointer-events:none}
.wow-dashboard-header-item{position:absolute;pointer-events:auto;box-sizing:border-box;min-width:0;min-height:0}
.wow-dashboard-header-item>.win-btn,.wow-dashboard-header-item>.win-hyperlink-button,
.wow-dashboard-header-item>.win-split-button,
.wow-dashboard-header-item>.win-dropdown-button{width:100%!important;height:100%!important;min-height:0!important;min-width:0!important;margin:0!important}
.wow-dashboard-header-item .win-split-root-grid{width:100%!important;height:100%!important;grid-template-columns:minmax(0,1fr) 1px var(--wow-split-secondary)!important;grid-template-rows:minmax(0,1fr)!important}
.wow-dashboard-header-item :is(.win-button-content-presenter,.win-hyperlink-content-presenter){padding:0!important;overflow:hidden;min-width:0!important}
.wow-dashboard-header-item .win-split-secondary-button .win-button-content-presenter{visibility:hidden}
/* Share one package Button fill across both hit targets. Painting the two
   translucent SplitButton backgrounds over the root compounds the hover. */
.wow-dashboard-header-item[data-wow-header-split] .win-split-root-grid{background:var(--ButtonBackground,var(--ControlFillColorDefaultBrush))!important;border-radius:var(--ControlCornerRadius,4px)}
.wow-dashboard-header-item[data-wow-header-split] .win-split-root-grid:hover{background:var(--ButtonBackgroundPointerOver,var(--ControlFillColorSecondaryBrush))!important}
.wow-dashboard-header-item[data-wow-header-split] .win-split-root-grid:active{background:var(--ButtonBackgroundPressed,var(--ControlFillColorTertiaryBrush))!important}
.wow-dashboard-header-item[data-wow-header-split] :is(.win-split-primary-background,.win-split-secondary-background){background:transparent!important}
.wow-dashboard-header-item[data-wow-header-split] .win-split-root-grid:not(:hover) .win-split-divider{background:transparent!important}
.wow-dashboard-header-item[data-wow-header-split] :is(.win-split-primary-border,.win-split-secondary-border)::after{background:none!important}
.wow-dashboard-top-content,.wow-dashboard-split-secondary{display:flex;gap:6px;align-items:center;justify-content:center;min-width:0;box-sizing:border-box;overflow:hidden}
.wow-dashboard-header-item[data-wow-header-kind=picture]{cursor:pointer;border-radius:50%;outline-offset:2px}
.wow-dashboard-header-item[data-wow-header-kind=picture]:focus-visible{outline:2px solid var(--FocusStrokeColorOuterBrush)}
.wow-dashboard-header-item .win-dropdown-root-grid{width:100%;height:100%;grid-template-columns:1fr auto!important}
.wow-dashboard-header-item .win-dropdown-content-presenter{display:grid;place-items:center}
.wow-dashboard-header-item .wow-dashboard-navigation-glyph{align-self:center;justify-self:center;margin:auto!important;position:relative;top:1px}
.wow-dashboard-header-item .wow-dashboard-navigation-glyph :is(.win-animated-icon-grid,.win-animated-icon-visual){display:grid;place-items:center}
.wow-dashboard-header-item .win-dropdown-chevron{margin:0 7px 0 2px!important}
.wow-dashboard-top-content{width:100%;height:100%;white-space:nowrap}
.wow-dashboard-top-content.has-label{padding:0 var(--wow-header-padding,10px);justify-content:flex-start}
.wow-dashboard-top-content>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wow-dashboard-top-content>kbd{font:inherit;font-size:11px;border:1px solid var(--ControlStrokeColorDefaultBrush);border-radius:3px;padding:0 4px;flex:none}
.wow-dashboard-split-secondary{color:var(--TextFillColorPrimaryBrush);position:absolute;inset-block:0;inset-inline-end:0;width:var(--wow-split-secondary);pointer-events:none}
.wow-dashboard-top-content>svg,.wow-dashboard-split-secondary>svg{min-width:0;flex:0 1 auto;max-width:100%;max-height:100%}
.wow-dashboard-header-badge{position:absolute;pointer-events:none}
.wow-dashboard-header-item .wow-dashboard-divider{width:100%;height:100%}
.wow-dashboard-top-caption{display:flex;align-items:center;height:100%;white-space:nowrap;overflow:hidden}
`
const icons={search:'\uE721','three-bars':'\uE700','command-palette':'\uE756',copilot:'\uE945',plus:'\uE710',
  'issue-opened':'\uE946','git-pull-request':'\uE8AD',repo:'\uE8B7',inbox:'\uE715',bell:'\uEA8F','chevron-down':'\uE70D'}
function label(n){
  return clean(n.getAttribute('aria-label')||n.getAttribute('title')||
    n.getAttribute('aria-labelledby')?.split(/\s+/).map(id=>document.getElementById(id)?.textContent).join(' ')||n.textContent)
}
function box(n){
  if(!n||n.closest(excluded))return
  const r=n.getBoundingClientRect()
  if(r.width<10||r.height<10||getComputedStyle(n).visibility!=='visible')return
  return r
}
function notificationDot(node){
  if(!node.matches('[class*=notificationIndicator__]'))return null
  for(const pseudo of ['::after','::before']){
    const css=getComputedStyle(node,pseudo),size=parseFloat(css.width)
    if(css.content==='none'||css.content==='normal'||size<3||size>18||!Number.isFinite(size)||css.backgroundColor==='rgba(0, 0, 0, 0)')continue
    return {size,top:parseFloat(css.top)||0,right:parseFloat(css.right)||0}
  }
  return null
}
function isVisualLink(node){return node instanceof HTMLAnchorElement&&['https:','http:'].includes(node.protocol)&&!node.hasAttribute('download')}
function isToolbarIcon(unit){
  return isVisualLink(unit.node)&&!unit.caption&&
    (unit.node.getAttribute('data-component')==='IconButton'||
      (unit.r.width<=52&&unit.node.closest('[data-testid=top-nav-right]')&&unit.node.querySelector('svg')))
}
function activateAnchor(anchor,event){
  if(!event||(!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey)){
    anchor.click()
    return
  }
  const {ctrlKey,metaKey,shiftKey,altKey}=event
  anchor.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,ctrlKey,metaKey,shiftKey,altKey,view:window}))
}
function topology(header){
  const parts=[...header.querySelectorAll(regions)]
  if(parts.length<3)return
  const area=header.getBoundingClientRect(),units=[],paired=new Set()
  if(area.height<20||area.height>130)return
  function add(unit){units.push(unit);for(const n of [unit.node,unit.secondary])if(n)paired.add(n)}
  for(const group of parts.flatMap(p=>[...p.querySelectorAll(groupSelector)])){
    const secondary=group.querySelector('#global-nav-command-palette-button,'+githubCopilotMenuTrigger)
    const search=secondary?.id==='global-nav-command-palette-button'
    const node=search?group.querySelector('button[class*=searchButton__]'):githubCopilotLaunch(secondary,group)
    const a=box(node),b=box(secondary)
    if(!a||!b||Math.abs(a.top-b.top)>3||Math.abs(a.right-b.left)>5||node.disabled||secondary.disabled||
       node.getAttribute('aria-disabled')==='true'||secondary.getAttribute('aria-disabled')==='true')continue
    if(node instanceof HTMLAnchorElement&&!isVisualLink(node))continue
    const name=label(node),secondaryName=label(secondary)
    if(!name||!secondaryName)continue
    add({node,secondary,name,secondaryName,search,special:'split',r:{left:a.left,top:a.top,width:b.right-a.left,height:a.height},secondaryWidth:b.width,
      contentInset:search?Math.max(0,(node.querySelector('svg')?.getBoundingClientRect().left??a.left)-a.left):0,
      caption:search?clean(node.querySelector('[class*=placeholder__],.Button-label,[data-component=text]')?.textContent.replace(node.querySelector('kbd')?.textContent||'\u0000','')):'',
      shortcut:search?clean(node.querySelector('kbd')?.textContent):''})
  }
  for(const part of parts){
    for(const trigger of part.querySelectorAll(githubCopilotMenuTrigger)){
      const primary=githubCopilotLaunch(trigger,part)
      if(!primary||paired.has(trigger)||paired.has(primary))continue
      const a=box(primary),b=box(trigger)
      if(!a||!b)continue
      add({node:primary,secondary:trigger,name:label(primary),secondaryName:label(trigger),special:'split',
        r:{left:a.left,top:a.top,width:b.right-a.left,height:a.height},secondaryWidth:b.width,caption:'',shortcut:''})
    }
    for(const node of part.querySelectorAll('[class*=itemDivider__],[role=separator]')){
      const r=node.getBoundingClientRect()
      if(r.width>0&&r.width<=4&&r.height>=10&&r.top>=area.top&&r.bottom<=area.bottom)add({node,r,special:'divider'})
    }
    for(const node of part.querySelectorAll('button,a[href], summary')){
      const r=box(node)
      if(!r||paired.has(node)||r.top<area.top-4||r.bottom>area.bottom+4||r.left<area.left-4||r.right>area.right+4)continue
      if(node instanceof HTMLAnchorElement&&!isVisualLink(node))continue
      const name=label(node),icon=node.querySelector('svg')
      const shortName=clean(node.querySelector('[class*=placeholder__],[class*=searchButtonText],.Button-label,[data-component=text]')?.textContent)
      let avatar
      const image=node.querySelector('img')
      if(image)try{
        const u=new URL(image.currentSrc||image.src)
        if(u.protocol==='https:'&&u.hostname==='avatars.githubusercontent.com'&&!u.username&&!u.password)avatar=u.href
      }catch{}
      if(!name&&!icon&&!avatar)continue
      const caption=r.width>=82?(shortName||(!icon&&!avatar?clean(node.textContent):'')):''
      const popup=node.getAttribute('aria-haspopup')||undefined
      const special=avatar?'picture':popup&&node.querySelector('svg.octicon-plus')?'dropdown':undefined
      add({node,r,name:name||'GitHub',caption,avatar,special,badge:notificationDot(node),shortcut:caption?clean(node.querySelector('kbd')?.textContent):'',popup,
        expanded:node.getAttribute('aria-expanded')||(node.closest('[data-testid=top-nav-left]')&&node.matches('button[aria-haspopup=dialog]')&&document.querySelector('[data-wow-github-search-dialog=dashboard-drawer]')?'true':null),disabled:node.disabled||node.getAttribute('aria-disabled')==='true'})
    }
    for(const node of part.querySelectorAll('nav[data-component=Breadcrumbs] [aria-current]:not(a):not(button)')){
      const r=box(node)
      const name=label(node)
      if(r&&name&&!node.querySelector('a,button'))add({node,r,name,special:'caption'})
    }
  }
  return units.length?{units:units.sort((a,b)=>a.r.left-b.r.left),area}:null
}

export function createDashboardSplit({makeScope,openCopilot}){
  const current=shallowRef([])
  const tip=shallowRef(null)
  let entry,nextKey=1,pendingTip,tipTimer
  function hideTip(){clearTimeout(tipTimer);pendingTip=null;tip.value=null}
  function scheduleTip(event,unit){
    if(event.pointerType==='touch'||event.buttons)return
    const item=event.currentTarget
    const anchor=event.target.closest?.('.win-btn,.win-hyperlink-button')||item.querySelector('.win-dropdown-button,.win-btn,.win-hyperlink-button')||item
    const secondary=!!anchor.closest('.win-split-secondary-button')
    const label=secondary?unit.secondaryName:unit.name
    if(!label||pendingTip?.anchor===anchor&&pendingTip.label===label)return
    hideTip();pendingTip={anchor,label}
    tipTimer=setTimeout(()=>{if(anchor.isConnected&&anchor.matches(':hover')&&pendingTip?.anchor===anchor)tip.value=pendingTip},500)
  }
  const keys=new WeakMap()
  const key=node=>{if(!keys.has(node))keys.set(node,String(nextKey++));return keys.get(node)}
  function unmark(e,node){
    const old=e.original.get(node)
    if(!old)return
    node.removeAttribute(member)
    node.removeAttribute(nodeKey)
    node.removeAttribute('data-wow-dashboard-menu-kind')
    node.removeEventListener('focus',old.focus)
    for(const [k,v] of old.attrs)v===null?node.removeAttribute(k):node.setAttribute(k,v)
    e.original.delete(node)
  }
  function reset(){
    if(!entry)return
    const e=entry;entry=null
    e.observer?.disconnect()
    hideTip()
    e.controller?.abort()
    for(const node of [...e.original.keys()])unmark(e,node)
    e.header.removeAttribute(source)
    e.host.remove()
    current.value=[]
  }
  function sync(enabled){
    const header=enabled&&sharedGithubHeader()
    if(!header){reset();return}
    if(entry&&entry.header!==header)reset()
    const plan=topology(header)
    if(!plan){reset();return}
    if(!entry){
      const scope=makeScope('div')
      const e={...scope,header,original:new Map(),state:shallowRef(plan),signature:''}
      scope.host.setAttribute(host,'')
      header.setAttribute(source,getComputedStyle(header).position==='static'?'static':'positioned')
      header.append(scope.host)
      entry=e;current.value=[e]
      scope.host.addEventListener('click',event=>event.stopPropagation())
      e.observer=new ResizeObserver(()=>{if(entry===e)sync(true)})
      e.observer.observe(header)
      e.controller=new AbortController()
      for(const type of ['scroll','pointercancel','pointerdown','blur','resize'])window.addEventListener(type,hideTip,{capture:true,signal:e.controller.signal})
      window.addEventListener('keydown',hideTip,{capture:true,signal:e.controller.signal})
      const relay=()=>requestAnimationFrame(()=>{if(entry===e)sync(true)})
      window.addEventListener('resize',relay,{signal:e.controller.signal})
      window.visualViewport?.addEventListener('resize',relay,{signal:e.controller.signal})
      for(const node of header.querySelectorAll('button,a[href]'))e.observer.observe(node)
      for(const region of header.querySelectorAll(regions))e.observer.observe(region)
    }
    const e=entry
    const seen=new Set()
    for(const unit of plan.units){
      for(const node of [unit.node,unit.secondary]){
        if(!node||unit.special==='divider')continue
        seen.add(node)
        const id=key(unit.node)
        if(node.matches('button[aria-haspopup=dialog]')&&node.closest('[data-testid=top-nav-left]'))node.setAttribute('data-wow-dashboard-menu-kind','navigation')
        if(unit.special==='picture')node.setAttribute('data-wow-dashboard-menu-kind','account')
        else if(unit.special==='split'&&!unit.search&&unit.secondary===node)node.setAttribute('data-wow-dashboard-menu-kind','copilot')
        if(e.original.has(node))continue
        const forward=()=>{
          const target=e.mount.querySelector('[data-wow-header-control="'+id+'"]')
          const focusable=target?.getAttribute('role')==='button'?target:target?.querySelector(':is(.win-split-button,.win-btn,.win-hyperlink-button)')
          focusable?.focus({preventScroll:true})
        }
        e.original.set(node,{attrs:new Map(['aria-hidden','tabindex'].map(n=>[n,node.getAttribute(n)])),focus:forward})
        node.setAttribute(member,'')
        node.setAttribute(nodeKey,id)
        node.setAttribute('aria-hidden','true')
        node.setAttribute('tabindex','-1')
        node.addEventListener('focus',forward)
      }
    }
    for(const old of [...e.original.keys()])if(!seen.has(old))unmark(e,old)
    const signature=JSON.stringify(plan.units.map(u=>[key(u.node),u.secondary&&key(u.secondary),u.r.left-plan.area.left,u.r.top-plan.area.top,u.r.width,u.r.height,u.secondaryWidth,u.secondary?.getAttribute('aria-expanded'),u.caption,u.special,u.name,u.secondaryName,u.expanded,u.disabled,u.avatar,u.shortcut,u.contentInset,u.badge]))
    if(signature!==e.signature){hideTip();e.signature=signature;e.state.value=plan}
  }
  function iconFor(node){
    const svg=node.querySelector('svg')
    const oct=[...svg?.classList||[]].find(x=>x.startsWith('octicon-'))?.slice(8)
    return originalDashboardIcon(node)||copyDashboardSvg(svg)||(icons[oct]?h(FontIcon,{Glyph:icons[oct],FontSize:16,'aria-hidden':'true'}):null)
  }
  function contents(u){
    const navigation=u.node.closest('[data-testid=top-nav-left]')&&u.node.matches('button[aria-haspopup=dialog]')
    const icon=navigation?h(AnimatedIcon,{class:'wow-dashboard-navigation-glyph',Source:'AnimatedGlobalNavigationButtonVisualSource',Width:20,Height:20,
      FallbackIconSource:{kind:'FontIcon',Glyph:'\uE700',FontSize:16},
      'AnimatedIcon.State':u.expanded==='true'?'Pressed':'Normal',IsHitTestVisible:false,'aria-hidden':'true'}):iconFor(u.node)
    return h('span',{class:['wow-dashboard-top-content',u.caption?'has-label':'']},[
      icon,
      u.caption?h('span',u.caption):null,
      u.shortcut?h('kbd',{'aria-hidden':'true'},u.shortcut):null,
      u.node.querySelector('svg')!==u.node.querySelector(trailingIcon)?copyDashboardSvg(u.node.querySelector(trailingIcon)):null
    ])
  }
  function render(Teleport){
    return current.value.map(e=>{
      // Keep the pressed WinUI button mounted when React replaces both
      // native Copilot nodes while dismissing the menu on pointerdown.
      const renderKey=u=>u.special==='split'&&!u.search?'copilot':key(u.node)
      const layoutKey=e.state.value.units.map(renderKey).join('|')
      return h(Teleport,{key:e.host,to:e.mount},[h(Grid,{key:layoutKey,class:'wow-dashboard-header-grid',Width:'100%',Height:'100%'},{
        default:()=>{const {units,area}=e.state.value;return [
          ...units.map(u=>{
            const style={left:u.r.left-area.left+'px',top:u.r.top-area.top+'px',width:u.r.width+'px',height:u.r.height+'px',
              ...(u.secondary?{'--wow-split-secondary':u.secondaryWidth+'px','--wow-header-padding':(u.contentInset||10)+'px'}:{})}
            const toolbarIcon=isToolbarIcon(u)
            const invoke=(_sender,args)=>{
              if(u.special==='split'&&!u.search){hideTip();openCopilot(u.secondary,u.node);return}
              if(!u.node.isConnected||u.disabled)return
              if(toolbarIcon)activateAnchor(u.node,args?.OriginalEvent)
              else u.node.click()
            }
            let children,activation
            if(u.special==='split'){
              const secondaryIcon=u.search?iconFor(u.secondary):copyDashboardSvg(u.secondary.querySelector(trailingIcon))
              children=[h(SplitButton,{Width:'100%',Height:'100%',MinWidth:0,MinHeight:0,Padding:0,
                Flyout:{ShowAt:()=>{hideTip();if(u.secondary.isConnected)u.secondary.click()}},
                'aria-label':u.name+' / '+u.secondaryName,'aria-expanded':u.secondary.getAttribute('aria-expanded')??undefined,onClick:invoke},{default:()=>contents(u)}),
                h('span',{'aria-hidden':'true',class:'wow-dashboard-split-secondary'},secondaryIcon?[secondaryIcon]:[h(FontIcon,{Glyph:u.search?'\uE756':'\uE70D',FontSize:12})])]
            }else if(u.special==='dropdown'){
              const trigger=u.node
              children=[h(DropDownButton,{Width:'100%',Height:'100%',MinWidth:0,MinHeight:0,Padding:0,Style:'DefaultButtonStyle',
                Flyout:{ShowAt:()=>{hideTip();if(trigger.isConnected)trigger.click()}},IsEnabled:!u.disabled,
                'aria-label':u.name,'aria-haspopup':'menu','aria-expanded':trigger.getAttribute('aria-expanded')==='true',
              },{default:()=>iconFor(u.node)})]
            }else if(u.special==='picture'){
              const size=Math.min(u.r.width,u.r.height)
              children=[h(PersonPicture,{Width:size,Height:size,ProfilePicture:u.avatar,IsTabStop:false,'aria-hidden':'true'})]
              activation={role:'button',tabindex:u.disabled?-1:0,'aria-label':u.name,'aria-haspopup':'menu','aria-expanded':u.expanded==='true',
                onClick:()=>{hideTip();invoke()},onKeydown:event=>{
                  if(!['Enter',' ','ArrowDown'].includes(event.key))return
                  event.preventDefault();event.stopPropagation()
                  if(!event.repeat)invoke()
                }}
            }else if(u.special==='divider'){
              children=[h(Border,{class:'wow-dashboard-divider',Background:'{ThemeResource DividerStrokeColorDefaultBrush}',IsHitTestVisible:false,'aria-hidden':'true'})]
            }else if(u.special==='caption'){
              children=[h(TextBlock,{class:'wow-dashboard-top-caption',Text:u.name,TextWrapping:'NoWrap'})]
            }else if(isVisualLink(u.node)&&!toolbarIcon){
              children=[h(HyperlinkButton,{Width:'100%',Height:'100%',Padding:0,NavigateUri:u.node.href,TargetName:u.node.target||'_self',
                'aria-label':u.name,IsEnabled:!u.disabled,onClick:(_sender,args)=>{
                  const event=args?.OriginalEvent
                  if(!event||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey||event.button!==0)return
                  args.Handled=true;invoke()
                }},{default:()=>contents(u)})]
            }else{
              children=[h(Button,{Width:'100%',Height:'100%',Padding:0,Style:u.avatar?'SubtleButtonStyle':'DefaultButtonStyle',
                IsEnabled:!u.disabled,'aria-label':u.name,'aria-haspopup':u.popup,'aria-expanded':u.expanded??undefined,onClick:invoke},{default:()=>contents(u)})]
            }
            if(u.badge)children.push(h(Border,{class:'wow-dashboard-header-badge',Width:u.badge.size,Height:u.badge.size,CornerRadius:u.badge.size,Background:'{ThemeResource AccentFillColorDefaultBrush}',IsHitTestVisible:false,style:{top:u.badge.top+'px',right:u.badge.right+'px'}}))
            const kind=u.special||(toolbarIcon?'icon-button':undefined)
            return h('div',{key:renderKey(u),class:'wow-dashboard-header-item','data-wow-header-control':key(u.node), 'data-wow-header-kind':kind,...activation,
              ...(u.special==='divider'||u.special==='caption'?{}:{onPointermove:event=>scheduleTip(event,u),onPointerleave:hideTip,onPointercancel:hideTip,...(activation?.onClick?{}:{onClick:hideTip})}),
              ...(u.special==='split'?{'data-wow-header-split':u.search?'search':'copilot'}:u.special==='dropdown'?{'data-wow-header-dropdown':'create'}:{}),style},children)
          }),
          tip.value?h(ToolTip,{PlacementTarget:tip.value.anchor,Placement:'Bottom',Content:tip.value.label,CornerRadius:4,IsOpen:true}):null
        ]}
      })])
    })
  }
  return {current,sync,reset,render}
}
