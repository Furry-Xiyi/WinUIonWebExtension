import { h, shallowRef } from 'vue'
import { Border, FontIcon, HyperlinkButton, TextBlock } from 'winuionweb'

const HOST='data-wow-inline-news'
const OLD='data-wow-inline-news-source'
const IMAGE='data-wow-inline-news-image'
const ACTIVE='#ans_nws:has(['+HOST+'=card])'
const nativeChrome=':is(.news-wrap,.na_cnt_cjk,.na_card_wrp.nscjk_card)'
const CARDS='#ans_nws .na_card_wrp.nscjk_card'
const HEAD='#ns_mag_ht.ns_mag_ht_link'
const clean=text=>String(text||'').replace(/\s+/g,' ').trim()

export const isInlineNewsSource=node=>!!node.closest('['+OLD+']')
export const inlineNewsCss=[
  '['+OLD+']{display:none!important}',
  '['+HOST+']{display:block!important;box-sizing:border-box;inline-size:100%;max-inline-size:100%;min-inline-size:0;align-self:stretch}',
  '['+IMAGE+'=cover]{display:block!important;width:100%!important;height:100%!important;object-fit:cover;border-radius:5px}',
  '['+IMAGE+'=brand]{display:block!important;width:16px!important;height:16px!important;object-fit:contain;border-radius:2px}',
  // Bing sizes this widget via nested flex and grid wrappers. Only stretch
  // the chain that actually contains our news cards, not the results rail.
  ':is(#b_results,#b_topw) :is(.nsacf_container,.acf_mainline,.b_wpt_container,.gs_Grid,.cards):has(#ans_nws ['+HOST+']),#ans_nws:has(['+HOST+']),#ans_nws:has(['+HOST+']) :is(.news-wrap,.na_cnt_cjk,.na_card_wrp){box-sizing:border-box;inline-size:100%!important;width:100%!important;max-inline-size:100%!important;min-inline-size:0!important;align-self:stretch!important;justify-self:stretch!important}',
  // Keep the native containers as layout anchors only; the WinUI cards own all paint.
  ACTIVE+','+ACTIVE+' '+nativeChrome+'{border:0!important;outline:0!important;box-shadow:none!important;background:none!important;padding:0!important;margin-inline:0!important;border-radius:0!important;overflow:visible!important}',
  ACTIVE+' .na_cnt_cjk{display:flex!important;flex-direction:column;gap:8px;min-width:0;max-width:100%}',
  ACTIVE+' .na_card_wrp.nscjk_card{display:block!important;margin:0!important;min-height:0!important;height:auto!important}',
  ACTIVE+'::before,'+ACTIVE+'::after,'+ACTIVE+' '+nativeChrome+'::before,'+ACTIVE+' '+nativeChrome+'::after{content:none!important;display:none!important}',
  ACTIVE+' > :is(hr,[role=separator]),'+ACTIVE+' :is(.news-wrap,.na_cnt_cjk,.na_card_wrp.nscjk_card) > :is(hr,[role=separator],.news-divider,.nscjk_divider){display:none!important}',
  ':is(#b_results,#b_topw) .cards:has(>'+ACTIVE+'),:is(#b_results,#b_topw) .cards:has(>['+HOST+'=heading]){border:0!important;background:none!important;box-shadow:none!important;border-radius:0!important}',
].join('')
export const inlineNewsShadowCss=[
  ':host(['+HOST+']){display:block;min-inline-size:0;max-inline-size:100%}',
  '.wow-inline-news-card{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:start;min-inline-size:0}',
  '.wow-inline-news-card .wow-inline-news-copy{min-width:0;display:flex;flex-direction:column;align-items:stretch;gap:6px}',
  '.wow-inline-news-card .wow-inline-news-copy .win-hyperlink-button{width:fit-content;max-width:100%;min-width:0;white-space:normal;justify-content:flex-start;padding:0}',
  '.wow-inline-news-card .wow-inline-news-copy .win-hyperlink-content-presenter,.wow-inline-news-heading .win-hyperlink-content-presenter{padding:0!important;border-inline-width:0!important;min-width:0;min-height:0;justify-items:start!important;justify-content:flex-start!important}',
  '.wow-inline-news-card .win-text-block{min-width:0;max-width:100%;overflow-wrap:anywhere}',
  '.wow-inline-news-card .wow-inline-byline,.wow-inline-news-heading-content{display:inline-flex;gap:8px;align-items:center;min-width:0}',
  '.wow-inline-news-card .wow-inline-cover{width:clamp(76px,22vw,128px);aspect-ratio:4/3;min-height:0;min-width:0;overflow:hidden;align-self:start!important;justify-self:end!important}',
  '.wow-inline-news-card .wow-inline-cover .win-hyperlink-content-presenter{padding:0!important;display:block;min-height:0;height:100%;width:100%}',
  '.wow-inline-news-card .wow-inline-cover slot{display:block;width:100%;height:100%}',
  '.wow-inline-news-heading{padding-inline:0!important;justify-content:flex-start!important;margin-inline:0!important}',
  '.wow-inline-news-heading-content{white-space:nowrap;max-width:100%;margin-inline:0!important}',
  '.wow-inline-news-heading-content .win-text-block{white-space:nowrap}',
  // The title occupies the text column, with the label aligned rather than
  // centered in the presenter. Short headlines must match the summary inset.
  '.wow-inline-news-card .wow-inline-news-copy .wow-inline-news-story{display:flex!important;align-self:stretch!important;width:100%!important;justify-content:flex-start!important;text-align:start!important}',
  '.wow-inline-news-story .win-hyperlink-content-presenter{display:flex!important;align-self:stretch!important;width:100%!important;justify-content:flex-start!important;align-items:center!important;text-align:start!important}',
  '.wow-inline-news-story .win-text-block{flex:0 1 auto;align-self:auto!important;justify-self:start!important;text-align:start!important;margin-inline:0!important}',
  '.wow-inline-news-summary{display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}',
  '@media (max-width:480px){.wow-inline-news-card{gap:12px}.wow-inline-news-card .wow-inline-cover{width:clamp(64px,22vw,92px)}.wow-inline-news-shell{padding:12px!important}}',
].join('')

const http=anchor=>{
  if(!anchor || anchor.hasAttribute('download'))return false
  try{const url=new URL(anchor.href);return /^https?:$/.test(url.protocol)&&!url.username&&!url.password}catch{return false}
}
function read(row,existing) {
  const article=row.querySelector(':scope > a.nscjk_card_link[href]')
  const heading=clean(article?.querySelector('.nscjk_card_title')?.textContent)
  if(!http(article)||!heading||heading.length>400||article.querySelector('form,input,button,iframe,video,canvas'))return null
  const publisher=row.querySelector(':scope > a.pub_site_link[href]')
  const prior=existing?.article===article?existing.images:[]
  const nodes=[
    ['cover',article.querySelector('.imagewrap img,.itm_img img')],
    ['brand',article.querySelector('.publogo img,img.pubimg')],
  ].map(([slot,node])=>[slot,node||prior?.find(mark=>mark.slot===slot&&article.contains(mark.placeholder))?.image])
  return {article,heading,publisher:http(publisher)?publisher:null,
    publisherText:clean(article.querySelector('.na_footer_name')?.textContent||publisher?.getAttribute('aria-label')),
    time:clean(article.querySelector('.news_footer .b_secondaryText')?.textContent),
    summary:clean(article.querySelector('.nscjk_card_snippet')?.textContent),nodes}
}
function textBlock(Text,props={}) {
  return h(TextBlock,{Text,TextWrapping:'Wrap',...props})
}
function follow(source,args) {
  const e=args?.OriginalEvent
  if(!e || e.button!==0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey)return
  args.Handled=true
  if(source.isConnected && http(source))source.click()
}
function link(source,content,props={}) {
  return h(HyperlinkButton,{NavigateUri:source.href,TargetName:source.target||'_self',
    HorizontalContentAlignment:'Left',VerticalContentAlignment:'Center',Padding:0,
    'aria-label':props['aria-label'],onClick:(_sender,args)=>follow(source,args),...props},{default:()=>content})
}

export function createBingInlineNews({makeScope}) {
  const current=shallowRef([])
  let entries=new Map()
  function detach(item) {
    for(const mark of item.images) {
      const {image,placeholder,originalSlot}=mark
      if(image.parentElement===item.host && placeholder.isConnected) {
        const parent=placeholder.parentNode
        if(parent.moveBefore)parent.moveBefore(image,placeholder)
        else parent.insertBefore(image,placeholder)
      }
      if(originalSlot===null)image.removeAttribute('slot')
      else image.setAttribute('slot',originalSlot)
      image.removeAttribute(IMAGE)
      placeholder.remove()
    }
    item.old.forEach(node=>node.removeAttribute(OLD))
    item.host.remove()
  }
  function reset() {
    entries.forEach(detach)
    entries=new Map()
    current.value=[]
  }
  function imageSlot(item,slot,image) {
    if(!image?.parentNode)return
    const placeholder=document.createComment('Bing story image')
    image.before(placeholder)
    const originalSlot=image.getAttribute('slot')
    image.setAttribute('slot',slot)
    image.setAttribute(IMAGE,slot)
    if(item.host.moveBefore)item.host.moveBefore(image,null)
    else item.host.append(image)
    item.images.push({slot,image,placeholder,originalSlot})
  }
  function sync(enabled) {
    if(!enabled){if(entries.size)reset();return}
    const next=new Map()
    for(const row of document.querySelectorAll(CARDS)) {
      const old=entries.get(row)
      const plan=read(row,old)
      if(!plan || !row.getClientRects().length)continue
      if(old?.host.isConnected && ['article','publisher','heading','publisherText','time','summary'].every(key=>old[key]===plan[key]) &&
          plan.nodes.every(([slot,img])=>img===old.images.find(mark=>mark.slot===slot)?.image)) {
        next.set(row,old);continue
      }
      if(old){detach(old);entries.delete(row)}
      const scope=makeScope('div')
      scope.host.setAttribute(HOST,'card')
      const item={...scope,...plan,images:[],old:[plan.article,...(plan.publisher?[plan.publisher]:[])]}
      row.insertBefore(scope.host,plan.article)
      plan.nodes.forEach(([slot,image])=>imageSlot(item,slot,image))
      item.old.forEach(node=>node.setAttribute(OLD,''))
      next.set(row,item)
    }
    const source=document.querySelector(HEAD)
    if(next.size && http(source)) {
      const old=entries.get(source)
      if(old?.host.isConnected)next.set(source,old)
      else {
        const scope=makeScope('div')
        scope.host.setAttribute(HOST,'heading')
        source.after(scope.host)
        source.setAttribute(OLD,'')
        next.set(source,{...scope,header:source,images:[],old:[source]})
      }
    }
    entries.forEach((value,key)=>{if(next.get(key)!==value)detach(value)})
    const list=[...next.values()]
    if(list.length!==current.value.length || list.some((e,i)=>e!==current.value[i]))current.value=list
    entries=next
  }
  function render(Teleport) {
    return current.value.map(item=>{
      const story=()=>link(item.article,textBlock(item.heading,{Style:'BodyStrongTextBlockStyle',FontSize:16,FontWeight:'SemiBold',TextAlignment:'Left',HorizontalAlignment:'Left'}),{class:'wow-inline-news-story',HorizontalAlignment:'Stretch'})
      const title=item.header && link(item.header,h('span',{class:'wow-inline-news-heading-content'},[
        textBlock(clean(item.header.textContent),{Style:'SubtitleTextBlockStyle',FontSize:20,FontWeight:'SemiBold'}),
        h(FontIcon,{Glyph:'\uE76C',FontSize:16,'aria-hidden':'true'}),
      ]),{class:'wow-inline-news-heading'})
      const block=()=>h(Border,{class:'wow-inline-news-shell',Padding:16,Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}',
        BorderBrush:'{ThemeResource CardStrokeColorDefaultBrush}',BorderThickness:1,CornerRadius:8},
      {default:()=>h('div',{class:'wow-inline-news-card'},[
        h('div',{class:'wow-inline-news-copy'},[
          h('div',{class:'wow-inline-byline'},[
            item.images.some(i=>i.slot==='brand')?h('slot',{name:'brand'}):null,
            item.publisher&&item.publisherText?link(item.publisher,textBlock(item.publisherText,{Style:'CaptionTextBlockStyle',FontSize:12})):
              textBlock(item.publisherText,{FontSize:12,Foreground:'{ThemeResource TextFillColorSecondaryBrush}'}),
            textBlock(item.time,{Style:'CaptionTextBlockStyle',FontSize:12,Foreground:'{ThemeResource TextFillColorSecondaryBrush}'}),
          ]),
          story(),
          item.summary?textBlock(item.summary,{class:'wow-inline-news-summary',Style:'BodyTextBlockStyle',FontSize:14,Foreground:'{ThemeResource TextFillColorSecondaryBrush}'}):null,
        ]),
        item.images.some(i=>i.slot==='cover')?link(item.article,h('slot',{name:'cover'}),{class:'wow-inline-cover',
          IsTabStop:false,VerticalAlignment:'Top',HorizontalAlignment:'Right','aria-hidden':'true','aria-label':item.heading}):null,
      ])})
      return h(Teleport,{key:item.host,to:item.mount},[title||block()])
    })
  }
  return {current,sync,reset,render}
}
