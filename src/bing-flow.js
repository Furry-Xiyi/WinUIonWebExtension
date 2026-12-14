import { h, shallowRef } from 'vue'
import { Button, FontIcon, HyperlinkButton, TextBlock } from 'winuionweb'

const ROOT = ':is(#b_results,#b_topw)'
const FLOW = 'data-wow-bing-flow'
const SOURCE = 'data-wow-bing-flow-source'
const moduleRoot = ':is(.acfImgAns,.vsathm)'
const legacyAction = '.b_module_expansion_control > .b_btnContainer > .b_CompactExpansion[role=button][aria-expanded]'
const footerAction = 'a.acf-button-standard__link[href],button.acf-button-standard__btn'
const ctaCaption = '.acf-button-standard__label,.b_CompactExpansionBtnText,.seeAll_txt'
const resultsLabel = /^(?:(?:see|view|show|load)\s+(?:all|more)(?:\s+(?:results|images|pictures|videos|news|stories|articles|matches|products|places))?|all (?:results|images|videos|news)|(?:查看|顯示|显示|檢視|浏览|瀏覽|加载|載入)(?:所有|全部|更多)(?:图像|圖片|图片|影像|視頻|视频|影片|短片|結果|结果|資訊|资讯|新闻|新聞|文章|商品|地点|地點)?|(?:查看|查閱)\s*MSN\s*上(?:的)?\s*更多文章|(?:see|view|read)\s+more (?:articles|stories) on MSN|(?:show|see) less|收起|顯示較少|显示较少)[.!…。]?$/iu
export const isBingFlowSource = el => !!el.closest('['+SOURCE+']')
const clean = text => text?.replace(/\s+/g,' ').trim() || ''
const valid = a => a instanceof HTMLAnchorElement && a.hasAttribute('href') &&
  /^https?:$/.test(a.protocol) && !a.username && !a.password && !a.hasAttribute('download')

export function addFlowSurfaces(add) {
  add(ROOT+' .b_genserp_container .gs_h.gs_caphead:has(.gs_caphead_main .gs_text)', 'summary')
  add(ROOT+' .b_genserp_container .gs_cit:has(> a[href]):has(.gs_cit_title_text)', 'citation')
  add(ROOT+' .acfImgAns:has(.iaheader a[href]):has(.iacf_imglnk img)', 'gallery')
  add(ROOT+' .vsathm:has(.vsatitle a[href]):has(.mc_vtvc_title)', 'video-list')
}

export const flowCss = `
[${SOURCE}]{display:none!important}
[${FLOW}]{display:block!important;min-width:0;max-width:100%;box-sizing:border-box}
[data-wow-bing-page=results] .gs_caphead[data-wow-bing-surface=summary] .gs_caphead_main {
  padding-block:12px!important;
}
[data-wow-bing-page=results] .gs_caphead[data-wow-bing-surface=summary] :is(.gs_text,.gs_p,.gs_tkn) {
  color:var(--wow-bing-TextFillColorPrimaryBrush)!important;
}
[data-wow-bing-page=results] .gs_cit[data-wow-bing-surface=citation] {
  box-sizing:border-box!important;border:0!important;border-radius:4px!important;
  background:transparent!important;min-width:0!important;max-width:100%!important
}
[data-wow-bing-page=results] .gs_cit [${FLOW}=citation] {
  width:100%;height:100%
}
[data-wow-bing-page=results] [${FLOW}=citation] .gs_cit_wrapper {
  display:block!important;box-sizing:border-box!important;width:100%!important;max-width:100%!important;
  background:transparent!important;white-space:normal;text-align:start
}
[data-wow-bing-page=results] [${FLOW}=citation] :is(.gs_cit_site,.gs_cit_snip_text) {
  color:var(--wow-bing-TextFillColorSecondaryBrush)!important
}
[data-wow-bing-page=results] [${FLOW}=citation] .gs_cit_title_text {
  color:var(--wow-bing-AccentTextFillColorPrimaryBrush)!important;overflow-wrap:anywhere
}
[data-wow-bing-page=results] :is([data-wow-bing-surface=gallery],[data-wow-bing-surface=video-list]) {
  min-width:0!important;max-width:100%!important;box-sizing:border-box!important;
  border-radius:4px!important;background:transparent!important
}
[data-wow-bing-surface=gallery] :is(.iaheader,.iacfm,.iacf_crsl,.iacf_plan,.iacfmit,.iacf_info,.salink),
[data-wow-bing-surface=video-list] :is(.vsa,.btitle,.mmlist) {
  background-color:transparent!important;box-shadow:none!important
}
#b_content [data-wow-bing-surface=gallery] .iacf_info :is(.iacf_tt,.iacf_tt a,.iacf_tt a *,.iacf_dm,.iacf_dm *),
[data-wow-bing-surface=video-list] .mc_vtvc_title {
  color:var(--wow-bing-TextFillColorPrimaryBrush)!important
}
[data-wow-bing-surface=gallery] .iacfmit :is(.mimg,.iacf_imglnk,.iacf_imglnk img,.cico:not(.iacf_dm *)) {border-radius:6px!important}
[data-wow-bing-page=results] :is(.iaheader,.vsatitle):has(> [${FLOW}=heading]) {
  display:flex!important;align-items:center;box-sizing:border-box;min-height:48px;height:auto!important;
  padding:6px 14px!important;margin:0!important;white-space:normal!important
}
[data-wow-bing-page=results] .salink:has([${FLOW}]) {
  background:none!important;
  width:100%!important;height:auto!important;margin:0!important;padding:0!important
}
#b_content [data-wow-bing-surface=gallery] .salink:has([data-wow-bing-flow])::before,
#b_content [data-wow-bing-surface=gallery] .b_overlay > .btn:has(> [data-wow-bing-flow=arrow]) > .bg {
  background:none!important;pointer-events:none!important
}
#b_content [data-wow-bing-surface=gallery] .iacfmit a:not(.iacf_imglnk),
#b_content [data-wow-bing-surface=gallery] .iacfmit a:not(.iacf_imglnk) * {
  color:var(--wow-bing-TextFillColorPrimaryBrush)!important
}
[data-wow-bing-flow=arrow] {
  position:absolute!important;top:50%;left:50%;transform:translate(-50%,-50%);
  width:32px;height:36px;
}
[data-wow-bing-page=results] .salink .acf-inline-expansion__expand:has(> [${FLOW}=expand]) .iacf_ie_expand_fw {display:none!important}
[data-wow-bing-page=results] :is([${FLOW}=more],[${FLOW}=expand],[${FLOW}=tile-more]) {
  display:grid!important;place-items:center;box-sizing:border-box;min-width:0;max-width:100%;width:100%!important;
  height:auto!important;margin:0!important;padding:10px 12px 12px!important;background:transparent!important
}
[data-wow-bing-page=results] [${FLOW}=tile-more]{height:100%!important;padding:4px!important}
[data-wow-bing-page=results] :is(.salink,.b_module_expansion_control,.b_btnContainer,.carousel_seemore):has([${FLOW}=expand],> [${FLOW}=more],> [${FLOW}=tile-more]) {
  background:none!important;border:0!important;box-shadow:none!important
}
[data-wow-bing-page=results] .b_module_expansion_control:has([${FLOW}=expand]) :is(.b_btnContainer) {
  position:static!important;width:100%!important;height:auto!important;transform:none!important
}
[data-wow-bing-page=results] :is(.salink,.b_module_expansion_control,.b_btnContainer):has([${FLOW}=more],[${FLOW}=expand])::before,
[data-wow-bing-page=results] :is(.salink,.b_module_expansion_control,.b_btnContainer):has([${FLOW}=more],[${FLOW}=expand])::after {content:none!important}
`

export const flowShadowCss = `
:host([${FLOW}]) .wow-bridge-scope{min-width:0;max-width:100%;width:100%}
:host([${FLOW}=citation]) :is(.wow-bridge-scope,.win-hyperlink-button,.win-hyperlink-content-presenter,slot){
  width:100%!important;height:100%!important;display:block!important;min-width:0!important;
  min-height:0!important;box-sizing:border-box;padding:0!important;border:0!important;text-decoration:none!important
}
:host([${FLOW}=heading]) :is(.win-hyperlink-button,.win-hyperlink-content-presenter){
  width:fit-content;max-width:100%;height:auto!important;white-space:normal!important;
  padding:0!important;justify-content:flex-start!important;text-decoration:none!important
}
.wow-flow-heading{display:flex;align-items:center;gap:8px;min-width:0;text-align:start;overflow-wrap:anywhere}
.wow-flow-heading .win-text-block{min-width:0;white-space:normal!important;overflow-wrap:anywhere}
.wow-flow-result-cta.win-btn{width:fit-content;max-width:100%;min-width:0;height:auto;min-height:32px;white-space:normal}
.wow-flow-result-cta .win-button-content-presenter{min-width:0;text-align:center}
.wow-flow-result-cta .win-button-default-text{white-space:normal;overflow-wrap:anywhere;text-align:center;line-height:1.3}
`

function link(item, content) {
  const {anchor, label} = item
  return h(HyperlinkButton,{
    NavigateUri:anchor.href,TargetName:anchor.target || '_self',Padding:0,
    'aria-label':label,HorizontalContentAlignment:'Left',
    onClick:(_,args)=>{
      const event=args?.OriginalEvent
      if(!event || event.button!==0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)return
      args.Handled=true
      if(anchor.isConnected && valid(anchor))anchor.click()
    },
  },{default:()=>content})
}

function renderEntry(item) {
  const icon = () => h(FontIcon,{Glyph:'\uE76C',FontSize:12,VerticalAlignment:'Center',IsHitTestVisible:false})
  if(item.type==='arrow')return h(Button,{
    Width:32,Height:36,Padding:0,'aria-label':item.label,
    onClick:(_,args)=>{
      args?.OriginalEvent?.stopPropagation()
      if(item.anchor.isConnected && !item.anchor.matches('.disabled,[aria-disabled=true]'))item.anchor.click()
    },
  },{default:()=>h(FontIcon,{Glyph:item.anchor.classList.contains('prev')?'\uE76B':'\uE76C',FontSize:14})})
  if(item.type==='citation')return link(item,h('slot'))
  if(item.type==='heading')return link(item,h('span',{class:'wow-flow-heading'},[
    h(TextBlock,{Text:item.label,FontSize:18,FontWeight:'SemiBold',TextWrapping:'Wrap'}),icon(),
  ]))
  // Dispatch to the original trigger once, outside the replacement event path.
  return h(Button,{
    Style:'AccentButtonStyle',class:'wow-flow-result-cta',Padding:'10,5',Content:item.label,
    'aria-label':item.anchor.getAttribute('aria-label') || item.label,IsEnabled:!item.anchor.matches(':disabled,[aria-disabled=true]'),
    'aria-expanded':item.anchor.getAttribute('aria-expanded')??undefined,
    'aria-controls':item.anchor.getAttribute('aria-controls')??undefined,
    onClick:(_,args)=>{
      const event=args?.OriginalEvent
      event?.preventDefault()
      event?.stopPropagation()
      if(!item.anchor.isConnected)return
      if(item.type==='expand'){item.anchor.click();return}
      if(!valid(item.anchor))return
      if(event && (event.ctrlKey||event.shiftKey||event.metaKey||event.altKey)){
        item.anchor.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,
          ctrlKey:event.ctrlKey,shiftKey:event.shiftKey,metaKey:event.metaKey,altKey:event.altKey}))
      }else item.anchor.click()
    },
  })
}

export function createBingFlow(makeScope) {
  const entries=new Map()
  const current=shallowRef([])
  function remove(entry){
    const {source,host,body,anchor}=entry
    if(body?.parentNode===host && !anchor.querySelector(':scope > .gs_cit_wrapper'))anchor.insertBefore(body,anchor.firstChild)
    source.removeAttribute(SOURCE)
    host.remove()
    entries.delete(anchor)
  }
  function reset(){
    for(const entry of entries.values())remove(entry)
    current.value=[]
  }
  function sync(enabled){
    if(!enabled){if(entries.size)reset();return}
    const next=new Set()
    let changed=false
    function add(anchor,type,source,label,body){
      if(!source||!label||label.length>380)return
      if(type==='arrow'){
        if(anchor.matches('.disabled,[aria-disabled=true]'))return
      }else if(type==='expand' ? !anchor.matches('button,'+legacyAction) : !valid(anchor))return
      if(source.parentElement?.closest('[hidden],.b_hide,[aria-hidden=true]'))return
      const prior=entries.get(anchor)
      const key=[type,anchor.href,anchor.target,label,anchor.disabled,...['aria-label','aria-expanded','aria-controls','aria-disabled'].map(name=>anchor.getAttribute(name))].join('\n')
      if(prior && prior.type===type && prior.source===source && prior.body===body && prior.host.isConnected &&
        prior.host.parentElement===source.parentElement &&
        (!body||body.parentNode===prior.host)){
        // A site often changes aria-expanded or swaps the action label in place.
        // Keep the real WinUI button and its keyboard focus across that update.
        if(prior.key!==key){
          entries.set(anchor,{...prior,key,label})
          changed=true
        }
        next.add(anchor)
        return
      }
      if(prior){remove(prior);changed=true}
      if(!source.getClientRects().length||source.closest('[hidden],.b_hide,[aria-hidden=true]'))return
      const scope=makeScope('span')
      const {host}=scope
      host.setAttribute(FLOW,type)
      host.addEventListener('click',event=>event.stopPropagation())
      if(type==='more'||type==='tile-more')host.addEventListener('auxclick',event=>{
        if(event.button!==1 || !anchor.isConnected || !valid(anchor))return
        event.preventDefault()
        anchor.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window,ctrlKey:true}))
      })
      source.after(host)
      if(body){
        if(host.moveBefore && body.isConnected)host.moveBefore(body,null)
        else host.append(body)
      }
      source.setAttribute(SOURCE,'')
      entries.set(anchor,{...scope,source,anchor,label,body,key,type})
      next.add(anchor)
      changed=true
    }
    for(const anchor of document.querySelectorAll(ROOT+' .b_genserp_container .gs_cit > a[href]')){
      const body=anchor.querySelector(':scope > .gs_cit_wrapper') || entries.get(anchor)?.host.querySelector(':scope > .gs_cit_wrapper')
      if(!body || body.hasAttribute('slot') || body.querySelector('button,a,input,video,iframe,[role=button]'))continue
      const label=clean(body.querySelector('.gs_cit_title_text')?.textContent)
      if(label)add(anchor,'citation',anchor,label,body)
    }
    for(const block of document.querySelectorAll(ROOT+' '+moduleRoot)){
      for(const arrow of block.querySelectorAll('.b_overlay > .btn:is(.prev,.next)[role=button][aria-label]')){
        add(arrow,'arrow',arrow.querySelector(':scope > .vcac'),clean(arrow.getAttribute('aria-label')))
      }
      const heading=block.querySelector('.iaheader > a.iacf_head[href],.vsatitle > a[href]')
      if(heading && !heading.querySelector('button,img,video'))add(heading,'heading',heading,clean(heading.textContent))
      for(const footer of block.querySelectorAll('.salink .acf-inline-expansion__expand > acf-section-footer')){
        const button=footer.querySelector('button')
        const label=clean(button?.querySelector('.acf-button-standard__label')?.textContent || button?.getAttribute('aria-label'))
        if(button)add(button,'expand',footer,label)
      }
      for(const anchor of block.querySelectorAll('.salink a[href]:has(> acf-section-footer)')){
        const footer=anchor.querySelector(':scope > acf-section-footer')
        if(!footer || footer.querySelectorAll('button').length!==1)continue
        const label=clean(anchor.getAttribute('aria-label') || footer.querySelector('.acf-button-standard__label')?.textContent)
        add(anchor,'more',anchor,label)
      }
    }
    // Match footer structures rather than the query or a single module type.
    for(const footer of document.querySelectorAll(ROOT+' acf-section-footer')){
      if(footer.closest('.salink,[role=dialog],.cht_container'))continue
      const action=footer.querySelector(footerAction)
      if(!action || footer.querySelectorAll(footerAction).length!==1)continue
      const wrapped=footer.parentElement.matches('a[href]') ? footer.parentElement : null
      const target=wrapped || action
      const label=clean(action.querySelector(ctaCaption)?.textContent || action.textContent || target.getAttribute('aria-label'))
      if(!entries.has(target) && !resultsLabel.test(label) && !resultsLabel.test(clean(target.getAttribute('aria-label'))))continue
      add(target,target.matches('button')?'expand':'more',wrapped || footer,label)
    }
    for(const action of document.querySelectorAll(ROOT+' '+legacyAction)){
      const label=clean(action.querySelector(ctaCaption)?.textContent)
      if(entries.has(action) || resultsLabel.test(label))add(action,'expand',action,label)
    }
    for(const link of document.querySelectorAll(ROOT+' .b_module_expansion_control a.b_moreLink[href]')){
      const label=clean(link.textContent || link.getAttribute('aria-label'))
      if(resultsLabel.test(label))add(link,'more',link,label)
    }
    for(const link of document.querySelectorAll(ROOT+' :is(.carousel_seemore,.see_more) > a.b_moreLink[href]')){
      const label=clean(link.querySelector('.seeAll_txt')?.textContent)
      if(resultsLabel.test(label))add(link,'tile-more',link,label)
    }
    for(const [anchor,entry] of entries)if(!next.has(anchor)){remove(entry);changed=true}
    if(changed)current.value=[...entries.values()]
  }
  return {sync,reset,current,render:Teleport=>current.value.map(entry=>
    h(Teleport,{key:entry.host,to:entry.mount},[renderEntry(entry)]))}
}
