import { h, nextTick, shallowRef } from 'vue'
import { Border, Button, MenuFlyout, PersonPicture, StackPanel, TextBlock } from 'winuionweb'
import { MenuFlyoutItem, MenuFlyoutSeparator, MenuFlyoutSubItem, ToggleMenuFlyoutItem, RadioMenuFlyoutItem } from 'winuionweb/runtime'
import { currentCopilotLaunch, githubCopilotPanelVisible, githubCopilotMenuTrigger, preloadGithubCopilot } from './github-copilot.js'
import { isDashboardPage, sharedGithubHeader } from './github-dashboard.js'

const previewTrigger='#dashboard #dashboard-preview-menu-button'
const lateTrigger=[
  'header [data-testid=top-nav-right] button:is([aria-haspopup=menu],[aria-haspopup=true],[data-component="ActionMenu.Button"],#global-nav-more-actions-button)',
  'header [data-testid=top-nav-right] '+githubCopilotMenuTrigger,
  '#dashboard button[data-testid=action-menu-button]',
  '#dashboard [class^=List__] button[data-component=IconButton]:is([aria-haspopup=true],[aria-haspopup=menu])',
].join(',')
const panelSelector='[role=menu],[data-component="ActionMenu.List"]'
const mark='data-wow-dashboard-menu-source'
const chromeMark='data-wow-dashboard-menu-chrome'
const accountMenu='[data-component="ActionList"],ul.ActionListWrap'
const accountFrame='[data-testid*=user-menu],[data-testid*=account-menu],[class*=UserMenu__],[class*=AccountMenu__]'
const openingMark='data-wow-dashboard-menu-opening'
const appearanceLink='a[href^="/settings/appearance"],a[href^="https://github.com/settings/appearance"]'
const otherAccountLink='a[href^="/settings/accessibility"],a[href^="/settings/copilot"],a[href^="https://github.com/settings/accessibility"],a[href^="https://github.com/settings/copilot"]'
const accountSignature=':has('+appearanceLink+'):has('+otherAccountLink+')'
const accountOverlay=':is([role=menu],[popover],.Overlay,[data-component=AnchoredOverlay],[data-component="ActionMenu.Overlay"],[data-component=Overlay])'+accountSignature
const existingMark='data-wow-dashboard-menu-existing'
const frameSelector='.Overlay,[data-component="AnchoredOverlay"],[data-component="ActionMenu.Overlay"],anchored-position'
const stagedFrame='[data-component="ActionMenu.Overlay"],[data-component="AnchoredOverlay"]:not([role=dialog]),anchored-position'
const nativeIconTag=new Set(['svg','g','path','circle','ellipse','rect','line','polyline','polygon'])
const nativeIconAttrs=['viewBox','width','height','fill','fill-rule','stroke','stroke-width','stroke-linecap','stroke-linejoin','clip-rule','opacity','d','x','y','x1','x2','y1','y2','cx','cy','r','rx','ry','points','transform']
const clean=value=>String(value??'').trim().replace(/\s+/g,' ')
export const dashboardMenuShadowCss=
  '.wow-account-status-icon{width:16px;height:16px;display:inline-block;flex:0 0 16px;object-fit:contain;font-size:15px;line-height:16px}' +
  '.wow-account-status-content{display:grid;align-items:center;gap:8px;width:100%;min-width:0;text-align:start}' +
  '.wow-account-status-text{display:block;min-width:0;width:100%}' +
  '.wow-account-menu-item{text-align:start}' +
  '.wow-account-menu-item .win-menu-flyout-label{text-align:start}' +
  '.wow-account-menu-item[style*="--wow-account-badge"]::after{content:var(--wow-account-badge);margin-inline-start:auto;padding:0 6px;border:1px solid var(--ControlStrokeColorDefaultBrush);border-radius:10px;font-size:12px;white-space:nowrap}'
export const dashboardMenuCss=
  '['+mark+'],['+chromeMark+']{opacity:0!important;visibility:hidden!important;pointer-events:none!important;background:none!important;border-color:transparent!important;box-shadow:none!important;backdrop-filter:none!important}' +
  '['+chromeMark+']::before,['+chromeMark+']::after{display:none!important}' +
  // Conceal newly mounted native menus before the page can paint them. Geometry stays measurable.
  'html['+openingMark+'] :is('+panelSelector+'):not(['+existingMark+']),' +
  'html['+openingMark+'] :is('+stagedFrame+'):not(['+existingMark+']),' +
  'html['+openingMark+'] :is('+frameSelector+'):has(:is('+panelSelector+'):not(['+existingMark+']))' +
  '{opacity:0!important;pointer-events:none!important;animation:none!important;transition:none!important}' +
  'html['+openingMark+'=account] :is('+accountMenu+','+accountFrame+','+accountOverlay+'):not(['+existingMark+']),' +
  'html['+openingMark+'=account] :is('+frameSelector+'):has(:is('+accountMenu+'):not(['+existingMark+']))' +
  '{opacity:0!important;pointer-events:none!important;animation:none!important;transition:none!important}'

export function originalDashboardIcon(action,node=action){
  const svg=action.querySelector('svg.octicon,[data-component="ActionList.LeadingVisual"] svg,.ActionListItem-visual--leading svg')||
    node.querySelector('svg.octicon,[data-component="ActionList.LeadingVisual"] svg,.ActionListItem-visual--leading svg')
  if(!svg||svg.closest('kbd,[data-component="ActionList.TrailingVisual"],.ActionListItem-visual--trailing'))return
  return copyDashboardSvg(svg)
}

export function copyDashboardSvg(svg){
  if(!svg||svg.querySelectorAll('*').length>28)return
  function copy(el){
    if(!nativeIconTag.has(el.localName))return null
    const props={}
    for(const attr of nativeIconAttrs){
      const raw=el.getAttribute(attr)
      if(raw===null||/url\s*\(|[<>]/i.test(raw))continue
      props[attr]=raw
    }
    if(el===svg)Object.assign(props,{'aria-hidden':'true',focusable:'false',width:props.width||16,height:props.height||16,fill:props.fill||'currentColor'})
    return h(el.localName,props,[...el.children].map(copy).filter(Boolean))
  }
  return copy(svg)
}

function measureMenu(list){
  const frame=list.closest(frameSelector)||list
  const box=frame.getBoundingClientRect()
  const r=list.getBoundingClientRect()
  const bounded=box.width>=r.width-1&&box.width<=r.width+36&&box.height>=r.height-1&&box.height<=r.height+36
  const target=bounded?frame:list
  const raw=target.getBoundingClientRect()
  const css=getComputedStyle(target)
  const width=raw.width>=48?raw.width:parseFloat(css.width)
  const chrome=frame===list||bounded||frame.matches(stagedFrame)?frame:list
  const edges=['paddingLeft','paddingTop','paddingRight','paddingBottom']
  const inner=target===list?null:getComputedStyle(list)
  const padding=edges.map(edge=>Math.max(0,(parseFloat(css[edge])||0)+(inner?parseFloat(inner[edge])||0:0))).join(',')
  return {chrome,style:{Padding:padding,
    ...(Number.isFinite(width)&&width>=48?{Width:width,MinWidth:width,MaxWidth:width}:{})
  }}
}

function read(list,preview,depth=0,budget={remaining:48},account=false,copilot=false){
  if(depth>3||list.querySelector('input:not([type=hidden]),textarea,select,[role=searchbox],[role=combobox]'))return null
  const roles='[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],[role=separator]'
  let all=[...list.querySelectorAll(roles)].filter(n=>n.closest(panelSelector)===list)
  if(!all.length&&(account||copilot)&&list.matches(accountMenu)){
    all=[...list.querySelectorAll('a[href],button,[role=separator]')].filter(n=>n.closest(accountMenu)===list&&!n.closest('[hidden],[aria-hidden=true]'))
  }
  if(!all.length||all.length>32||(budget.remaining-=all.length)<0)return null
  const items=[]
  for(const node of all){
    if(node.matches('[role=separator]')){
      if(items.length&&!items.at(-1).separator)items.push({node,separator:true})
      continue
    }
    const action=node.matches('a[href],button')?node:node.querySelector('a[href],button')||node
    if(action instanceof HTMLAnchorElement&&(!['https:','http:'].includes(action.protocol)||action.hasAttribute('download')))return null
    if(preview&&!(action instanceof HTMLButtonElement))return null
    const type=node.getAttribute('role')
    const checked=node.getAttribute('aria-checked')??action.getAttribute('aria-checked')
    const check=type==='menuitemcheckbox'||type==='menuitemradio'
    if(check&&!['true','false'].includes(checked))return null
    const submenuCommand=copilot&&node.matches('[data-telemetry-action="copilot.menu.open_download_menu"]')
    const childId=action.getAttribute('aria-controls')||node.getAttribute('aria-controls')
    const controlled=childId&&document.getElementById(childId)
    const child=controlled&&list.contains(controlled)&&controlled.matches(panelSelector)&&controlled!==list?controlled:null
    let children
    if(action.matches('[aria-haspopup]:not([aria-haspopup=false]),[aria-expanded=true]')||child){
      if(child&&!preview&&!check)children=read(child,false,depth+1,budget,account,copilot)
      if(!children&&!submenuCommand&&(!account||preview||check||!action.matches('button,a[href]')))return null
    }
    const ownLabel=node.querySelector('.ActionListItem-label,[data-component="ActionList.Item.Label"]')
    const label=clean((ownLabel&&!child?.contains(ownLabel)?ownLabel.textContent:null)||action.getAttribute('aria-label')||(child?null:node.textContent))
    if(!label||label.length>135)return null
    const keyhint=clean(node.querySelector('kbd')?.textContent)
    items.push({node:action,label,keyhint,icon:originalDashboardIcon(action,node),type,checked:checked==='true',children,group:node.closest('[role=group]'),
      nativeSubmenu:submenuCommand,disabled:action.disabled||node.getAttribute('aria-disabled')==='true'})
  }
  if(items.at(-1)?.separator)items.pop()
  return items.length?items:null
}

function findRichAccount(trigger,anchor){
  const reference=anchor.getBoundingClientRect()
  const controlled=document.getElementById(trigger.getAttribute('aria-controls')||'')
  const candidates=new Set(controlled?[controlled]:[])
  for(const link of document.querySelectorAll(appearanceLink)){
    for(let parent=link.parentElement,i=0;parent&&i<8;parent=parent.parentElement,i++){
      if(parent.matches(accountSignature))candidates.add(parent)
    }
  }
  return [...candidates].filter(n=>{
    if(!n.matches(accountSignature)||n.contains(trigger)||n.closest('[hidden],[inert],[aria-hidden=true],dialog[open],[role=dialog][data-component=Dialog]'))return false
    const r=n.getBoundingClientRect()
    return r.width>=185&&r.width<=540&&r.height>=215&&r.top>=reference.top-8&&r.top<=reference.bottom+75&&
      Math.abs(r.right-reference.right)<=112
  }).sort((a,b)=>{
    if(a===controlled)return -1;if(b===controlled)return 1
    const outerA=a.matches(accountOverlay),outerB=b.matches(accountOverlay)
    return Number(outerB)-Number(outerA)||b.getBoundingClientRect().height-a.getBoundingClientRect().height
  })[0]||null
}

const richInteraction='a[href],button,summary,[role=button],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox]'
const accountStatusSelector=[
  '[data-testid*="user-status" i]','[data-testid*="user_status" i]','[data-test-selector*="user-status" i]','[data-component="UserStatus"]',
  '[class*="userStatus__" i]','[class*="statusButton__" i]','[class*="statusMessage__" i]','[class*="currentStatus__" i]',
  '[data-action*="userStatus" i]','[data-telemetry-action*="user_status" i]','[data-testid="set-status"]','[data-testid="edit-status"]',
  '.user-status-container','.user-status-message-wrapper','.js-toggle-user-status-edit'
].join(',')
const statusMessageSelector='[data-status-message],.user-status-message-wrapper,[class*="statusMessage__" i],[class*="currentStatusMessage" i]'
const statusGraphic='g-emoji,[class*="emojiContainer__"],[class*="emojiIcon__"],img.emoji,img[src*="/images/icons/emoji/"],[data-status-emoji]'
const iconGlyph=/[\p{Extended_Pictographic}\p{Regional_Indicator}\u20e3]/u
function isStatusPrompt(label){return /^(?:set(?: your)?(?: user)? status|add(?: a)? status|设置(?:你的|您的)?(?:用户)?状态|设定(?:你的|您的)?(?:用户)?状态|設定(?:您的|使用者)?狀態|設定狀態)[.!。…]*$/i.test(label)}
function isStatusManagement(label){return isStatusPrompt(label)||/^(?:edit(?: your)? status|编辑(?:你的|您的)?状态|編輯(?:您的)?狀態)[.!。…]*$/i.test(label)}
const statusShown=node=>node.getClientRects().length>0&&!node.closest('[hidden],[inert],template,.sr-only,[class*=VisuallyHidden]')
function statusIcon(node){
  const graphics=[...(node.matches(statusGraphic)?[node]:[]),...node.querySelectorAll(statusGraphic)]
  for(const piece of graphics.filter(statusShown)){
    const svg=piece.matches('svg')?piece:piece.querySelector('svg')
    if(svg)return copyDashboardSvg(svg)
    const img=piece.matches('img')?piece:piece.querySelector('img')
    const raw=img?.currentSrc||img?.src||piece.getAttribute('fallback-src')
    if(raw){
      try{
        const url=new URL(raw,location.origin)
        if(url.protocol==='https:'&&!url.username&&!url.password&&['github.githubassets.com','github.com'].includes(url.hostname)&&url.pathname.startsWith('/images/icons/emoji/'))
          return h('img',{class:'wow-account-status-icon',src:url.href,alt:'','aria-hidden':'true'})
      }catch{}
    }
    const value=clean(piece.getAttribute('data-status-emoji')||piece.textContent||img?.alt)
    const glyph=value&&[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(value)].find(part=>iconGlyph.test(part.segment))?.segment
    if(glyph)return h('span',{class:'wow-account-status-icon','aria-hidden':'true'},glyph)
  }
}
function visibleStatusText(node){
  const message=node.matches(statusMessageSelector)?node:node.querySelector(statusMessageSelector)
  const root=message||node
  const text=document.createTreeWalker(root,NodeFilter.SHOW_TEXT)
  const parts=[]
  for(let item=text.nextNode();item;item=text.nextNode()){
    const parent=item.parentElement
    if(parent?.closest('g-emoji,[class*="emojiIcon__"],[data-status-emoji],svg,[hidden],.sr-only,[class*=VisuallyHidden]'))continue
    const range=document.createRange();range.selectNodeContents(item)
    if(!range.getClientRects().length)continue
    const value=clean(item.textContent)
    if(value&&(!parent?.closest(statusGraphic)||/[\p{L}\p{N}]/u.test(value)))parts.push(value)
  }
  return clean(parts.join(' '))
}
function accountStatus(surface,identity,items,change){
  const markers=[...surface.querySelectorAll(accountStatusSelector)].filter(statusShown)
  const candidates=[]
  const add=(node,item,explicit)=>{
    const text=visibleStatusText(node)
    const hint=clean(node.getAttribute('title')||node.getAttribute('aria-label')||item?.label)
    const icon=statusIcon(node)
    const name=clean(node.getAttribute('aria-label')||hint)
    const statusText=text&&!isStatusManagement(text)?text:(icon&&hint&&!isStatusManagement(hint)?hint:'')
    const prompt=isStatusPrompt(text)||isStatusPrompt(name)
    if(!statusText&&!icon&&!prompt)return
    const strength=statusText||icon? (explicit?6:4)+Number(!!statusText&&!!icon):1
    const editLabel=document.documentElement.lang.startsWith('zh')?'编辑状态':'Edit status'
    candidates.push({source:item,record:{...item,node:item?.node||node,static:!item,label:statusText||(icon?'':text||name),buttonName:statusText||(icon?editLabel:name),
      icon:icon||item?.icon||originalDashboardIcon(node),status:true},strength})
  }
  const related=item=>item.statusAction||markers.some(node=>node===item.node||node.contains(item.node)||item.node.contains(node))
  const candidateZone=node=>{
    const top=node.getBoundingClientRect().top
    return top>=identity.top-4&&top<=identity.top+140
  }
  for(const item of items){
    if(item===change||item.separator)continue
    const marker=related(item)
    const emoji=!item.path&&candidateZone(item.node)&&!!item.node.querySelector(statusGraphic)&&!item.photo
    if(marker||emoji) add(item.node,item,marker)
  }
  const interactive=items.map(item=>item.node)
  for(const node of markers){
    if(!interactive.some(action=>action===node||action.contains(node))&&!node.querySelector(richInteraction))add(node,null,true)
  }
  for(const emoji of surface.querySelectorAll(statusGraphic)){
    if(!statusShown(emoji)||!candidateZone(emoji)||identity.node.contains(emoji)||emoji.closest(richInteraction))continue
    // An emoji-only span beside the plain status text is common in the account heading.
    const row=emoji.closest(accountStatusSelector)||emoji.parentElement?.parentElement
    if(row&&row!==surface&&!row.contains(identity.node)&&!row.querySelector(richInteraction)&&row.getBoundingClientRect().height<=64)add(row,null,false)
  }
  candidates.sort((a,b)=>b.strength-a.strength)
  const best=candidates[0]
  const placeholder=candidates.find(candidate=>candidate.strength===1&&candidate.source)
  // If a release renders the status as static information but keeps a separate edit trigger,
  // leave the text in the header and use the existing trigger for the same action.
  const status=best?.record
  if(status?.static&&placeholder){status.node=placeholder.source.node;status.static=false;status.disabled=placeholder.source.disabled}
  return {status,isStatusItem:item=>!item.separator&&(related(item)||candidates.some(candidate=>candidate.source===item))}
}
function accountPhoto(img){
  if(!img)return''
  try{const url=new URL(img.currentSrc||img.src);return url.protocol==='https:'&&url.hostname==='avatars.githubusercontent.com'&&!url.username&&!url.password?url.href:''}catch{return''}
}
function accountIdentity(surface,items){
  const bounds=surface.getBoundingClientRect()
  const img=[...surface.querySelectorAll('img')].find(node=>{
    const r=node.getBoundingClientRect();return accountPhoto(node)&&r.width>=22&&r.width<=72&&r.top>=bounds.top-4&&r.bottom<bounds.top+100
  })
  if(!img)return null
  const boundsImage=img.getBoundingClientRect()
  const native=items.find(item=>item.node.contains(img))
  let container=native?.node||img.parentElement
  for(let i=0;!native&&i<5&&container.parentElement&&container.parentElement!==surface;i++){
    const adjacent=container.parentElement,r=adjacent.getBoundingClientRect()
    if(r.height>Math.max(boundsImage.height+30,82))break
    container=adjacent
  }
  const lines=[]
  const walker=document.createTreeWalker(container,NodeFilter.SHOW_TEXT)
  for(let node=walker.nextNode();node;node=walker.nextNode()){
    const text=clean(node.textContent);if(!text||text.length>150)continue
    const parent=node.parentElement
    if(parent?.closest('[hidden],[aria-hidden=true],svg,.sr-only,[class*=VisuallyHidden]')||(!native&&parent?.closest('button')))continue
    const range=document.createRange();range.selectNodeContents(node)
    const r=range.getBoundingClientRect()
    if(!r.width||r.top<boundsImage.top-12||r.bottom>boundsImage.bottom+12||r.left<boundsImage.right-4)continue
    const line=lines.find(x=>Math.abs(x.y-r.top)<8);if(line)line.text=clean(line.text+' '+text);else lines.push({y:r.top,text})
  }
  lines.sort((a,b)=>a.y-b.y)
  const label=lines[0]?.text||native?.label||clean(img.alt)
  if(!label)return null
  return {...native,node:native?.node||container,static:!native,identity:true,photo:accountPhoto(img),label,subtitle:lines[1]?.text||native?.subtitle||'',top:boundsImage.top}
}
function richAccountItems(surface){
  const interaction=richInteraction
  const divider='hr,[role=separator],[data-component="ActionList.Divider"],[class*="ActionList-Divider"],[class*="ActionListSeparator"],[data-component="ActionList.Separator"],[class*="ActionList-Divider" i],[class*="MenuDivider"]'
  const items=[]
  let group=null
  const links=new Set()
  for(const element of surface.querySelectorAll(interaction+','+divider)){
    if(element.closest('[hidden],[aria-hidden=true],template,[data-component=Tooltip]')||!element.getClientRects().length)continue
    if(element.parentElement?.closest(interaction)&&surface.contains(element.parentElement.closest(interaction)))continue
    if(element.matches(divider)){if(items.length&&!items.at(-1).separator)items.push({node:element,separator:true});continue}
    const action=element.matches('a[href],button')?element:element.querySelector('a[href],button')||element
    if(action instanceof HTMLAnchorElement&&(!['https:','http:'].includes(action.protocol)||action.hasAttribute('download')))continue
    const labelNode=element.querySelector('[data-component="ActionList.Item.Label"],.ActionListItem-label,[class*="ActionList-ItemLabel"]')
    const badge=clean(element.querySelector('[data-component="ActionList.TrailingVisual"] [data-component=Label],[data-component=CounterLabel],[class*="trailingBadge__"]')?.textContent)
    let label=clean(labelNode?.textContent||action.getAttribute('aria-label')||action.getAttribute('title')||action.textContent)
    if(badge&&label.endsWith(' '+badge))label=clean(label.slice(0,-badge.length))
    if(label.length>150)continue
    const img=action.querySelector('img:not(.emoji):not([src*="/images/icons/emoji/"])')
    const photo=accountPhoto(img)
    const icon=originalDashboardIcon(action,element)
    const switchAccount=action.matches('[data-testid*=switch],[data-telemetry-action*=switch_account],[data-action*=switchAccount]')||!!action.querySelector('svg.octicon-arrow-switch,svg.octicon-people')
    const statusAction=isStatusManagement(label)||action.matches(accountStatusSelector)||action.matches('summary[aria-haspopup=dialog]:has('+statusGraphic+')')||!!action.querySelector(accountStatusSelector+',svg.octicon-smiley,svg.octicon-status')
    if(statusAction&&!labelNode){
      const visible=clean(action.innerText)
      if(visible&&visible.length<=150)label=visible
    }
    if(!label&&!photo&&!switchAccount&&!statusAction&&!action.querySelector(statusGraphic))continue
    if(action instanceof HTMLAnchorElement&&label&&!photo&&!statusAction){
      const key=JSON.stringify([action.href,label])
      if(links.has(key))continue
      links.add(key)
    }
    const path=action instanceof HTMLAnchorElement&&action.origin===location.origin?action.pathname:''
    if(!path&&action.closest('form')){const form=action.closest('form');if(form.origin!==location.origin&&form.action&&!form.action.startsWith(location.origin+'/'))continue}
    const signout=path==='/logout'||action.closest('form')?.getAttribute('action')==='/logout'
    const region=element.closest('[data-component="ActionList.Group"],[role=group],[class*="ActionList-Group"]')
    const profileRoute=items.find(item=>item.photo)?.path
    const sectionStart=(region&&group&&region!==group)||path==='/settings/profile'||signout||(path&&profileRoute&&path===profileRoute&&!photo&&!action.search&&!action.hash)
    if(region)group=region
    if(sectionStart&&items.length&&!items.at(-1).separator)items.push({node:element,separator:true})
    const rect=action.getBoundingClientRect()
    const subtitle=photo?clean(action.querySelector('[class*=login],[class*=Login],[class*=Username],[class*=Subtitle],[data-component*=Description]')?.textContent):''
    const heading=subtitle&&label.endsWith(subtitle)?clean(label.slice(0,-subtitle.length)):label
    items.push({node:action,label:heading||label,subtitle,photo,path,icon,switchAccount,statusAction,badge,top:rect.top,
      type:element.getAttribute('role'),checked:element.getAttribute('aria-checked')==='true',group:region,disabled:action.disabled||action.getAttribute('aria-disabled')==='true'})
  }
  if(items.at(-1)?.separator)items.pop()
  if(items.filter(n=>!n.separator).length<5||items.length>42)return null
  const identity=accountIdentity(surface,items)
  if(!identity)return items
  const remaining=items.filter(item=>item.node!==identity.node)
  const change=remaining.find((item,i)=>i<4&&item.switchAccount)
  const {status,isStatusItem}=accountStatus(surface,identity,remaining,change)
  const rest=[]
  for(const item of remaining){
    if(item===change||isStatusItem(item)||!item.separator&&!item.label)continue
    if(!item.separator||rest.length&&!rest.at(-1).separator)rest.push(item)
  }
  if(rest.at(-1)?.separator)rest.pop()
  const switchLabel=document.documentElement.lang.startsWith('zh')?'切换账户':'Switch account'
  return [identity,change&&{...change,label:change.label||switchLabel},status,rest.length?{node:identity.node,separator:true}:null,...rest].filter(Boolean)
}
function findAttachedMenu(button,anchor){
  const visible=n=>n instanceof HTMLElement&&n.getClientRects().length>0&&
    (n.hasAttribute(mark)||getComputedStyle(n).visibility==='visible')&&!n.closest('[hidden],[aria-hidden=true],[inert],[data-wow-bridge-shell]')
  const controlled=document.getElementById(button.getAttribute('aria-controls')||'')
  const isAccount=button.getAttribute('data-wow-dashboard-menu-kind')==='account'
  const isCopilot=button.getAttribute('data-wow-dashboard-menu-kind')==='copilot'
  const selectors=isAccount||isCopilot?panelSelector+','+accountMenu:panelSelector
  const direct=controlled?.matches(selectors)?controlled:controlled?.querySelector(selectors)
  if(visible(direct)&&!(isAccount&&direct.closest('dialog[open],[role=dialog][data-component=Dialog]')))return direct
  if(isAccount){
    const frames=[...document.querySelectorAll(accountFrame)].filter(n=>visible(n)&&!n.contains(button)&&!n.closest('dialog[open],[role=dialog][data-component=Dialog]'))
    const labelled=button.id?[...document.querySelectorAll(selectors)].find(n=>visible(n)&&n.getAttribute('aria-labelledby')?.split(/\s+/).includes(button.id)):null
    if(labelled)return labelled
    if(frames.length===1){
      const surface=frames[0],list=surface.matches(selectors)?surface:surface.querySelector(selectors)
      if(visible(list))return list
    }
  }
  const nearby=[...document.querySelectorAll(panelSelector)].filter(n=>visible(n)&&!n.parentElement?.closest(panelSelector))
  const paired=nearby.find(n=>button.id&&n.getAttribute('aria-labelledby')?.split(/\s+/).includes(button.id))
  if(paired)return paired
  if(nearby.length!==1||button.getAttribute('aria-expanded')!=='true')return null
  const r=nearby[0].getBoundingClientRect(),a=anchor.getBoundingClientRect()
  return Math.min(Math.abs(r.left-a.left),Math.abs(r.right-a.right))<54 &&
    Math.min(Math.abs(r.top-a.bottom),Math.abs(r.bottom-a.top))<54 ? nearby[0]:null
}

export function createDashboardMenu({makeScope}){
  const scope=makeScope('div')
  scope.host.dataset.wowDashboardMenu=''
  const state=shallowRef(null)
  const forwarding=new WeakSet()
  const invokedLists=new WeakSet()
  const suppressed=new Map()
  const dismissedCopilotMenus=new WeakMap()
  function nativeVisible(node){return !!node?.isConnected&&node.getClientRects().length>0&&
    !node.closest('[hidden],[aria-hidden=true],[inert]')&&getComputedStyle(node).display!=='none'}
  function releaseNative(entry){
    entry.list.removeAttribute(mark)
    entry.chrome?.removeAttribute(chromeMark)
    entry.accountFrame?.removeAttribute(chromeMark)
  }
  function sweepSuppressed(){
    for(const [button,entry] of suppressed){
      if(!button.isConnected||![entry.list,entry.chrome,entry.accountFrame].some(nativeVisible)){
        releaseNative(entry);suppressed.delete(button)
      }
    }
  }
  let api,controller,pending,observer,queuedPreview,queuedAccountAction,copilotAttempt,copilotClosingList,nativeSubmenu,closing=false
  function finishPending(){
    const old=pending
    pending=null
    if(!old)return
    clearTimeout(old.timeout)
    old.observer?.disconnect()
    for(const panel of old.panels)panel.removeAttribute(existingMark)
    document.documentElement.removeAttribute(openingMark)
  }
  function closeNative(button){
    if(!button.isConnected||button.getAttribute('aria-expanded')!=='true')return
    forwarding.add(button)
    try{button.click()}finally{forwarding.delete(button)}
  }
  function arm(button,action){
    finishPending()
    const entry={button,action,panels:[],header:button.hasAttribute('data-wow-dashboard-header-key')||button.nextElementSibling?.hasAttribute('data-wow-github-dashboard-activity')}
    if(entry.header){
      const account=button.getAttribute('data-wow-dashboard-menu-kind')==='account'
      entry.panels=[...document.querySelectorAll(panelSelector+','+stagedFrame+(account?','+accountMenu+','+accountFrame:''))].filter(panel=>
        panel.getClientRects().length>0&&!panel.closest('[hidden],[inert],[aria-hidden=true]')&&getComputedStyle(panel).visibility==='visible')
      for(const panel of entry.panels)panel.setAttribute(existingMark,'')
      document.documentElement.setAttribute(openingMark,account?'account':'')
      entry.observer=new MutationObserver(tryPending)
      entry.observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['aria-controls','aria-expanded','hidden','open']})
    }
    pending=entry
    entry.timeout=setTimeout(()=>{
      if(pending!==entry)return
      if(entry.header)closeNative(button)
      finishPending()
    },1300)
    queueMicrotask(tryPending)
  }
  function menuItems(list,button){
    const kind=button.getAttribute('data-wow-dashboard-menu-kind')
    return read(list,false,0,{remaining:48},kind==='account',kind==='copilot')
  }
  function tryPending(){
    if(!pending||state.value)return
    const {button,header}=pending
    if(!button.isConnected){finishPending();return}
    const anchor=toolbarAnchor(button)
    const rich=button.getAttribute('data-wow-dashboard-menu-kind')==='account'&&findRichAccount(button,anchor)
    const list=rich||findAttachedMenu(button,anchor)
    if(!list)return
    const items=rich?richAccountItems(list):menuItems(list,button)
    if(!items){if(!header)finishPending();return}

    if(pending.action){
      const matched=rich?items.filter(item=>!item.separator&&!item.static&&!item.disabled&&accountActionKey(item)===pending.action):[]
      const entry=concealNative({button,list,rich:true,...measureMenu(list)})
      suppressed.set(button,entry)
      finishPending()
      if(matched.length===1)invokeMenuItem(matched[0])
      else if(nativeVisible(list))closeNative(button)
      queueMicrotask(sweepSuppressed)
      return
    }
    show({button,anchor,list,items,preview:false,rich:!!rich})
    finishPending()
  }
  function accountActionKey(item){
    const node=item.node
    return JSON.stringify([node.localName,node instanceof HTMLAnchorElement?node.href:'',node.getAttribute('data-testid'),node.getAttribute('data-action'),node.getAttribute('aria-label'),item.label])
  }
  function invokeMenuItem(item){
    const node=item.node
    if(item.disabled)return false
    // Standard links should navigate even if GitHub's original overlay swallowed the click after dismissing.
    if(node instanceof HTMLAnchorElement&&/^https?:$/.test(node.protocol)&&!node.matches('[aria-haspopup]:not([aria-haspopup=false]),[aria-controls],[data-action]')){
      const a=document.createElement('a')
      a.href=node.href
      a.target=node.target||'_self'
      a.rel=node.rel
      if(a.target==='_blank')a.relList.add('noopener')
      if(node.referrerPolicy)a.referrerPolicy=node.referrerPolicy
      a.hidden=true
      document.body.append(a)
      a.click()
      a.remove()
      return true
    }
    if(!node.isConnected)return false
    node.click()
    return true
  }
  function activateAccountItem(entry,item){
    if(item.static||item.disabled)return
    if(item.node.isConnected&&nativeVisible(entry.list)){
      invokedLists.add(entry.list)
      invokeMenuItem(item)
    }else if(item.node instanceof HTMLAnchorElement&&invokeMenuItem(item)){
      invokedLists.add(entry.list)
    }else queuedAccountAction={button:entry.button,key:accountActionKey(item)}
    requestHide()
  }
  function close(){
    const previous=state.value
    if(!previous)return
    if(previous.button.matches(githubCopilotMenuTrigger))dismissedCopilotMenus.set(previous.button,previous.list)
    state.value=null
    closing=false
    const queued=queuedPreview
    queuedPreview=null
    if(queued)void nextTick(()=>{if(!state.value&&queued.button.isConnected&&isDashboardPage())show(queued)})
    observer?.disconnect();observer=null
    if(previous.preview){
      if(previous.expanded===null)previous.button.removeAttribute('aria-expanded')
      else previous.button.setAttribute('aria-expanded',previous.expanded)
      return
    }
    const account=previous.button.getAttribute('data-wow-dashboard-menu-kind')==='account'
    if(account){
      suppressed.set(previous.button,previous)
      const invoked=invokedLists.delete(previous.list)
      if(!invoked&&previous.rich&&nativeVisible(previous.list))previous.list.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,composed:true,cancelable:true}))
      if(!invoked&&nativeVisible(previous.list))closeNative(previous.button)
    }else{
      if(nativeSubmenu?.entry===previous){
        const command=nativeSubmenu.node
        nativeSubmenu=null
        releaseNative(previous)
        if(command.isConnected)command.click()
      }else if(copilotClosingList!==previous.list)closeNative(previous.button)
      if(copilotClosingList===previous.list){
        copilotClosingList=null
        if(!copilotAttempt)releaseNative(previous)
      }else setTimeout(()=>{if(state.value?.list!==previous.list)releaseNative(previous)},300)
    }

    const action=queuedAccountAction
    queuedAccountAction=null
    queueMicrotask(()=>{
      sweepSuppressed()
      if(action?.button.isConnected&&!state.value){
        arm(action.button,action.key)
        forwarding.add(action.button)
        try{action.button.click()}finally{forwarding.delete(action.button)}
      }
      tryPending()
    })
  }
  // Only the primary half invokes chat. The flyout mirrors GitHub's own
  // commands, without a duplicate launch row or synthetic separator.
  function openCopilot(button,primary){
    const entry=state.value?.button===button?state.value:null
    // MenuFlyout may already have dismissed on pointerdown while the native
    // menu is still animating out. Wait for that same list, not a fixed delay.
    const list=entry?.list||dismissedCopilotMenus.get(button)
    dismissedCopilotMenus.delete(button)
    copilotAttempt?.abort()
    const attempt=new AbortController(),startUrl=location.href
    copilotAttempt=attempt
    const finished=()=>attempt.abort()
    const clearIfEscape=event=>{if(event.key==='Escape')finished()}
    window.addEventListener('open-copilot-chat',finished,{once:true,signal:attempt.signal})
    document.addEventListener('pointerdown',finished,{once:true,capture:true,signal:attempt.signal})
    document.addEventListener('keydown',clearIfEscape,{capture:true,signal:attempt.signal})
    window.addEventListener('pagehide',finished,{once:true,signal:attempt.signal})
    let frame,retry
    const expire=setTimeout(finished,2500)
    attempt.signal.addEventListener('abort',()=>{
      cancelAnimationFrame(frame)
      clearTimeout(retry)
      clearTimeout(expire)
      if(entry&&state.value?.list!==entry.list)releaseNative(entry)
      if(copilotAttempt===attempt)copilotAttempt=null
    },{once:true})
    const invoke=()=>{
      if(attempt.signal.aborted||startUrl!==location.href||state.value||githubCopilotPanelVisible()){finished();return}
      const launch=currentCopilotLaunch(button)||(primary.isConnected?primary:null)
      if(!launch||launch.disabled||launch.getAttribute('aria-disabled')==='true'){finished();return}
      // Never substitute a navigation link for a panel button, or replay a link.
      if((launch instanceof HTMLAnchorElement)!==(primary instanceof HTMLAnchorElement)){finished();return}
      launch.click()
      if(launch instanceof HTMLAnchorElement||retry||attempt.signal.aborted)finished()
      else retry=setTimeout(invoke,375)
    }
    // Both GitHub and MenuFlyout have dismissal handlers. A launch while
    // either layer is closing can be consumed by the outgoing menu.
    const afterDismissal=()=>{
      if(attempt.signal.aborted||startUrl!==location.href){finished();return}
      if((entry&&state.value?.list===list)||nativeVisible(list)){
        frame=requestAnimationFrame(afterDismissal)
        return
      }
      if(entry)releaseNative(entry)
      invoke()
    }
    preloadGithubCopilot()
    if(!entry){
      if(pending?.button===button)finishPending()
      closeNative(button)
      afterDismissal()
      return
    }
    copilotClosingList=entry.list
    closeNative(button)
    requestHide()
    frame=requestAnimationFrame(afterDismissal)
  }
  function requestHide(){
    if(!state.value||closing)return
    closing=true
    api?.Hide()
  }

  function concealNative(entry){
    entry.chrome?.setAttribute(chromeMark,'')
    if(entry.button.getAttribute('data-wow-dashboard-menu-kind')==='account'){
      const outer=entry.list.closest('[role=dialog],[data-component="AnchoredOverlay"],'+accountFrame)
      if(outer){entry.accountFrame=outer;outer.setAttribute(chromeMark,'')}
    }
    entry.list.setAttribute(mark,'')
    return entry
  }
  function show(entry){
    closing=false
    entry={...entry,...measureMenu(entry.list)}
    state.value=entry
    if(!entry.preview){
      concealNative(entry)
      observer=new MutationObserver(()=>{
        const next=entry.list.isConnected&&(entry.rich?richAccountItems(entry.list):menuItems(entry.list,entry.button))
        if(state.value?.list===entry.list){if(next)state.value={...state.value,items:next};else if(!entry.rich)requestHide()}
      })
      observer.observe(entry.list,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['disabled','aria-disabled','aria-label','aria-checked','aria-expanded','aria-controls','class','hidden','aria-hidden','src','alt','title','data-status-message','data-status-emoji']})
    }else entry.button.setAttribute('aria-expanded','true')
    void nextTick(()=>{
      if(state.value?.button===entry.button&&entry.anchor.isConnected)api?.ShowAt(entry.anchor)
    })
  }
  function handle(event){
    const button=event.composedPath().find(n=>n instanceof HTMLButtonElement&&n.matches(previewTrigger+','+lateTrigger))
    if(!button||!api||forwarding.has(button)||!(isDashboardPage()||sharedGithubHeader()?.contains(button)))return
    if(event.type==='keydown'&&(event.key!=='ArrowDown'||event.repeat))return
    if(event.type==='click'&&event.button!==0)return
    if(!button.matches(previewTrigger)){
      if(state.value&&state.value.button===button){
        event.preventDefault();event.stopImmediatePropagation();requestHide();return
      }
      if(state.value&&!state.value.preview&&!state.value.rich&&!state.value.list.isConnected)requestHide()
      sweepSuppressed()
      const previous=suppressed.get(button)
      if(previous&&!state.value&&nativeVisible(previous.list)){
        const items=previous.rich?richAccountItems(previous.list):menuItems(previous.list,button)
        if(items){
          event.preventDefault();event.stopImmediatePropagation();suppressed.delete(button)
          show({...previous,anchor:toolbarAnchor(button),items});return
        }
      }
      arm(button)
      return
    }
    const list=document.getElementById(button.getAttribute('aria-controls'))
    if(!list||list.id!=='dashboard-preview-menu-list'||!button.closest('action-menu')?.contains(list))return
    const items=read(list,true)
    if(!items)return
    event.preventDefault();event.stopImmediatePropagation()
    const expanded=button.getAttribute('aria-expanded')
    const anchor=toolbarAnchor(button)
    const entry={button,anchor,list,expanded,items,preview:true}
    if(state.value){
      if(state.value.button!==button)queuedPreview=entry
      requestHide()
      return
    }
    show(entry)
  }
  function toolbarAnchor(button){
    const key=button.getAttribute('data-wow-dashboard-header-key')
    const item=key&&button.closest('header')?.querySelector(':scope > [data-wow-dashboard-header]')?.shadowRoot?.querySelector('[data-wow-header-control="'+key+'"]')
    if(item)return item
    return button.nextElementSibling?.matches('[data-wow-github-dashboard-toolbar]')?button.nextElementSibling:button
  }
  function sync(enabled){
    if(!enabled||(!isDashboardPage()&&!sharedGithubHeader())){if(controller)reset();return}
    if(!scope.host.isConnected)document.body.append(scope.host)
    if(!controller){
      controller=new AbortController()
      for(const name of ['click','keydown'])document.addEventListener(name,handle,{capture:true,signal:controller.signal})
    }
    if(state.value&&!state.value.button.isConnected&&copilotClosingList!==state.value.list){reset();return}
    if(state.value&&!state.value.preview&&!state.value.rich&&!state.value.list.isConnected){api?.Hide();close()}
    sweepSuppressed()
    tryPending()
  }
  function reset(){finishPending();queuedPreview=null;queuedAccountAction=null;copilotAttempt?.abort();copilotClosingList=null;nativeSubmenu=null;controller?.abort();controller=null;api?.Hide();close();for(const e of suppressed.values())releaseNative(e);suppressed.clear();scope.host.remove()}
  const radioGroups=new WeakMap()
  let groupId=0
  function renderItems(items,list,account=null){
    return items.map((item,index)=>{
      const key=item.node.id||index
      if(item.separator)return h(MenuFlyoutSeparator,{key:'divider:'+key})
      const props={key,Text:item.label,Icon:item.icon??undefined,KeyboardAcceleratorTextOverride:item.keyhint||undefined,IsEnabled:!item.disabled}
      if(account){
        const nativeStyle=getComputedStyle(item.node)
        props.Padding=['paddingLeft','paddingTop','paddingRight','paddingBottom'].map(edge=>parseFloat(nativeStyle[edge])||0).join(',')
        props.class='wow-account-menu-item'
        props['AutomationProperties.Name']=item.badge?item.label+' '+item.badge:item.label
        if(item.badge)props.style={'--wow-account-badge':JSON.stringify(item.badge)}
      }
      if(item.children)return h(MenuFlyoutSubItem,props,{default:()=>renderItems(item.children,list)})
      const click=()=>{
        if(item.nativeSubmenu&&state.value){nativeSubmenu={entry:state.value,node:item.node};requestHide()}
        else if(account)activateAccountItem(account,item)
        else invokeMenuItem(item)
      }
      if(item.type==='menuitemcheckbox')return h(ToggleMenuFlyoutItem,{...props,IsChecked:item.checked,onClick:click})
      if(item.type==='menuitemradio'){
        const group=item.group||list
        if(!radioGroups.has(group))radioGroups.set(group,'dashboard-menu-'+(++groupId))
        return h(RadioMenuFlyoutItem,{...props,GroupName:radioGroups.get(group),IsChecked:item.checked,onClick:click})
      }
      return h(MenuFlyoutItem,{...props,onClick:click})
    })
  }
  function renderAccount(entry){
    if(!entry?.rich)return null
    const profile=entry.items.find(item=>item.identity)||entry.items.find((item,i)=>i<4&&item.photo)
    const change=profile&&entry.items.find((item,i)=>i<4&&item!==profile&&item.switchAccount)
    const status=profile&&entry.items.find(item=>item.status)
    const button=(item,index,compact=false)=>{
      const activation=()=>activateAccountItem(entry,item)
      const name=h(StackPanel,{class:'wow-account-name',Orientation:'Vertical',Spacing:2,MinWidth:0,style:{minWidth:0,maxWidth:'100%',overflow:'hidden',flex:'1 1 auto'}},{default:()=>[
        h(TextBlock,{Text:item.label,FontWeight:item.photo?'SemiBold':'Normal',TextWrapping:'NoWrap',TextTrimming:item.photo?'CharacterEllipsis':'None'}),
        item.subtitle?h(TextBlock,{Text:item.subtitle,FontSize:12,Foreground:'{ThemeResource TextFillColorSecondaryBrush}',TextWrapping:'NoWrap',TextTrimming:'CharacterEllipsis'}):null
      ]})
      const photo=item.photo?h(PersonPicture,{ProfilePicture:item.photo,DisplayName:item.label,Width:36,Height:36}):item.icon
      const label=()=>item.status?h('div',{class:'wow-account-status-content',style:{gridTemplateColumns:item.icon?'16px minmax(0,1fr)':'minmax(0,1fr)'}},[
        photo,item.label?h(TextBlock,{class:'wow-account-status-text',Text:item.label,TextWrapping:'NoWrap',TextTrimming:'CharacterEllipsis'}):null
      ]):h(StackPanel,{class:'wow-account-label-row',Orientation:'Horizontal',VerticalAlignment:'Center',Spacing:10},{default:()=>[photo,item.label&&(!compact||!item.icon)?name:null]})
      if(item.static)return h(Border,{key:item.node.id||index,Padding:'8,4',Width:'100%'},{default:label})

      return h(Button,{key:item.node.id||index,class:item.status?'wow-account-status-line':'',Width:compact?40:'100%',MinHeight:compact?36:32,Padding:compact?4:'8,4',Style:'SubtleButtonStyle',
        HorizontalContentAlignment:compact?'Center':'Left',IsEnabled:!item.disabled,'aria-label':item.buttonName||item.label,onClick:activation},{default:label})
    }
    const items=entry.items.filter(item=>item!==profile&&item!==change&&item!==status)
    const headerKey=JSON.stringify(['profile-row',profile?.label,profile?.subtitle,profile?.photo,status?.label,status?.icon?.props?.src,typeof status?.icon?.children==="string"?status.icon.children:null])
    const header=profile?h(Border,{key:headerKey,class:'wow-account-profile-row',Width:'100%',Padding:'4,3',CornerRadius:6,
      Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}'},{default:()=>h(StackPanel,{Orientation:'Vertical',Spacing:2},{default:()=>[
        h('div',{style:{display:'grid',alignItems:'center',gridTemplateColumns:change?'minmax(0,1fr) 40px':'minmax(0,1fr)',gap:'8px'}},[
          button(profile,'profile'),change?button(change,'switch',true):null
        ]),
        status?button(status,'status'):null
      ]})}):null
    return [header,...renderItems(items,entry.list,entry)]
  }
  function render(Teleport){
    const entry=state.value
    return [h(Teleport,{to:scope.mount},[
      h(MenuFlyout,{Placement:'BottomEdgeAlignedRight',LightDismissOverlayMode:'Off',
        OverlayInputPassThroughElement:entry?.button.matches(githubCopilotMenuTrigger)?entry.anchor:undefined,
        MenuFlyoutPresenterStyle:entry?.rich?{...entry.style,CornerRadius:8}:entry?.style,ref:x=>{api=x},onClosed:close},{
        default:()=>{const live=state.value;return live?(live.rich?renderAccount(live):renderItems(live.items,live.list)):[]}
      })
    ])]
  }
  return {...scope,sync,reset,render,openCopilot}
}
