import { defineComponent, h, onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { AnimatedIcon, Button, FontIcon, HyperlinkButton, TextBlock } from 'winuionweb'
import { AnimatedIcon as IconState } from 'winuionweb/runtime'
import { bingFeedbackVote, bingFeedbackLabel, bingFeedbackSelector, bingFeedbackGlyphStyle } from './bing-feedback.js'

const summaryRoot = ':is(.developer_answercard_wrapper,.dev_ac_wrapper_RichDevAnchor_AC)'
const snippet = ':is(.devmag_cntnt_snip,.rd_cntnt_snip)'
const expandedText = '#devmag_card_content_dynamic :is(h2,h3,h4,.rd_attr_lm),#devmag_card_content_dynamic '+snippet+' p'
const textSelector = '.rd_gencon_ttc h2.b_topTitle,.rd_gencon_ttat,.rd_sub_header,'+snippet+' > p,'+expandedText
const listLink = '#devmag_card_content_dynamic '+snippet+' li > p > a[href]'
const citationLink = '#devmag_card_content_dynamic .rd_attr_items > a[href]'
const linkSelector = '.rd_gencon_ttc h2.b_topTitle > a[href],'+listLink+','+citationLink
const tellMore = 'a[id^=thumb_tum].feedback-binded[role=button]'
const feedbackSelector = '.b_wpt_container:has(.developer_answercard_wrapper) '+tellMore
const icons = [
  ['button[id^=devmag_cpy_]', 'E8C8'],
  ['button.rd_nv_btns.rd_prv_btn', 'E76B'],
  ['button.rd_nv_btns.rd_nxt_btn', 'E76C'],
  [tellMore, 'E8E0'],
]
const copySelector = 'button[id^=devmag_cpy_]'
export const CopyIndicator=defineComponent({
  props:{size:Number,native:HTMLElement},
  setup(props){
    const icon=shallowRef(null)
    let frame=0
    function replay(){
      const element=icon.value?.Element
      if(!element?.isConnected)return
      if(frame)cancelAnimationFrame(frame)
      IconState.SetState(element,'Normal')
      frame=requestAnimationFrame(()=>{
        frame=0
        if(element.isConnected)IconState.SetState(element,'Copied')
      })
    }
    onMounted(()=>props.native?.addEventListener('click',replay,true))
    onBeforeUnmount(()=>{
      if(frame)cancelAnimationFrame(frame)
      props.native?.removeEventListener('click',replay,true)
    })
    return ()=>h(AnimatedIcon,{
      ref:icon,Source:'AnimatedCopyVisualSource',Width:props.size,Height:props.size,
      FallbackIconSource:{kind:'FontIcon',Glyph:'\uE8C8',FontSize:props.size},
      'AnimatedIcon.State':'Normal',IsHitTestVisible:false,
    })
  },
})
const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim()
const scoped = selector => summaryRoot + ' :is(' + selector + ')'

export const summaryControlSelector = [scoped(icons.map(([selector])=>selector).join(',')),
  scoped(textSelector), scoped(linkSelector), feedbackSelector,bingFeedbackSelector].join(',')

function iconFor(el) {
  const vote=bingFeedbackVote(el)
  return vote ? (vote==='down'?'E8E0':'E8E1') : icons.find(([selector])=>el.matches(selector))?.[1]
}
export function bingSummaryKind(el,page) {
  if (page!=='results' || !el.matches(summaryControlSelector) ||
      el.closest('[role=dialog],pre,code,[contenteditable],.rd_gencon_attr')) return ''
  if (iconFor(el)) return bingFeedbackVote(el) || clean(el.getAttribute('aria-label')) ? 'summary-icon' : ''
  if (el.matches(bingFeedbackSelector)) return ''
  const caption=clean(el.textContent)
  if (!caption || caption.length>700) return ''
  if (el.matches(linkSelector)) {
    if (!/^https?:$/.test(el.protocol) || el.hasAttribute('download') || el.hasAttribute('role') ||
        el.hasAttribute('aria-haspopup')) return ''
    if (el.matches(citationLink)) {
      if (!el.querySelector(':scope > .rd_attr_items_src') || el.children.length!==3 ||
          ![...el.children].every(child=>child.matches('span:is(.rd_attr_items_icon,.rd_attr_items_idx,.rd_attr_items_src)') && !child.children.length)) return ''
    } else if (el.children.length || (el.matches(listLink) && clean(el.parentElement.textContent)!==caption)) return ''
    return 'summary-link'
  }
  if (el.children.length) return ''
  return 'summary-text'
}

export const bingSummaryShadowCss = `
:host([data-wow-bing-control=summary-icon]) .win-btn {padding:0!important;min-width:0!important;min-height:0!important}
:host([data-wow-bing-control=summary-icon]) .win-button-content-presenter {align-items:center!important;justify-items:center!important}
:host([data-wow-bing-control=summary-text]) .win-text-block {margin:0;white-space:normal}
:host([data-wow-bing-control=summary-link]) {
  width:fit-content!important;height:auto!important;max-width:100%!important;
  min-width:0!important;vertical-align:baseline!important;overflow:visible!important
}
:host([data-wow-bing-control=summary-link][data-wow-bridge-sized]) .wow-bridge-scope {
  width:auto;height:auto;max-width:100%;overflow:visible
}
:host([data-wow-bing-control=summary-link][data-wow-bridge-sized]) .wow-bridge-scope > .win-hyperlink-button.system-focus {
  display:inline-flex;width:auto!important;height:auto!important;max-width:100%;
  padding:0!important;min-width:0!important;min-height:0!important;overflow:visible
}
:host([data-wow-bing-control=summary-link]) .win-hyperlink-button .win-hyperlink-content-presenter {
  width:auto;height:auto;min-width:0;min-height:0;max-width:100%;
  box-sizing:border-box;padding:0!important;white-space:normal;overflow:visible
}
:host([data-wow-bing-control=summary-link]) .win-hyperlink-content-presenter .win-text-block {
  display:block;min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere;
  line-height:1.35!important;overflow:visible
}
`

export function renderBingSummary(record,common) {
  const { el } = record
  const controls=el.getAttribute('aria-controls') || undefined
  const vote=bingFeedbackVote(el)
  const label=vote ? bingFeedbackLabel(el,vote) : el.getAttribute('aria-label') || undefined
  if (record.kind==='summary-icon') {
    const code=iconFor(el)
    const buttonHeight=record.height || 24
    const copy=el.matches(copySelector)
    const iconSize=Math.max(6,Math.min(20,buttonHeight-2))
    return h(Button,{
      ...common, IsEnabled:common.IsEnabled && el.getAttribute('aria-disabled')!=='true',
      Style:'SubtleButtonStyle', Padding:0, Width:'100%', Height:'100%',
      HorizontalContentAlignment:'Center', VerticalContentAlignment:'Center',
      'aria-label':label, 'aria-controls':controls, 'aria-pressed':el.getAttribute('aria-pressed') ?? undefined,
      'aria-expanded':el.getAttribute('aria-expanded') ?? undefined, 'aria-haspopup':el.getAttribute('aria-haspopup') ?? undefined,
      onClick:()=>{
        if(!el.isConnected || el.getAttribute('aria-disabled')==='true' || el.matches(':disabled'))return
        el.click()
      },
    },{default:()=>copy ? h(CopyIndicator,{size:iconSize,native:el}) : h(FontIcon,{Glyph:String.fromCharCode(parseInt(code,16)),style:vote ? bingFeedbackGlyphStyle(el) : undefined,FontSize:iconSize,'aria-hidden':'true'})})
  }
  const fontSize=parseFloat(record.mount.style.getPropertyValue('--wow-native-font-size')) || 14
  const lineHeight=parseFloat(record.mount.style.getPropertyValue('--wow-native-line-height')) || undefined
  if (record.kind==='summary-link') {
    const citation=el.matches(citationLink)
    const caption=citation
      ? [el.querySelector('.rd_attr_items_idx'),el.querySelector('.rd_attr_items_src')].map(part=>clean(part?.textContent)).filter(Boolean).join(' ')
      : clean(el.textContent)
    return h(HyperlinkButton,{
    ...common, 'aria-label':label, NavigateUri:el.href, TargetName:el.target || '_self', Padding:0,
    onClick:(_sender,args)=>{
      const event=args?.OriginalEvent
      if(!event || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)return
      args.Handled=true
      if(el.isConnected)el.click()
    }
    },{default:()=>h(TextBlock,{Text:caption,FontSize:fontSize,FontWeight:citation || el.matches(listLink) ? 'Normal' : 'SemiBold',TextWrapping:'Wrap'})})
  }
  const level=/^H[1-6]$/.test(el.tagName) ? Number(el.tagName[1]) : undefined
  return h(TextBlock,{
    Text:clean(el.textContent), FontSize:fontSize, LineHeight:lineHeight, TextWrapping:'Wrap', IsTextSelectionEnabled:true,
    FontWeight:level || el.matches('.rd_sub_header') ? 'SemiBold' : 'Normal',
    role:level ? 'heading' : undefined, 'aria-level':level,
  })
}
