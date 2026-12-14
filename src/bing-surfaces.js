import { computed, h, shallowRef } from 'vue'
import { Border, Grid, ComboBox, PersonPicture, TextBlock, FontIcon, StackPanel } from 'winuionweb'
import { bingAccountCss, bingAccountShadowCss, mountBingAccount, watchBingAccountTrigger } from './bing-account.js'
import { newsArticleCards, newsFilters } from './bing-news.js'
import { addFlowSurfaces, createBingFlow, flowCss, flowShadowCss } from './bing-flow.js'
import { overviewRoot } from './bing-overview.js'
import bingCss from './bing.css?inline'

export const bingSurfaceCss = bingCss + flowCss + bingAccountCss + `
[data-wow-bing-page=results] :is(.wr_fav,.sb_tween_favicon):has(> [data-wow-bing-icon]) {position:relative}
[data-wow-bing-page=results] :is(.wr_fav,.sb_tween_favicon):has(> [data-wow-bing-icon=ready]) .siteicon {opacity:0}
[data-wow-bing-icon]:not([data-wow-bing-icon=ready]) {visibility:hidden}
[data-wow-bing-icon] {display:grid!important;place-items:center;position:absolute!important;inset:0;pointer-events:none!important}
[data-wow-bing-page=results] #b_context .richrsrailsuggestion:has(> [data-wow-bing-control=related]){height:auto!important;min-height:48px}
[data-wow-bing-page=results] #b_context .richrsrailsugwrapper:has([data-wow-bing-control=related]){height:auto!important}

[data-wow-bing-page] #b_header [data-wow-bing-search]:has(> [data-wow-bing-query]){position:relative!important}
`
const ICON = 'data-wow-bing-icon'
const CARD = 'data-wow-bing-surface'
const HOST = 'data-wow-bing-surface-host'
const GRID = 'data-wow-bing-columns'

export const bingSurfaceShadowCss = flowShadowCss + bingAccountShadowCss + `
:host([data-wow-bing-icon]) .wow-bridge-scope{display:flex}
:host([data-wow-bing-control=related][data-wow-bridge-sized]) .wow-bridge-scope>.win-btn{
  height:auto!important;min-height:var(--wow-native-height)!important
}
:host([data-wow-bing-control=related]) .wow-bing-control-content{
  height:auto;min-height:calc(var(--wow-native-height) - 2px);
  padding:6px 14px 6px max(14px,var(--wow-bing-text-left));align-items:center
}
:host([data-wow-bing-control=related]) .wow-bing-control-text{
  position:static;white-space:normal!important;line-height:var(--wow-native-line-height)!important;
  text-align:left;align-self:center!important;overflow-wrap:anywhere;text-wrap:balance;max-width:100%;min-width:0
}
:host([${HOST}]) .wow-bridge-scope{width:100%;height:100%;pointer-events:none}
:host([${GRID}]) .win-grid{align-items:start;overflow:visible}
:host([data-wow-bing-query]) .win-auto-suggest-box{position:absolute;inset:0;width:100%;min-width:0}
:host([data-wow-bing-query]) :is(.win-asb-anchor,.win-asb-textbox){height:100%;width:100%;min-width:0}
:host([data-wow-bing-query]) .win-textbox-ime-preview {
  box-sizing:border-box;height:var(--wow-query-edit-height);
  font:var(--wow-query-font)!important;
  padding-block:max(0px, calc((var(--wow-query-edit-height) - 1lh) / 2))!important;
  padding-inline:var(--wow-query-inline-inset)!important;
}
:host([data-wow-bing-query]) .win-textbox-delete-button{display:none}
[data-wow-bing-query-popup]{container-type:inline-size}
[data-wow-bing-query-popup] .win-asb-results{
  display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-auto-rows:auto;
}
[data-wow-bing-query-popup] .win-asb-results > .win-asb-item[data-wow-bing-suggestion-kind]{
  grid-row:var(--wow-asb-row);grid-column:1/-1;min-width:0;
}
[data-wow-bing-query-popup] .win-asb-results:has(>[data-wow-bing-suggestion-kind=related]) > [data-wow-bing-suggestion-kind=suggestion]{grid-column:1}
[data-wow-bing-query-popup] .win-asb-results > .win-asb-item[data-wow-bing-suggestion-kind=related]{grid-column:2}
[data-wow-bing-query-popup] .win-asb-results:has(>[data-wow-bing-suggestion-kind=related])::before{
  content:attr(data-wow-bing-related-title);grid-row:1;grid-column:2;align-self:center;
  padding:6px 10px;color:var(--TextFillColorSecondaryBrush);font-weight:600;pointer-events:none;
}
[data-wow-bing-query-popup] > .win-asb-popup-scroll{min-height:0;flex:1 1 auto}
[data-wow-bing-query-popup] > .wow-bing-asb-footer{
  flex:none;display:flex;justify-content:space-between;align-items:center;gap:4px;padding:4px;
  border-top:1px solid var(--DividerStrokeColorDefaultBrush);
}
.wow-bing-asb-footer > .win-btn{min-width:0;max-width:50%}
.wow-bing-asb-footer > .wow-bing-asb-report{margin-inline-start:auto}
@container(max-width:399px){
  [data-wow-bing-query-popup] .win-asb-results > .win-asb-item[data-wow-bing-suggestion-kind]{grid-row:var(--wow-asb-narrow-row)}
  [data-wow-bing-query-popup] .win-asb-results:has(>[data-wow-bing-suggestion-kind=related]) > :is([data-wow-bing-suggestion-kind=suggestion],[data-wow-bing-suggestion-kind=related]){grid-column:1/-1}
  [data-wow-bing-query-popup] .win-asb-results:has(>[data-wow-bing-suggestion-kind=related])::before{content:none}
}
:host([data-wow-bing-query]) .win-textbox-content-element{min-width:0}
:host([data-wow-bing-query]) slot{display:flex;width:var(--wow-query-width,100%);max-width:100%;align-items:center}
:host([data-wow-bing-wordmark]) .win-text-block{white-space:nowrap}
@media(max-width:500px){:host([data-wow-bing-wordmark]) .win-stack-panel>.win-text-block{display:none}}
`

// Bing captures a desktop-sized placeholder before the live header finishes
// wrapping. Remember only the expanded height, never the floating toolbar's.
function trackHeaderFlow(header) {
  const body = header.closest('body')
  if (!body) return
  const property = '--wow-bing-flow-height'
  const measure = () => {
    if (!header.isConnected || body.classList.contains('b_pinhead')) return
    const height = header.getBoundingClientRect().height
    if (height > 0 && body.style.getPropertyValue(property) !== height+'px')
      body.style.setProperty(property,height+'px')
  }
  const observer = new ResizeObserver(measure)
  observer.observe(header)
  return () => {
    observer.disconnect()
    body.style.removeProperty(property)
    header.removeAttribute('data-wow-bing-compact')
  }
}

// Retain the original nodes, including Bing's delegated actions, live images
// and complex HTML. Only layout and the card surfaces belong to the extension.
export function createBingSurfaces({makeScope,shell}) {
  const current = shallowRef([])
  const entries = new Map()
  const flow=createBingFlow(makeScope)
  let columns, stopAccountTrigger

  function detach(node) {
    const entry = entries.get(node)
    if (!entry) return
    if (entry === columns) {
      for (const [child, marker] of columns.slots) {
        if (child.parentElement === entry.host && (marker.parentNode || entry.host.parentNode)) {
          const before = marker.parentNode ? marker : entry.host
          const parent = before.parentNode
          if (parent.isConnected && child.isConnected) parent.moveBefore(child, before)
          else parent.insertBefore(child, before)
        }
        marker.remove()
      }
      columns = null
    }
    entry.stopFlow?.()
    entry.account?.reset()
    node.removeAttribute(CARD)
    node.removeAttribute('data-wow-bing-account-static')
    entry.host.remove()
    entries.delete(node)
  }
  function reset() {
    flow.reset()
    stopAccountTrigger?.()
    stopAccountTrigger = undefined
    for (const node of entries.keys()) detach(node)
    current.value = []
  }
  function layout(container) {
    if (!container?.moveBefore) return
    const main = container.querySelector(':scope > main')
    const aside = container.querySelector(':scope > aside:has(#b_context)')
    if (!main?.querySelector('#b_results') || main.slot || aside?.slot) return
    const scope = makeScope('div')
    const {host} = scope
    // The slotted content must remain discoverable by the control scanner.
    host.removeAttribute(shell)
    host.setAttribute(GRID,'')
    container.insertBefore(host,main)
    const slots = [main,aside].filter(Boolean).map(child => {
      const marker = document.createComment('Bing')
      child.before(marker)
      host.moveBefore(child,null)
      return [child,marker]
    })
    columns = {...scope,kind:'grid',slots}
    entries.set(container,columns)
  }

  function regionChoices(node) {
    return Array.from(node.querySelectorAll('#est_cn,#est_en'), (item, Index) => ({
      Index, Content:item.textContent.trim(), Text:item.textContent.trim(), node:item, IsEnabled:true,
    }))
  }
  function siteIcon(node) {
    const image = node.querySelector('.siteicon img')
    if (!image?.complete || image.naturalWidth <= 1 || !image.currentSrc) return null
    const {width,height} = image.getBoundingClientRect()
    const size = Math.min(node.clientWidth, node.clientHeight, width, height)
    if (size < 8 || size > 48 || parseFloat(getComputedStyle(node).borderRadius) < 12) return null
    return {source:image.currentSrc, size}
  }
  function accountPanels() {
    const roots = [...document.querySelectorAll('#id_h #id_d,#id_h #id_hbfo,#id_h [aria-labelledby="id_sc"],#id_d,#id_hbfo')]
    const visible = node => {
      if (!(node instanceof HTMLElement) || node.matches('iframe,script,style,input,form') ||
          node.closest('dialog,[role=alertdialog]') || !node.checkVisibility({checkVisibilityCSS:true}) ||
          (node.getAttribute('aria-hidden') === 'true' && !node.hasAttribute('data-wow-bing-account-flyout-source'))) return false
      const rect = node.getBoundingClientRect()
      return rect.width >= 145 && rect.height >= 52 && !!node.querySelector('a,button,[role=button],[role=menuitem],img,summary')
    }
    const panels = roots.map(root=>visible(root) ? root : [...root.children].find(visible)).filter(Boolean)
    return [...new Set(panels)].filter(panel=>!panels.some(other=>other!==panel && other.contains(panel)))
  }
  function sync(kind) {
    flow.sync(kind==='results')
    if (!kind) { if (entries.size || stopAccountTrigger) reset(); return }
    stopAccountTrigger ??= watchBingAccountTrigger()
    const container = kind === 'results' && document.querySelector('#b_content')
    const targets = new Map()
    function add(selector, type) {
      for (const node of document.querySelectorAll(selector)) targets.set(node,type)
    }
    for (const account of accountPanels()) targets.set(account,'account')
    if (['results','news','home'].includes(kind)) for(const card of newsArticleCards()) targets.set(card,'news-card')
    if (kind==='news') add(newsFilters,'news-filter')
    if (kind==='results') {
      add(overviewRoot,'overview')
      add(overviewRoot+' .cht_cit_panel:not(.b_hide)','overview-panel')
    }
    if (kind !== 'home') {
      add('#b_header:has(#sb_form .b_searchboxForm)', 'header')
      add('#b_header #sb_form .b_logoArea:has(.b_logo)', 'brand')
      add('#b_header #est_switch:has(#est_cn):has(#est_en):has(.est_selected)', 'region')
    }
    if (container) {
      add('#b_results .b_acf_card:has(> .developer_answercard_wrapper), #b_topw .b_acf_card:has(.rd_summary_info)', 'summary')
      add('#b_results .developer_answercard_wrapper:not(.b_acf_card *)', 'summary')
      addFlowSurfaces(add)
      add('#b_context .richrswrapper, #b_context .b_rrsr:not(.richrswrapper *)', 'side')
      add('#b_results > li.b_algo, #b_results > li.b_rs', 'result')
      add('#b_results .b_rcGbModCard.b_acf_card', 'tile')
      add('#b_results .wr_fav:has(.siteicon img), #b_tween .sb_tween_favicon:has(.siteicon img)', 'icon')
    } else if (kind === 'dictionary') add('.lf_area > .qdef', 'dictionary')

    let changed = false
    for (const [node,entry] of entries) {
      if (entry.stopFlow) {
        // A hidden account row still reserves a full grid track on some pages.
        const account = node.querySelector('#id_h')
        const compact = document.body.classList.contains('b_pinhead') &&
          (!account || getComputedStyle(account).visibility === 'hidden')
        node.toggleAttribute('data-wow-bing-compact',compact)
      }
      if (entry.kind === 'icon') {
        const icon = siteIcon(node)
        if (!icon) { detach(node); changed = true; continue }
        if (icon.source !== entry.icon.source || icon.size !== entry.icon.size) {
          if (icon.source !== entry.icon.source) entry.host.setAttribute(ICON,'')
          entry.icon = icon
          changed = true
        }
      }
      if (entry.kind === 'region') {
        const options = regionChoices(node)
        const selected = options.findIndex(x=>x.node.classList.contains('est_selected'))
        if (entry.selected !== selected || options.some((x,i)=>x.node !== entry.options[i]?.node || x.Text !== entry.options[i]?.Text)) {
          entry.selected = selected
          entry.options = options
          changed = true
        }
      }
      if (entry.host.parentElement === node && node.isConnected &&
          (entry === columns ? node === container && !node.querySelector(':scope > aside:has(#b_context)') && entry.slots.every(([child])=>child.parentElement === entry.host)
            : targets.get(node) === entry.kind || entry.account?.ownsPopup())) {
        if (entry.account?.sync()) changed = true
        continue
      }
      detach(node)
      changed = true
    }
    if (!columns && container) {
      layout(container)
      if (columns) changed = true
    }
    if (columns) {
      const split = container.clientWidth >= 950 && !!columns.host.querySelector(':scope > aside #b_context > li:not(.b_hide)')
      if (columns.split !== split) {
        columns.split = split
        columns.host.toggleAttribute('data-wow-bing-split', split)
        changed = true
      }
    }
    for (const [node,type] of targets) {
      if (entries.size >= 64 && type !== 'account') continue
      if (entries.has(node) || !node.getClientRects().length) continue
      if (type === 'result' && getComputedStyle(node).backgroundImage !== 'none') continue
      if (type==='news-filter' && [...targets.keys()].some(other=>other!==node && targets.get(other)==='news-filter' && other.contains(node))) continue
      if(type==='account'){
        if (getComputedStyle(node).position==='static') node.setAttribute('data-wow-bing-account-static','')
        const account=mountBingAccount(node,makeScope)
        entries.set(node,{...account,kind:type,account})
        account.sync()
        changed=true
        continue
      }
      const icon = type === 'icon' && siteIcon(node)
      if (type === 'icon' && !icon) continue
      const scope = makeScope()
      if (type === 'header' && kind === 'results') scope.stopFlow = trackHeaderFlow(node)
      if (icon) {
        scope.icon = icon
        scope.host.setAttribute(ICON,'')
        // Keep Bing's original icon visible until the package image is ready,
        // including lazy source changes, rejected image requests and CSP.
        scope.shadow.addEventListener('load',event=>{
          const image=event.target
          if (image.matches?.('.win-person-picture-photo-ellipse img') && image.naturalWidth>1 &&
              image.currentSrc===node.querySelector('.siteicon img')?.currentSrc) scope.host.setAttribute(ICON,'ready')
        },true)
        scope.shadow.addEventListener('error',()=>scope.host.setAttribute(ICON,''),true)
      } else if (type === 'brand') scope.host.setAttribute('data-wow-bing-wordmark','')
      else if (type === 'region') {
        scope.host.setAttribute('data-wow-bing-region','')
        scope.options = regionChoices(node)
        scope.selected = scope.options.findIndex(x=>x.node.classList.contains('est_selected'))
      } else {
        node.setAttribute(CARD,type)
        scope.host.setAttribute(HOST,'')
      }
      if (type !== 'region') scope.host.setAttribute('aria-hidden','true')
      // Do not change Bing's first-child selectors for source lines and tiles.
      node.append(scope.host)
      entries.set(node,{...scope,kind:type})
      changed = true
    }
    if (changed) current.value = [...entries.values()]
  }
  function render(Teleport) {
    return [...flow.render(Teleport),...current.value.map(({host,mount,kind,split,options,selected,account,icon}) => {
      if(account)return account.render(Teleport)
      let control
      if (kind === 'grid') {
        control = h(Grid,{Width:'100%',ColumnDefinitions:split?'2.2*,*':'*',ColumnSpacing:16,RowSpacing:12},
          {default:()=>h('slot')})
      } else if (kind === 'icon') {
        control = h(PersonPicture, {ProfilePicture:icon.source, Width:icon.size, Height:icon.size, IsTabStop:false})
      } else if (kind === 'region') {
        control = h(ComboBox,{
          Width:110, ItemsSource:options, SelectedIndex:selected, 'aria-label':'搜索版本',
          onSelectionChanged:(_sender,args) => {
            const choice = options[args?.AddedItems?.[0]?.Index]?.node
            if (choice?.isConnected && !choice.classList.contains('est_selected')) choice.click()
          },
        })
      } else if (kind === 'brand') {
        control = h(StackPanel,{Orientation:'Horizontal',Spacing:9},{default:()=>[
          h(FontIcon,{Glyph:'',FontSize:18,VerticalAlignment:'Center'}),
          h(TextBlock,{Text:'Microsoft Bing',FontSize:20,FontWeight:'SemiBold',TextWrapping:'NoWrap'}),
        ]})
      } else {
        control = h(Border,{
          Width:'100%',Height:'100%',CornerRadius:['summary','overview','overview-panel','citation','gallery','video-list'].includes(kind)?4:8,BorderThickness:1,
          Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}',
          BorderBrush:'{ThemeResource CardStrokeColorDefaultBrush}',IsHitTestVisible:false,
        })
      }
      return h(Teleport,{key:host,to:mount},[control])
    })]
  }
  return {sync,reset,render,current:computed(()=>[...current.value,...flow.current.value])}
}
