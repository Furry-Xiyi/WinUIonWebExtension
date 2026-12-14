import {bindWinUITextHistory} from './text-context-menu.js'
import { defineComponent, h, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { Border, Button, FontIcon, Grid, HyperlinkButton, PersonPicture, StackPanel, TextBlock, TextBox, ThemeShadow } from 'winuionweb'
import { CopyIndicator } from './bing-summary.js'

export const overviewRoot = ':is(#b_topw,#b_results) .cht_container:has(> .cht_root .cht_mdroot)'
const inOverview = selector => overviewRoot+' :is('+selector+')'
export const overviewInfoSelector = inOverview('.cht_header .cht_disclaimer_trigger,.cht_header .cht_action_btn.cht_disclaimer')
export const overviewShowAllSelector = '.cht_cit_exp_wrap button,.cht_cit_exp[role=button]:not(:has(button))'
const card = '.cht_cit > a[href]:has(> .cht_cit_wrapper .cht_cit_title_text)'
const action = [
  '.cht_txt_obs .b_acf_expansion_control button',
  overviewShowAllSelector,
  '.cht_cit_panel_close', '.b_csb_submit',
  '.cht_header :is(.fdbk_tu_container,.fdbk_td_container) button',
  '.cht_codblk_copy',
  '.hov_carousel_btn',
].join(',')
const editable = ':is(textarea,input:not([type]),input[type=text],input[type=search],[contenteditable=true],[contenteditable=plaintext-only])'
const composer = ':is(.qna_composer_host,.b_csb,[class^=b_csb_],[class*=" b_csb_"])'
const field = composer+' '+editable+','+editable+composer
const composerCandidate = 'div:has(.b_csb_submit),form:has(.b_csb_submit),section:has(.b_csb_submit)'
const translateResult='#b_results .b_algo .b_attribution .b_tranthis'
export const overviewSelector = inOverview(card+','+action+','+field+','+composerCandidate)+','+translateResult
const clean = value => value?.replace(/\s+/g,' ').trim() || ''
const composerBoundary='.cht_root,.cht_txt_cont,.cht_txt_obs,.cht_container'
const nativeComposerPaint=':is(.qna_composer_host,.cht_txt_cont,.cht_txt_obs,.b_acf_answer_expansion_control,'+
  '[class*="b_csb"],[class*="composer"])'
const DECORATION='data-wow-overview-decoration'
const DECORATION_HOST='data-wow-overview-decoration-host'

// The original citation/disclosure stays hit-testable at its real coordinates.
// Bing uses that exact element to anchor a citation card or accessibility hint.
export function createBingOverviewDecorations(makeScope) {
  const current=shallowRef([])
  const entries=new Map()
  function remove(node,entry) {
    node.removeAttribute(DECORATION)
    entry.host.remove()
    entries.delete(node)
  }
  function sync(enabled) {
    const visible=new Set(enabled?document.querySelectorAll(inOverview(
      '.cht_mdroot a.md_citlink:has(.md_citlink__site),.cht_header .cht_action_btn.cht_disclaimer,.cht_header .cht_disclaimer_trigger',
    )):[])
    let changed=false
    for(const [node,entry] of entries) {
      if(!visible.has(node) || !entry.host.isConnected) { remove(node,entry);changed=true }
    }
    for(const node of visible) {
      const info=node.matches(overviewInfoSelector)
      const site=clean(node.querySelector('.md_citlink__site')?.textContent)
      const suffix=clean(node.querySelector('.md_citlink__more')?.textContent)
      const image=node.querySelector('.md_citlink__fav-img')
      const photo=image?.currentSrc || image?.src || ''
      if(!info && !site)continue
      const old=entries.get(node)
      if(old && old.site===site && old.suffix===suffix && old.photo===photo)continue
      if(old)remove(node,old)
      const entry={...makeScope('span'),info,site,suffix,photo}
      entry.host.setAttribute('aria-hidden','true')
      entry.host.setAttribute(DECORATION_HOST,'')
      node.append(entry.host)
      node.setAttribute(DECORATION,info?'info':'citation')
      entries.set(node,entry)
      changed=true
    }
    if(changed)current.value=[...entries.values()]
  }
  return {sync,render:Teleport=>current.value.map(entry=>h(Teleport,{key:entry.host,to:entry.mount},[
    h(Border,{CornerRadius:4,Width:'100%',Height:'100%',class:'wow-overview-pill',
      Background:entry.info?'Transparent':'{ThemeResource ControlFillColorSecondaryBrush}',
      BorderBrush:entry.info?'Transparent':'{ThemeResource ControlStrokeColorDefaultBrush}',
      BorderThickness:entry.info?0:1,IsHitTestVisible:false,
    },{default:()=>[entry.info?h(FontIcon,{Glyph:'\uE946',FontSize:16}):
      h(StackPanel,{Orientation:'Horizontal',Spacing:3,HorizontalAlignment:'Center',VerticalAlignment:'Center'}, {default:()=>[
        h(PersonPicture,{Width:12,Height:12,ProfilePicture:entry.photo,DisplayName:entry.site,IsTabStop:false}),
        h(TextBlock,{Text:entry.site+(entry.suffix?' '+entry.suffix:''),FontSize:12,TextWrapping:'NoWrap'}),
      ]})]}),
  ]))}
}

function composerOwner(node) {
  const submit = node.matches('.b_csb_submit') ? node : node.querySelector('.b_csb_submit')
  if (!submit) return null
  let owner = null
  for (let parent=submit.parentElement;parent && !parent.matches(composerBoundary);parent=parent.parentElement) {
    if (parent.querySelector('.cht_mdroot,.cht_cit_root') || parent.querySelectorAll('.b_csb_submit').length!==1) break
    if (parent.matches(composerCandidate) && parent.querySelector(editable)) owner=parent
    if (owner && !parent.matches(composer)) break
  }
  return owner
}

export function overviewComposerParts(el) {
  return {field:el.querySelector(editable),submit:el.querySelector('.b_csb_submit')}
}

const OverviewComposerAction=defineComponent({
  props:{native:{type:HTMLElement,required:true}},
  setup(props){
    const revision=ref(0)
    const refresh=()=>{revision.value++}
    const observer=new MutationObserver(refresh)
    onMounted(()=>observer.observe(props.native,{subtree:true,childList:true,characterData:true,
      attributes:true,attributeFilter:['disabled','aria-disabled','aria-label']}))
    onBeforeUnmount(()=>observer.disconnect())
    return ()=>{
      void revision.value
      const el=overviewComposerParts(props.native).submit
      return el && renderBingOverview({kind:'summary-overview-action',el},{
        IsEnabled:!el.matches(':disabled,[aria-disabled=true]'),
      })
    }
  },
})

export function bingOverviewKind(el,page) {
  if (page!=='results' || !el.matches(overviewSelector)) return ''
  if(el.matches(translateResult))return clean(el.textContent)?'summary-overview-translate':''
  if (el.matches(composerCandidate) && composerOwner(el)===el) return 'summary-overview-composer'
  if ((el.matches(field) || el.matches('.b_csb_submit')) &&
      composerOwner(el.closest(composerCandidate) || el)?.contains(el)) return ''
  if (el.matches(card)) return /^https?:$/.test(el.protocol) ? 'summary-overview-source' : ''
  if (el.matches(field) && !el.closest('.cht_mdroot')) return 'summary-overview-field'
  // The scan also visits composer ancestors. Their aggregate text can contain
  // "Show all", but only an explicitly matched action is a Button.
  return el.matches(action) && clean(el.getAttribute('aria-label') || el.textContent)
    ? 'summary-overview-action' : ''
}

export function renderBingOverview({kind,el,inComposer},common) {
  const getText = selector => clean(el.querySelector(selector)?.textContent)
  if(kind==='summary-overview-translate') {
    const label=clean(el.textContent)
    return h(Button,{...common,Style:'SubtleButtonStyle',Padding:0,Content:label,
      'aria-label':label,onClick:()=>{if(el.isConnected)el.click()}})
  }
  if (kind==='summary-overview-composer') {
    const parts=overviewComposerParts(el)
    if (!parts.field || !parts.submit) return null
    const field=renderBingOverview({kind:'summary-overview-field',el:parts.field,inComposer:true},{
      IsEnabled:!parts.field.matches(':disabled,[aria-disabled=true]'),
      CornerRadius:3,
    })
    const submit=h(OverviewComposerAction,{native:el})
    return h(Border,{
      class:'wow-overview-composer',Width:'100%',Height:'100%',CornerRadius:4,
      Background:'{ThemeResource SolidBackgroundFillColorBaseBrush}',
      BorderBrush:'{ThemeResource ControlStrokeColorDefaultBrush}',BorderThickness:1,
      Translation:{X:0,Y:0,Z:24},
    },{default:()=>[
      h(Border.Shadow,null,{default:()=>[h(ThemeShadow)]}),
      h(Border.Child,null,{default:()=>[h(Grid,{
        Width:'100%',Height:'100%',class:'wow-overview-composer-grid',
        onClick:event=>{
          if (!event.target.closest('button,input,textarea')) {
            event.currentTarget.querySelector('textarea,input')?.focus({preventScroll:true})
          }
        },
      },{default:()=>[field,submit]})]}),
    ]})
  }
  if (kind==='summary-overview-field') {
    const read = () => 'value' in el ? el.value : el.innerText
    const placeholder = el.getAttribute('placeholder') || el.getAttribute('data-placeholder') ||
      el.getAttribute('aria-placeholder') || ''
    const field=h(TextBox,{ref:bindWinUITextHistory,
      ...common, Text:read()||'', PlaceholderText:placeholder,
      'aria-label':el.getAttribute('aria-label') || placeholder || common['aria-label'],
      AcceptsReturn:el instanceof HTMLTextAreaElement || el.isContentEditable,
      TextWrapping:'Wrap',ShowDeleteButton:false,IsReadOnly:!!el.readOnly,
      MaxLength:el.maxLength>0?el.maxLength:0,
      'onUpdate:Text':text=>{
        if (!el.isConnected || el.readOnly || !common.IsEnabled || text===read()) return
        if ('value' in el) {
          const prototype=el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
          Object.getOwnPropertyDescriptor(prototype,'value').set.call(el,text)
        } else el.textContent=text
        el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'insertText'}))
      },
    })
    if(inComposer)return field
    return h(Border,{class:'wow-overview-field-shadow',Width:'100%',Height:'100%',CornerRadius:4,
      Translation:{X:0,Y:0,Z:24},
    },{default:()=>[
      h(Border.Shadow,null,{default:()=>[h(ThemeShadow)]}),
      h(Border.Child,null,{default:()=>[field]}),
    ]})
  }
  if (kind==='summary-overview-source') {
    const site = getText('.cht_cit_site_domain') || getText('.cht_cit_site') || el.hostname
    const title = getText('.cht_cit_title_text')
    const path = getText('.cht_cit_url,.cht_cit_link') || el.href
    const image = el.querySelector('.cht_favicon,.cht_cit_src img,.cht_cit_wrapper img')
    return h(HyperlinkButton,{
      ...common,'aria-label':title,NavigateUri:el.href,TargetName:el.target||'_self',
      Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}',
      BorderBrush:'{ThemeResource CardStrokeColorDefaultBrush}',BorderThickness:1,CornerRadius:4,
      Foreground:'{ThemeResource TextFillColorPrimaryBrush}',HorizontalContentAlignment:'Stretch',
      VerticalContentAlignment:'Center',Padding:0,
      onClick:(_sender,args)=>{
        const event=args?.OriginalEvent
        if (!event || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
        args.Handled=true
        if(el.isConnected)el.click()
      },
    },{default:()=>h(StackPanel,{Spacing:3,class:'wow-overview-source'}, {default:()=>[
      h(StackPanel,{Orientation:'Horizontal',Spacing:5,class:'wow-overview-site'}, {default:()=>[
        h(PersonPicture,{ProfilePicture:image?.currentSrc||image?.src,DisplayName:site,Width:16,Height:16,IsTabStop:false,'aria-hidden':'true'}),
        h(TextBlock,{Text:site,FontSize:12,TextWrapping:'NoWrap',Foreground:'{ThemeResource TextFillColorSecondaryBrush}'}),
      ]}),
      h(TextBlock,{Text:title,FontSize:14,FontWeight:'SemiBold',TextWrapping:'Wrap'}),
      h(TextBlock,{Text:path,FontSize:12,TextWrapping:'NoWrap',Foreground:'{ThemeResource TextFillColorSecondaryBrush}',class:'wow-overview-url'}),
    ]})})
  }
  const close=el.matches('.cht_cit_panel_close')
  const submit=el.matches('.b_csb_submit')
  const copy=el.matches('.cht_codblk_copy')
  const up=!!el.closest('.fdbk_tu_container')
  const down=!!el.closest('.fdbk_td_container')
  const nav=el.matches('.hov_carousel_btn')
  const glyph=close?'\uE8BB':up?'\uE8E1':down?'\uE8E0':nav?(el.matches('.hov_carousel_prev')?'\uE76B':'\uE76C'):''
  const toggle=!!el.closest('.b_acf_expansion_control')
  const label=clean(el.querySelector('.acf-button-standard__label,.cht_cit_exp_text')?.textContent || el.getAttribute('aria-label') || el.textContent)
  return h(Button,{
    ...common,Style:glyph||copy?'SubtleButtonStyle':submit?'AccentButtonStyle':undefined,
    class:submit?'wow-overview-submit':copy?'wow-overview-copy':undefined,Padding:0,
    CornerRadius:copy?4:undefined,HorizontalContentAlignment:'Center',
    'aria-label':label,'aria-expanded':el.getAttribute('aria-expanded')??undefined,
    'aria-pressed':el.getAttribute('aria-pressed')??undefined,
    'aria-controls':el.getAttribute('aria-controls')??undefined,
    onClick:()=>{if(el.isConnected && !el.matches(':disabled,[aria-disabled=true]'))el.click()},
  },{default:()=>glyph?h(FontIcon,{Glyph:glyph,FontSize:close?14:18}):
    copy?h(CopyIndicator,{native:el,size:16}):h(StackPanel,{
    Orientation:'Horizontal',Spacing:6,class:submit?'wow-overview-submit-label':undefined,
  },{default:()=>[
    h(TextBlock,{Text:label,TextWrapping:'NoWrap',FontSize:14}),
    submit && h(FontIcon,{Glyph:'\uE70E',FontSize:12}),
    toggle && h(FontIcon,{Glyph:el.getAttribute('aria-expanded')==='true'?'\uE70E':'\uE70D',FontSize:12}),
  ]})})
}

export function submitOverviewField(el,event) {
  if (event.key!=='Enter' || event.shiftKey || event.isComposing || event.keyCode===229) return
  const submit = el.closest('.cht_container')?.querySelector('.b_csb_submit')
  if (!submit || submit.matches(':disabled,[aria-disabled=true]')) return
  event.preventDefault()
  submit.click()
}

export const bingOverviewShadowCss = `
:host([${DECORATION_HOST}]) .wow-bridge-scope {width:100%;height:100%}
.wow-overview-pill {display:grid;place-items:center;overflow:hidden;box-sizing:border-box}
.wow-overview-pill .win-text-block {line-height:1.2}
:host([data-wow-bing-control=summary-overview-translate]) .win-button-content-presenter {
  min-width:0;min-height:0;height:auto!important;padding:2px 6px!important
}
:host([data-wow-bing-control=summary-overview-translate]) .win-button-default-text {
  font-size:var(--wow-native-font-size,12px)!important;line-height:1.15!important;white-space:normal!important;overflow-wrap:anywhere;
  display:block;min-width:0;text-align:start;overflow:visible!important
}
:host([data-wow-bing-control=summary-overview-translate]) .win-btn {min-height:20px!important;height:auto!important}
:host([data-wow-bing-control=summary-overview-source]) .win-hyperlink-content-presenter {
  width:100%;min-width:0;min-height:0;padding:0!important;box-sizing:border-box;overflow:hidden
}
:host([data-wow-bing-control=summary-overview-source]) :is(.wow-overview-source,.wow-overview-site) {width:100%;min-width:0}
:host([data-wow-bing-control=summary-overview-source]) .wow-overview-source {
  box-sizing:border-box;padding:8px 16px
}
:host([data-wow-bing-control=summary-overview-source]) .win-text-block {min-width:0;overflow:hidden}
:host([data-wow-bing-control=summary-overview-source]) .wow-overview-url {text-overflow:ellipsis}
:host([data-wow-bing-control=summary-overview-source]) .wow-overview-site .win-text-block {text-overflow:ellipsis}
:host([data-wow-bing-control=summary-overview-action]) .wow-bridge-scope>.win-btn {padding:0!important}
:host([data-wow-bing-control=summary-overview-action]) .win-button-content-presenter {
  min-width:0;min-height:0;padding:0!important;width:100%;height:100%;justify-content:center!important
}
:host([data-wow-overview-show-all]) :is(.wow-bridge-scope,.win-btn,.win-button-content-presenter) {
  width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box
}
.wow-overview-field-shadow .win-border-content,.wow-overview-field-shadow .win-textbox {
  width:100%!important;height:100%!important;min-width:0!important
}
:host([data-wow-bing-control=summary-overview-composer]) .wow-overview-composer {
  position:relative;display:block;box-sizing:border-box
}
.wow-overview-composer .win-border-content {position:relative;width:100%;height:100%}
.wow-overview-composer .wow-overview-composer-grid {position:relative;min-width:0;min-height:0}
.wow-overview-composer .win-textbox {
  position:absolute!important;inset:0;width:100%!important;height:100%!important;
  min-width:0!important;max-width:none!important;box-sizing:border-box;
  --TextControlThemePadding:12px 14px 44px;
}
.wow-overview-composer .win-textbox :is(.win-textbox-content-element,textarea,input) {min-width:0;width:100%}
.wow-overview-composer .win-textbox :is(.win-textbox-border,.win-textbox-content) {height:100%;box-sizing:border-box}
.wow-overview-composer .win-textbox-border {background:transparent!important}
.wow-overview-composer .win-textbox :is(textarea,input) {
  padding:12px 14px 44px!important;box-sizing:border-box
}
.wow-overview-composer .win-btn {
  position:absolute!important;inset-inline-end:10px;inset-block-end:9px;
  width:max-content;max-width:calc(100% - 20px);min-width:0;min-height:34px;z-index:1
}
.wow-overview-submit-label {
  padding:6px 14px!important;box-sizing:border-box
}
.wow-overview-composer .win-textbox-border:not(:focus-within) {
  box-shadow:none!important
}
`

// Keep Bing's real rich document, citation popovers and clipped/expanded
// layout in place. Replace the decorative fade, not the expansion logic.
export const bingOverviewCss = `
[data-wow-bing-page=results] ${overviewRoot}[data-wow-bing-surface=overview] {border-radius:4px!important}
[data-wow-bing-page=results] [${DECORATION}] {position:relative!important;background:transparent!important;border-color:transparent!important}
[data-wow-bing-page=results] [${DECORATION}] > :not([${DECORATION_HOST}]) {opacity:0!important}
[data-wow-bing-page=results] [${DECORATION_HOST}] {
  display:block!important;position:absolute!important;inset:0;pointer-events:none!important
}
[data-wow-bing-page=results] [${DECORATION}=citation]:hover,
[data-wow-bing-page=results] [${DECORATION}=info]:hover {background:var(--wow-bing-ControlFillColorTertiaryBrush)!important;border-radius:4px}
[data-wow-bing-page=results] [data-wow-overview-info-linked]:not([data-wow-overview-info-open]) {
  visibility:hidden!important;pointer-events:none!important
}
[data-wow-bing-page=results] [data-wow-overview-info-linked][data-wow-overview-info-open] {
  color:var(--wow-bing-TextFillColorPrimaryBrush)!important;
  background:var(--wow-bing-SolidBackgroundFillColorBaseBrush)!important;
  border:1px solid var(--wow-bing-ControlStrokeColorDefaultBrush);border-radius:4px!important
}
[data-wow-bing-page=results] [data-wow-bing-control=summary-overview-translate] {
  width:max-content!important;max-width:100%!important;min-height:20px;height:auto!important;
  flex:0 0 auto!important;align-self:start;vertical-align:middle
}
[data-wow-bing-page=results] .b_attribution:has(>[data-wow-bing-control=summary-overview-translate]) > cite {
  min-inline-size:0!important;flex:0 1 auto!important;
}
[data-wow-bing-page=results] ${overviewRoot} .cht_mdroot a[href]:not(.md_citlink) {
  color:var(--wow-bing-AccentTextFillColorPrimaryBrush);text-underline-offset:2px
}
[data-wow-bing-page=results] ${overviewRoot} .cht_mdroot :is(.cht_codblk,pre) {
  border-radius:4px!important;
  border-color:var(--wow-bing-ControlStrokeColorDefaultBrush);
  background-color:var(--wow-bing-ControlFillColorSecondaryBrush)
}
[data-wow-bing-page=results] :is(.cht_container .cht_mdroot,.developer_answercard_wrapper,.dev_ac_wrapper_RichDevAnchor_AC)
  :is(table,[role=table],.cht_table_wrap,.cht_tbl_wrap,.cht_table_scroll,.cht_tbl_scroll) {
  border-radius:4px!important
}
/* Clip the painted table corners without changing its collapsed borders or
   the surrounding scroll container's horizontal scrolling. */
[data-wow-bing-page=results] :is(.cht_container .cht_mdroot,.developer_answercard_wrapper,.dev_ac_wrapper_RichDevAnchor_AC)
  :is(table,[role=table]) {
  clip-path:inset(0 round 4px)
}
[data-wow-bing-page=results] #b_content #b_mcw:has(#b_topw .cht_container .cht_mdroot) {
  width:100%!important;margin-block-start:0!important
}
[data-wow-bing-page=results] #b_topw:has(.cht_container .cht_mdroot),
[data-wow-bing-page=results] #b_topw > li:has(.cht_container .cht_mdroot) {
  width:100%!important;max-width:100%!important;min-width:0!important;box-sizing:border-box;
  margin-inline:0!important;padding-inline:0!important
}
[data-wow-bing-page=results] #b_topw > li:has(.cht_container .cht_mdroot) {padding-block-start:0!important}
[data-wow-bing-page=results] #b_topw:has(.cht_container[data-wow-bing-surface=overview]),
[data-wow-bing-page=results] #b_results > li:has(.cht_container[data-wow-bing-surface=overview]) {
  margin-block-end:12px!important
}
[data-wow-bing-page=results] #b_topw .cht_container[data-wow-bing-surface=overview] {
  width:100%!important;box-sizing:border-box;padding-inline:16px!important
}
[data-wow-bing-page=results] ${overviewRoot} .cht_cits {
  margin-inline:0!important;min-width:0;max-width:100%
}
@media (min-width:761px) {
  [data-wow-bing-page=results] #b_topw .cht_root:has(> .cht_txt_cont .cht_mdroot):has(> .cht_cit_root:not(.b_hide)) {
    display:flex!important;gap:24px;align-items:flex-start;min-width:0;max-width:100%
  }
  [data-wow-bing-page=results] #b_topw .cht_root:has(> .cht_cit_root:not(.b_hide)) > .cht_txt_cont:has(.cht_mdroot) {
    flex:1 1 0;min-width:0!important;max-width:none!important
  }
  [data-wow-bing-page=results] #b_topw .cht_root > .cht_cit_root:not(.b_hide) {
    position:relative!important;inset:auto!important;flex:0 0 clamp(250px,34%,420px);
    width:auto!important;padding-inline:0!important
  }
}
[data-wow-bing-page=results] ${overviewRoot} .b_acf_expansion_gradient_overlay {
  opacity:0!important;pointer-events:none!important
}
[data-wow-bing-page=results] ${overviewRoot} :is(.cht_mdroot,.cht_cit_panel_title) {
  color:var(--wow-bing-TextFillColorPrimaryBrush)!important;
  font-family:"Segoe UI Variable Text","Segoe UI",system-ui,sans-serif
}
[data-wow-bing-page=results] ${overviewRoot} .cht_mdroot :is(h2,h3,h4,hr) {border-color:var(--wow-bing-DividerStrokeColorDefaultBrush)}
[data-wow-bing-page=results] ${overviewRoot} .cht_mdroot code {
  color:var(--wow-bing-TextFillColorPrimaryBrush)!important;
  background:var(--wow-bing-ControlFillColorSecondaryBrush)!important
}
[data-wow-bing-page=results] ${overviewRoot} .cht_mdroot .md_citlink:not([${DECORATION}]) {
  color:var(--wow-bing-TextFillColorSecondaryBrush)!important;
  background:var(--wow-bing-ControlFillColorSecondaryBrush)!important;
  border:1px solid var(--wow-bing-ControlStrokeColorDefaultBrush);border-radius:4px
}
[data-wow-bing-page=results] ${overviewRoot} .cht_mdroot .md_citlink:not([${DECORATION}]):hover {
  background:var(--wow-bing-ControlFillColorTertiaryBrush)!important
}
[data-wow-bing-page=results] ${overviewRoot} .cht_cit_panel[data-wow-bing-surface=overview-panel] {
  background:var(--wow-bing-SolidBackgroundFillColorBaseBrush)!important;
  border-color:var(--wow-bing-ControlStrokeColorDefaultBrush)!important;
  border-radius:4px
}
[data-wow-bing-page=results] [data-wow-overview-copy] {
  inline-size:28px!important;block-size:28px!important;min-inline-size:28px!important;
  min-block-size:28px!important;max-inline-size:none!important;box-sizing:border-box
}
[data-wow-bing-page=results] ${overviewRoot}:has(.cht_cit_panel[data-wow-bing-surface=overview-panel]:not(.b_hide)) {
  z-index:110!important
}
[data-wow-bing-page=results] ${overviewRoot} .cht_cit_panel_header {
  background:var(--wow-bing-SolidBackgroundFillColorBaseBrush)!important;
  border-bottom:1px solid var(--wow-bing-DividerStrokeColorDefaultBrush)
}
[data-wow-bing-page=results] ${overviewRoot} .cht_cit_panel_title {
  font-size:20px!important;font-weight:600!important
}
[data-wow-bing-page=results] ${overviewRoot} .cht_cit_root {
  padding-inline:12px!important;box-sizing:border-box
}
[data-wow-bing-page=results] #b_topw .cht_container[data-wow-bing-surface=overview] .cht_cit_root {
  padding-inline:0!important
}
[data-wow-bing-page=results] #b_topw .cht_container[data-wow-bing-surface=overview] :is(.cht_cit_cont,.cht_cits,.cht_cit_list .cht_cit) {
  width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box
}
[data-wow-bing-page=results] #b_topw .cht_cit_list .cht_cit [data-wow-bing-control=summary-overview-source] {
  width:100%!important
}
[data-wow-bing-page=results] ${overviewRoot} .cht_cit_panel_content {
  padding:10px 12px 12px!important;box-sizing:border-box
}
[data-wow-bing-page=results] ${overviewRoot} .cht_cit_panel_header {
  padding-inline:12px!important;box-sizing:border-box
}
[data-wow-bing-page=results] ${overviewRoot} [data-wow-bing-control=summary-overview-composer] {
  display:block!important;width:100%!important;max-width:100%!important;min-width:0!important;
  min-height:104px;box-sizing:border-box;isolation:isolate
}
[data-wow-bing-page=results] ${overviewRoot} ${nativeComposerPaint}:has([data-wow-bing-control=summary-overview-composer]),
[data-wow-bing-page=results] ${overviewRoot} ${nativeComposerPaint}:has([data-wow-bing-control=summary-overview-composer])::before,
[data-wow-bing-page=results] ${overviewRoot} ${nativeComposerPaint}:has([data-wow-bing-control=summary-overview-composer])::after {
  background:none!important;box-shadow:none!important;filter:none!important;backdrop-filter:none!important;
  border-image:none!important
}
[data-wow-bing-page=results] ${overviewRoot}:has([data-wow-bing-control=summary-overview-composer]) :is(.b_csb_shadow,.b_csb_gradient,.qna_composer_shadow,.qna_composer_gradient) {
  opacity:0!important;pointer-events:none!important
}
[data-wow-bing-page=results] ${overviewRoot} .cht_cit_exp_wrap:has([data-wow-bing-control=summary-overview-action]) .cht_cit_exp_acf_favicons {
  visibility:hidden
}
[data-wow-bing-page=results] ${overviewRoot} :is(.cht_cit_exp_wrap,.cht_cit_exp_acf):has([data-wow-overview-show-all]),
[data-wow-bing-page=results] ${overviewRoot} [data-wow-overview-show-all] {
  inline-size:100%!important;min-inline-size:0!important;max-inline-size:100%!important;
  box-sizing:border-box;align-self:stretch!important;margin-inline:0!important
}
[data-wow-bing-page=results] ${overviewRoot} :is(.cht_cit_exp_wrap,.cht_cit_exp_acf):has([data-wow-overview-show-all]) {
  padding-inline:0!important
}
[data-wow-bing-page=results] ${overviewRoot} .b_acf_expansion_control [data-wow-bing-control=summary-overview-action] {
  width:fit-content!important;min-width:98px!important
}
@media (max-width:760px), (max-width:1024px) and (orientation:portrait) {
  [data-wow-bing-page=results] #b_topw:has(.cht_container .cht_mdroot),
  [data-wow-bing-page=results] #b_topw > .b_ans:has(.cht_container .cht_mdroot) {
    width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box
  }
  [data-wow-bing-page=results] ${overviewRoot} {
    width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box
  }
  [data-wow-bing-page=results] ${overviewRoot} > .cht_root {
    display:flex!important;flex-direction:column;gap:12px;align-items:stretch;
    min-width:0!important;max-width:100%!important;width:100%!important
  }
  [data-wow-bing-page=results] ${overviewRoot} .cht_txt_cont,
  [data-wow-bing-page=results] ${overviewRoot} .cht_txt_obs,
  [data-wow-bing-page=results] ${overviewRoot} .cht_cit_root:not(.b_hide),
  [data-wow-bing-page=results] ${overviewRoot} .cht_cit_cont {
    width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box
  }
  [data-wow-bing-page=results] ${overviewRoot} .cht_cit_root:not(.b_hide) {
    position:static!important;inset:auto!important;flex:0 0 auto!important;
    margin:0!important;padding-inline:0!important
  }
  [data-wow-bing-page=results] #b_topw .cht_root:has(> .cht_cit_root:not(.b_hide)) > .cht_txt_cont {flex:0 0 auto}
  [data-wow-bing-page=results] ${overviewRoot} .cht_cits {
    display:flex!important;flex-direction:column;align-items:stretch;gap:8px;
    width:100%;min-width:0
  }
  [data-wow-bing-page=results] ${overviewRoot} .cht_cit_exp_wrap {
    width:100%;max-width:100%;min-width:0;align-self:stretch
  }
  [data-wow-bing-page=results] ${overviewRoot} .cht_cit_list {
    display:grid;grid-template-columns:minmax(0,1fr);gap:8px;overflow:visible
  }
  [data-wow-bing-page=results] ${overviewRoot} .cht_cit {
    width:100%!important;min-width:0!important;max-width:100%!important;box-sizing:border-box
  }
  [data-wow-bing-page=results] ${overviewRoot} .cht_cit [data-wow-bing-control=summary-overview-source] {
    width:100%!important;min-height:80px
  }
  [data-wow-bing-page=results] ${overviewRoot} .cht_mdroot {overflow-wrap:anywhere}
  [data-wow-bing-page=results] ${overviewRoot} .cht_mdroot pre {max-width:100%;overflow-x:auto}
  [data-wow-bing-page=results] ${overviewRoot} .cht_txt_obs:not(.b_removeShadow):has(.cmc_expansion_visible) {
    overflow:hidden!important
  }
  [data-wow-bing-page=results] ${overviewRoot} .cht_cit_panel:not(.b_hide) {
    position:fixed!important;inset:auto 10px max(10px,env(safe-area-inset-bottom))!important;
    width:auto!important;min-width:0!important;max-width:none!important;max-height:75dvh!important;
    margin:0!important;box-sizing:border-box;overflow:auto;overscroll-behavior:contain
  }
}
`
