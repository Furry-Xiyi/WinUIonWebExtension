import { h, nextTick, shallowRef } from 'vue'
import { Border, Button, CheckBox, Expander, Flyout, FontIcon, HyperlinkButton, PersonPicture, RadioButton, RadioButtons, TextBlock } from 'winuionweb'

const HOST = 'data-wow-bing-account-controls'
const ACTIVE = 'data-wow-bing-account-flyout-source'
const PENDING = 'data-wow-bing-account-pending'
const PANEL_IDS = ['id_d', 'id_hbfo']
let pendingTimer
const ACTION = 'button,input[type=checkbox],input[type=radio],a[href],a[tabindex],[role=button],[role=menuitem],[role=menuitemradio],[role=menuitemcheckbox],details>summary:first-of-type'
const UNSUPPORTED = 'iframe,form,input:not([type=checkbox],[type=radio],[type=hidden]),select,textarea,[contenteditable=true],[role=alertdialog],dialog'
const SETTINGS = /^(settings|设定|设置|設定|設定値)$/iu
const APPEARANCE = /^(appearance|外观|外觀|外見)$/iu
const HEAD = /^(sign[\s-]?out|log[\s-]?out|sign[\s-]?in|log[\s-]?in|退出(?:登录)?|登出|登录|登入|登錄|注销|註銷)$/iu
const EMAIL = /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/u
const MANAGE = /manage (?:my |your )?(?:microsoft )?account|管理.{0,4}(?:帐户|账户|帳戶|帳號|账号)/iu
const FOOT = /^(privacy(?: and cookies)?|terms(?: of use)?|advertise|help|隐私(?:和 Cookie)?|隱私|条款|條款|广告|廣告|帮助|說明)$/iu
const ROWS = [
  [/collections?|收藏/iu,'\uE8B7'], [/safe.?search|安全搜索|安全搜尋/iu,'\uE72E'],
  [/search history|搜索历史|搜尋記錄/iu,'\uE81C'], [/privacy|隐私|隱私/iu,'\uEA18'], [/feedback|反馈|意見反應/iu,'\uE939'],
  [SETTINGS,'\uE713'], [APPEARANCE,'\uE790'],
]
const Subsections = [
  [/^(?:settings|设置|設定|设定)[\s,:，：]+|^(?:language|country\/region|voice|more settings|语言|國家|国家|更多设置|语音)(?:[\s,，：]|$)/iu,'settings'],
  [/^(?:appearance|外观|外觀)[\s,:，：]+|^(?:light|dark|system default|浅色|深色|系統預設|系统默认)(?:[\s,，：]|$)/iu,'appearance'],
]
const SECTION_KIND = name => SETTINGS.test(name)?'settings':APPEARANCE.test(name)?'appearance':''
const clean = s => String(s||'').replace(/\s+/g,' ').trim()

export const bingAccountCss = `
html[${PENDING}=id_d] #id_d,
html[${PENDING}=id_hbfo] :is(#id_hbfo,#id_h [aria-labelledby=id_sc]),
[${ACTIVE}] { filter:opacity(0)!important; pointer-events:none!important }
`

function releasePending() {
  clearTimeout(pendingTimer)
  document.documentElement.removeAttribute(PENDING)
}

export function watchBingAccountTrigger() {
  function activate(event) {
    if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    const trigger = event.composedPath().find(node=>node instanceof Element && node.matches('#id_l,#id_sc'))
    if (!trigger) return
    const id = trigger.getAttribute('aria-controls') || (trigger.id==='id_sc'?'id_hbfo':'id_d')
    if (!PANEL_IDS.includes(id)) return
    const panel = document.getElementById(id)
    if (panel?.querySelector(UNSUPPORTED)) return
    // Avoid marking a plain link that navigates to account/sign-in instead of opening a menu.
    if (!panel && trigger.getAttribute('aria-haspopup')!=='true' && trigger.getAttribute('aria-haspopup')!=='menu') return
    clearTimeout(pendingTimer)
    document.documentElement.setAttribute(PENDING,id)
    // Let Bing run its own lazy rendering and actions. Only its first paint is suppressed.
    pendingTimer = setTimeout(releasePending,2200)
  }
  window.addEventListener('pointerdown',activate,true)
  window.addEventListener('click',activate,true)
  return ()=>{
    window.removeEventListener('pointerdown',activate,true)
    window.removeEventListener('click',activate,true)
    releasePending()
  }
}

export const bingAccountShadowCss = [
  ':host(['+HOST+']){display:block;position:absolute;inset:0 auto auto 0;width:0;height:0;pointer-events:none}',
  '.wow-bing-account-anchor{display:block;width:0;height:0}',
  '.wow-bing-account-flow{touch-action:pan-y;box-sizing:border-box;padding:12px;min-width:0;color:var(--TextFillColorPrimaryBrush)}',
  '.wow-bing-account-flow .win-text-block{min-width:0;max-width:100%;overflow-wrap:anywhere}',
  '.wow-bing-account-flow .wow-account-person{min-width:0}',
  '.wow-bing-account-flow .wow-account-grid{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:center;gap:12px}',
  '.wow-bing-account-flow .wow-account-header{display:flex;justify-content:space-between;align-items:center;gap:8px}',
  '.wow-bing-account-flow .wow-account-person .win-hyperlink-button{width:fit-content;max-width:100%;min-width:0}',
  '.wow-bing-account-flow .wow-account-row{display:flex;align-items:center;gap:10px;width:100%;min-width:0;text-align:start}',
  '.wow-bing-account-flow .wow-account-row .win-text-block{flex:1}',
  '.wow-bing-account-flow{--wow-account-row-height:40px;--wow-account-row-inset:12px}',
  '.wow-bing-account-flow .wow-account-menu-btn{box-sizing:border-box;width:100%!important;min-width:0!important;max-width:none!important;min-height:var(--wow-account-row-height)!important;height:auto!important;justify-self:stretch;align-self:stretch}',
  '.wow-bing-account-flow .wow-account-menu-btn .win-button-content-presenter{width:100%;min-height:0!important;height:auto;justify-items:start!important;justify-content:flex-start!important;align-items:center!important}',
  '.wow-bing-account-flow .wow-account-menu-btn .wow-account-row{margin:0}',
  '.wow-bing-account-flow .wow-account-action-btn{min-width:0;min-height:32px!important;height:32px!important;padding-block:0}',
  '.wow-bing-account-flow .wow-account-action-btn{display:flex;align-items:center;justify-content:flex-start;box-sizing:border-box}',
  '.wow-bing-account-flow .wow-account-action-btn :is(.win-button-content-presenter,.win-hyperlink-content-presenter){min-height:0!important;height:100%!important;align-self:stretch!important;display:flex;align-items:center!important;justify-content:flex-start!important;place-items:center start!important;padding-block:0!important}',
  '.wow-bing-account-flow .wow-account-action-btn :is(.win-text-block,.win-button-default-text){line-height:20px;align-self:center!important;margin:0!important}',
  '.wow-bing-account-flow .wow-account-profile-link,.wow-bing-account-flow .wow-account-profile-link .win-hyperlink-content-presenter{padding-inline:0!important;margin-inline:0!important;border-inline-width:0!important}',
  '.wow-bing-account-flow .wow-account-profile-link{align-self:flex-start!important;width:max-content!important;max-width:100%!important;justify-content:flex-start!important}',
  '.wow-bing-account-flow .wow-account-profile-link :is(.win-button-default-text,.win-text-block){place-self:center start!important;justify-self:start!important;text-align:start!important;padding:0!important}',
  '.wow-bing-account-flow .wow-account-theme-group{padding:4px 12px}',
  '.wow-bing-account-flow .win-expander{width:100%;min-width:0}',
  '.wow-bing-account-flow .win-expander-header{height:auto;min-height:var(--wow-account-row-height);padding-inline-start:var(--wow-account-row-inset)}',
  '.wow-bing-account-flow .wow-account-menu-btn .wow-account-row{place-self:stretch!important;width:100%}',
  '.wow-bing-account-flow .wow-account-row .win-font-icon{flex:none}',
  '.wow-bing-account-flow .win-expander-content{background:transparent}',
  '.wow-bing-account-flow .wow-account-subrows{padding:2px 0 2px 0}',
  '.wow-bing-account-flow .wow-account-footer{display:flex;flex-wrap:wrap;align-items:center;gap:0 6px}',
  '.wow-bing-account-flow .wow-account-brand{width:16px;height:16px;display:grid;grid-template-columns:1fr 1fr;gap:1px;align-self:center}'
].join('')

function nameOf(node) {
  const labelled = node.getAttribute('aria-labelledby')?.split(/\s+/).map(id=>document.getElementById(id)?.textContent).filter(Boolean).join(' ')
  const nativeLabel = node.labels ? [...node.labels].map(label=>label.textContent).join(' ') : ''
  const name = clean(node.getAttribute('aria-label') || labelled || nativeLabel || node.textContent || node.title)
  const visible = clean(node.textContent)
  return { name, label:visible && visible.length <= 130 ? visible : name }
}
function naturalLink(node) {
  return node instanceof HTMLAnchorElement && /^https?:$/.test(node.protocol) && !node.hasAttribute('download')
}
const COPYRIGHT = /©\s*\d{4}\s*Microsoft/iu
const copyrightRow = value => {
  const label=clean(value)
  return COPYRIGHT.test(label) && label.replace(COPYRIGHT,'').trim()===''
}
const standalonePrivacy = item => /^(?:privacy|隐私|隱私)$/iu.test(item.label)
function footerLinkKey(item) {
  if (!naturalLink(item.node)) return ''
  const url=new URL(item.node.href)
  for (const key of [...url.searchParams.keys()]) {
    if (/^(?:utm_.*|form|ocid|cvid|pc|msclkid)$/i.test(key)) url.searchParams.delete(key)
  }
  url.searchParams.sort()
  return url.origin+url.pathname.replace(/\/$/,'')+url.search+url.hash
}
function collectActions(panel, host) {
  return [...panel.querySelectorAll(ACTION)].filter(node=>{
    if (host.contains(node) || node.closest(UNSUPPORTED) || node.parentElement.closest(ACTION) || node.hasAttribute('download')) return false
    if (node instanceof HTMLAnchorElement && !naturalLink(node) && !/^(?:#|javascript:\s*(?:void\s*\(\s*0\s*\)|;)\s*;?)$/i.test(node.getAttribute('href') || '#')) return false
    return !!nameOf(node).name
  }).slice(0,160).map(node=>({node,...nameOf(node),disabled:node.matches(':disabled,[aria-disabled=true]'),checked: node.matches(':checked,[aria-checked=true],[aria-pressed=true],[aria-selected=true],[data-state=checked],.selected,.is-selected,.isSelected')}))
}
function nestedBody(panel, node, actions) {
  if (node.matches('summary') && node.parentElement.matches('details')) return node.parentElement
  for (const attr of ['aria-controls','aria-owns','data-target','data-controls']) {
    const target = document.getElementById((node.getAttribute(attr)||'').replace(/^#/,''))
    if (target && target!==node && panel.contains(target) && !target.contains(node)) return target
  }
  // Bing also uses disclosure headers with an adjacent list or region.
  const sibling = node.nextElementSibling || node.parentElement.closest('li,section')?.querySelector(':scope > ul,:scope > [role=group]')
  if (!sibling || sibling.matches(ACTION) || !sibling.matches('div,ul,ol,section,[role=group]')) return null
  const items = actions.filter(item=>sibling.contains(item.node))
  return items.length && items.every(item=>!SECTION_KIND(item.label) && !ROWS.some(([matcher])=>matcher.test(item.label))) ? sibling : null
}
function leafLines(container,identityActions=new Set()) {
  if (!container) return []
  return [...new Set([...container.querySelectorAll('a,h1,h2,h3,p,span,div,strong,b,small')].filter(el=>
    !el.children.length && (!el.closest(ACTION) || identityActions.has(el.closest(ACTION)) || EMAIL.test(clean(el.textContent))) && !el.matches('[aria-hidden=true]') && el.getClientRects().length
  ).map(el=>clean(el.textContent)).filter(s=>s && s.length<=155))].slice(0,5)
}
function modelOf(panel,host,priorOpen,themeSelection) {
  const actions=collectActions(panel,host).filter(item=>!copyrightRow(item.label) && !copyrightRow(item.name))
  const manage=actions.find(a=>MANAGE.test(a.name)||MANAGE.test(a.label))
  const profile=panel.querySelector('#id_d,[class*="profile" i]:has(img),[class*="account" i]:has(img)') ||
    manage?.node.parentElement.closest('section,li,div')
  const avatar = profile?.querySelector('img[src]') || [...panel.querySelectorAll('img[src]')].find(img=> {
    const box=img.getBoundingClientRect()
    return box.width>=28 && Math.abs(box.width-box.height)<5
  })
  const avatarUri = avatar?.currentSrc || avatar?.src || ''
  const identityActions = new Set(actions.filter(item=>{
    if (MANAGE.test(item.name) || MANAGE.test(item.label) || HEAD.test(item.label)) return false
    if (EMAIL.test(item.label)) return true
    return !!profile?.contains(item.node) && [...item.node.querySelectorAll('span,div,small')].some(el=>
      !el.children.length && EMAIL.test(clean(el.textContent)))
  }).map(item=>item.node))
  let lines=leafLines(profile,identityActions)
  if (!lines.length && manage) lines=leafLines(manage.node.parentElement.parentElement,identityActions).filter(t=>!ROWS.some(([match])=>match.test(t)))
  const accountEmail=[...identityActions].flatMap(node=>[clean(node.textContent),...leafLines(node,identityActions)]).find(t=>EMAIL.test(t))
  const identity=[...new Set([...lines,accountEmail].filter(t=>t&&!MANAGE.test(t)&&!HEAD.test(t)&&!copyrightRow(t)))]
  const header=actions.filter(a=>HEAD.test(a.label) || HEAD.test(a.name))
  const brand=!!(manage || profile || panel.querySelector('svg,img'))
  const footerRoot=panel.querySelector('footer,[class*="footer" i],[role=contentinfo]') ||
    [...panel.querySelectorAll('div,span,p')].find(el=>!el.children.length && copyrightRow(el.textContent))?.parentElement
  const footerCandidates=actions.filter(a=>(footerRoot && FOOT.test(a.label) && footerRoot.contains(a.node)) || (FOOT.test(a.label) && !ROWS.some(([match])=>match.test(a.label)) &&
    actions.indexOf(a)>actions.length*0.65))
  const footerSet=new Set(footerCandidates)
  const usedLinks=new Set(actions.filter(a=>!footerSet.has(a)).map(footerLinkKey).filter(Boolean))
  const footer=footerCandidates.filter(a=>{
    const key=footerLinkKey(a)
    if (!key) return true
    if (usedLinks.has(key)) return false
    usedLinks.add(key)
    return true
  })
  const copyright=(footerRoot?.textContent||'').match(COPYRIGHT)?.[0] || panel.textContent?.match(COPYRIGHT)?.[0]
  const excluded=new Set([...header,...footerCandidates,...(manage?[manage]:[])])
  const pool=actions.filter(a=>!excluded.has(a) && !identityActions.has(a.node))
  const sections=pool.filter(item=>SECTION_KIND(item.label) || SECTION_KIND(item.name)).map(item=>({
    ...item,id:SECTION_KIND(item.label)||SECTION_KIND(item.name),body:nestedBody(panel,item.node,pool),children:[],
  }))
  const assigned=new Set()
  for (const item of pool) {
    if (sections.some(s=>s.node===item.node)) continue
    const direct=sections.find(s=>s.body?.contains(item.node))
    const prefix=Subsections.find(([pattern])=>pattern.test(item.label)||pattern.test(item.name))?.[1]
    const owner=direct || sections.find(s=>s.id===prefix)
    if (owner) {owner.children.push(item);assigned.add(item.node)}
  }
  // Without a recognizable disclosure body, keep Bing's original control as an action.
  let hasPrivacy=false
  const rows=pool.filter(item=>{
    if (assigned.has(item.node)) return false
    if (!standalonePrivacy(item)) return true
    if (hasPrivacy) return false
    hasPrivacy=true
    return true
  }).map(item=>{
    const section=sections.find(s=>s.node===item.node)
    if (!section || !section.children.length) return item
    const explicit=item.node.matches('summary') ? item.node.parentElement.open : item.node.getAttribute('aria-expanded')
    const open=priorOpen.has(item.node) ? priorOpen.get(item.node) : explicit===true || explicit==='true'
    const selectedIndex=themeSelection.has(item.node) ? section.children.findIndex(child=>child.node===themeSelection.get(item.node)) : section.children.findIndex(child=>child.checked)
    return {...section,open,selectedIndex}
  })
  return {header,brand,identity,avatar:/^https:\/\//i.test(avatarUri)?avatarUri:'',manage,rows,footer,copyright}
}

function icon(Glyph) {return h(FontIcon,{Glyph,FontSize:20,'aria-hidden':'true'})}
function textBlock(Text, extra={}) { return h(TextBlock,{Text,FontSize:14,TextWrapping:'Wrap',...extra}) }
function stack(children,{Spacing=5,Orientation='Vertical'}={}) {return h('div',{style:{display:'flex',flexDirection:Orientation==='Horizontal'?'row':'column',gap:Spacing+'px',minWidth:0}},children)}
function row(item, glyph) {
  return h('span',{class:'wow-account-row'},[glyph?icon(glyph):null,textBlock(item.label)])
}
function relay(item,args) {
  if (item.disabled || !item.node.isConnected) return
  const event=args?.OriginalEvent
  if (naturalLink(item.node) && (event?.ctrlKey || event?.metaKey || event?.shiftKey || event?.altKey || event?.button>0)) return
  if (args) args.Handled=true
  item.node.click()
}
function action(item,style='row') {
  if (item.node.matches('input[type=radio],input[type=checkbox]')) {
    const Control=item.node.type==='radio'?RadioButton:CheckBox
    return h(Control,{key:item.node,Content:item.label,IsChecked:item.checked,IsEnabled:!item.disabled,Margin:'10,3',
      'onUpdate:IsChecked':value=>{if(Boolean(value)!==item.node.checked&&item.node.isConnected)item.node.click()} })
  }
  const link=naturalLink(item.node) && style!=='row'
  const click=(_sender,args)=>relay(item,args)
  const glyph=style==='row' ? ROWS.find(([match])=>match.test(item.label))?.[1] : ''
  return h(link?HyperlinkButton:Button,{key:item.node,class:style==='row'?'wow-account-menu-btn':style==='profile'?'wow-account-action-btn wow-account-profile-link':'wow-account-action-btn','aria-label':item.name,IsEnabled:!item.disabled,onClick:click,Content:style==='row'?undefined:item.label,
    ...(link?{NavigateUri:item.node.href,TargetName:item.node.target||'_self',Padding:0,MinHeight:32,Height:32,BorderThickness:0,HorizontalAlignment:'Left',HorizontalContentAlignment:'Left',VerticalContentAlignment:'Center'}:
      {Style:'SubtleButtonStyle',HorizontalAlignment:style==='row'?'Stretch':'Left',HorizontalContentAlignment:'Left',VerticalContentAlignment:'Center',
        Width:style==='row'?'100%':undefined,MinHeight:style==='row'?40:30,Padding:style==='row'?'12,0':'7,0'})}, style==='row'?{default:()=>row(item,glyph)}:undefined)
}
function brandMark() {
  return h('span',{class:'wow-account-brand','aria-label':'Microsoft',role:'img'},['#f25022','#7fba00','#00a4ef','#ffb900'].map(Background=>h(Border,{Background})))
}
function renderPanel(model, toggle, selectTheme) {
  const header=model.brand || model.header.length ? h('div',{class:'wow-account-header'},[
    model.brand?brandMark():null,
    stack(model.header.map(a=>action(a,'header')),{Orientation:'Horizontal',Spacing:4}),
  ]):null
  const profile=model.avatar || model.identity.length || model.manage ? h(Border,{key:JSON.stringify([model.avatar,model.identity,model.manage?.label]),class:'wow-account-person',Padding:10,CornerRadius:6,
    Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}'},{default:()=>h('div',{class:'wow-account-grid'},[
      h(PersonPicture,{Width:54,Height:54,DisplayName:model.identity[0]||'',ProfilePicture:model.avatar||undefined,VerticalAlignment:'Center'}),
      stack([
        ...model.identity.map((line,i)=>textBlock(line,i===0&&!EMAIL.test(line)?{FontWeight:'SemiBold'}:{Foreground:'{ThemeResource TextFillColorSecondaryBrush}'})),
        model.manage?action(model.manage,'profile'):null,
      ],{Spacing:2}),
    ])}):null
  const rows=model.rows.map(item=>!item.children?action(item):h(Expander,{key:item.node,Header:item.label,IsExpanded:item.open,Width:'100%',
    'onUpdate:IsExpanded':value=>toggle(item,value),IsEnabled:!item.disabled,Padding:'0,2'},{
    Header:()=>row(item,item.id==='settings'?'\uE713':'\uE790'),
    default:()=> item.id==='appearance' ? h(RadioButtons,{class:'wow-account-theme-group',ItemsSource:item.children.map(child=>child.label),
      SelectedIndex:item.selectedIndex,MaxColumns:1,'aria-label':item.label,
      'onUpdate:SelectedIndex':index=>selectTheme(item,index),
    }) : h('div',{class:'wow-account-subrows'},[stack(item.children.map(child=>action(child)),{Spacing:0})]),
  }))
  const footer=model.footer.length||model.copyright?h('div',{class:'wow-account-footer'},[
    ...model.footer.map(a=>action(a,'footer')),model.copyright?textBlock(model.copyright,{FontSize:12,Foreground:'{ThemeResource TextFillColorSecondaryBrush}'}):null,
  ]):null
  const stop=event=>event.stopPropagation()
  return h('div',{class:'wow-bing-account-flow',onClick:stop,onTouchstart:stop,onTouchend:stop,
    onContextmenu:event=>{event.preventDefault();stop(event)}}, [stack([header,profile,stack(rows,{Spacing:2}),footer],{Spacing:7})])
}

export function mountBingAccount(panel, makeScope) {
  const scope=makeScope()
  scope.host.setAttribute(HOST,'')
  panel.append(scope.host)
  const state=shallowRef(null)
  const priorOpen=new WeakMap()
  const themeSelection=new WeakMap()
  const content=document.createElement('div')
  // Flyout repositions during scrolling. Its anchor must not live in Bing's popup,
  // which Bing itself may hide while the replacement remains open.
  const anchor=document.createElement('span')
  anchor.setAttribute('data-wow-bing-placement-anchor','')
  anchor.setAttribute('aria-hidden','true')
  Object.assign(anchor.style,{position:'fixed',width:'0',height:'0',pointerEvents:'none',visibility:'hidden'})
  const portal=document.querySelector('[data-wow-bridge-overlay]')?.shadowRoot?.firstElementChild
  portal?.append(anchor)
  const observer=new MutationObserver(changes=>{if(changes.some(change=>!scope.host.contains(change.target)))sync()})
  observer.observe(panel,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['aria-expanded','aria-label','checked','class','hidden','open','src','style']})
  let snapshot='', flyout, live=true, width=360, masked=false, opening=false, dismissed=false
  const savedInert=panel.inert
  const pendingForPanel=()=> {
    const id=document.documentElement.getAttribute(PENDING)
    return id && (panel.closest('#'+id) || id==='id_hbfo' && panel.closest('#id_h [aria-labelledby=id_sc]'))
  }
  const anchorButton=()=>{
    const id=panel.getAttribute('aria-labelledby')
    return (id && document.getElementById(id)) || (panel.id==='id_hbfo'?document.getElementById('id_sc'):document.getElementById('id_l'))
  }
  panel.addEventListener('change',sync)
  const restore=()=>{
    panel.removeAttribute(ACTIVE)
    if (masked && panel.inert) panel.inert=savedInert
    masked=false
  }
  const hideBing=()=>{
    if(masked)return
    panel.setAttribute(ACTIVE,'')
    panel.inert=true
    masked=true
    if(pendingForPanel())releasePending()
  }
  function sync() {
    if (!live) return false
    if (panel.querySelector(UNSUPPORTED)) {
      state.value=null;restore();flyout?.Hide(false);snapshot=''
      if(pendingForPanel())releasePending()
      return false
    }
    const model=modelOf(panel,scope.host,priorOpen,themeSelection)
    if (!model.rows.length && !model.manage && !model.header.length) return false
    const next=JSON.stringify(model,(key,value)=> key==='body' || key==='node' ? undefined : value)
    const previous=state.value
    const nodes=model.rows.flatMap(item=>[item.node,...(item.children||[]).map(child=>child.node)])
    const previousNodes=previous?.rows.flatMap(item=>[item.node,...(item.children||[]).map(child=>child.node)])
    const sameNodes=(a,b)=>a?.length===b?.length && a.every((node,i)=>node===b[i])
    if(next===snapshot && sameNodes(nodes,previousNodes) && sameNodes([...model.header,...model.footer,model.manage].map(x=>x?.node),[...previous.header,...previous.footer,previous.manage].map(x=>x?.node)))return false
    snapshot=next
    state.value=model
    if (!flyout?.IsOpen) void open()
    return true
  }
  async function open() {
    await nextTick()
    if(!live || !anchor.isConnected || !flyout || !state.value || flyout.IsOpen || opening || masked || dismissed) return
    const bounds=panel.getBoundingClientRect()
    if (!bounds.width || !bounds.height) return
    anchor.style.left=bounds.left+'px'
    anchor.style.top=bounds.top+'px'
    opening=true
    try {
      await flyout.ShowAt(anchor,{Position:{X:0,Y:0}})
      if (live && flyout?.IsOpen) hideBing()
    } finally { opening=false }
  }
  function toggle(item,value) {
    priorOpen.set(item.node,value)
    // Keep disclosure state local. Clicking Bing's original heading can dismiss its popup.
    sync()
  }
  function selectTheme(item,index) {
    const choice=item.children[index]
    if (!choice || choice.disabled || !choice.node.isConnected || index===item.selectedIndex || !flyout?.IsOpen) return
    themeSelection.set(item.node,choice.node)
    choice.node.click()
    sync()
  }
  function closed() {
    if(!live || !masked)return
    const trigger=anchorButton()
    // Restore native visibility if Bing does not expose a trigger for this variation.
    if (trigger && panel.getAttribute('aria-hidden')!=='true' && panel.checkVisibility({checkVisibilityCSS:true}) && panel.getClientRects().length) {
      trigger.click()
      trigger.focus({preventScroll:true})
    }
    restore()
    if(pendingForPanel())releasePending()
  }
  function render(Teleport) {
    const rect=panel.getBoundingClientRect()
    if (rect.width>=145) width=Math.max(270,Math.min(450,rect.width))
    return h(Teleport,{key:scope.host,to:scope.mount},[
      h(Flyout,{Content:content,ref:el=>{flyout=el;if(el&&!el.IsOpen&&state.value)void open()},Placement:'BottomEdgeAlignedRight',
        LightDismissOverlayMode:'Off',onClosing:()=>{dismissed=true},onClosed:closed,
        FlyoutPresenterStyle:{Width:width,Padding:0,CornerRadius:9,BorderThickness:1,
          BorderBrush:'{ThemeResource SurfaceStrokeColorFlyoutBrush}',
          'ScrollViewer.HorizontalScrollMode':'Disabled','ScrollViewer.VerticalScrollBarVisibility':'Auto'},
      }),
      h(Teleport,{to:content},[state.value?renderPanel(state.value,toggle,selectTheme):null]),
    ])
  }
  return {...scope,sync,render,ownsPopup:()=>live && masked && !!flyout?.IsOpen,reset(){
    live=false
    observer.disconnect()
    panel.removeEventListener('change',sync)
    restore()
    flyout?.Hide(false)
    state.value=null
    anchor.remove()
    scope.host.remove()
  }}
}
