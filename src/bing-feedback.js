const footer = ':is(.fdbk_thmb_root,[id^=fdbk_thmb],.b_wpt_footer,.b_gobig_feedback,.acf-feedback,.b_acf_feedback,.b_genserp_container .gs_acffb)'
const action = ':is(button,[role=button],a.thumb,a[id^=thumb_])'
const legacy = ':is(.thumb_y,.thumb_n,[id^=thumb_f],[id^=thumb_t]:not([id^=thumb_tum]),[id^=thumb_positive])'
const answer = ':is(#b_results,.developer_answercard_wrapper,.dev_ac_wrapper_RichDevAnchor_AC,.b_wpt_container)'
export const bingFeedbackSelector = footer+' '+action+','+answer+' '+action+legacy
const negative = /dislike|(?:thumbs?|thumb)[ _-]*down|not helpful|unhelpful|not useful|不喜欢|不喜歡|不赞|不讚|踩|没帮助|沒有幫助|无帮助|無幫助/i
const positive = /(?:thumbs?|thumb)[ _-]*up|(?:^|\b)(?:like|helpful|useful)(?:\b|$)|点赞|點讚|赞同|讚好|有帮助|有幫助|喜欢|喜歡/i

function feedbackSemantics(el) {
  const values=['aria-label','title','data-feedback','data-feedback-type','data-action','data-icon','data-testid','data-interaction-type']
    .map(key=>el.getAttribute(key))
  const icon=el.querySelector('svg use,svg[data-icon],svg[aria-label],svg title')
  if (icon) values.push(icon.getAttribute('href'),icon.getAttribute('xlink:href'),icon.getAttribute('data-icon'),icon.getAttribute('aria-label'),icon.textContent)
  return values.filter(Boolean).join(' ')
}

export function bingFeedbackVote(el) {
  if (!el.matches(bingFeedbackSelector) || el.matches('[id^=thumb_tum]')) return ''
  const semantics=feedbackSemantics(el)
  // Never infer a vote from .thumb alone: both legacy thumb buttons carry it.
  if (el.matches('.thumb_n,[id^=thumb_f]') || negative.test(semantics) || /(?:^|\s)negative(?:\s|$)/i.test(semantics))return 'down'
  if (el.matches('.thumb_y,[id^=thumb_t],[id^=thumb_positive]') || positive.test(semantics) || /(?:^|\s)positive(?:\s|$)/i.test(semantics))return 'up'
  return ''
}

export function bingFeedbackLabel(el,vote) {
  const label=el.getAttribute('aria-label') || el.title || el.textContent.trim()
  if (label) return label
  const language=document.documentElement.lang || navigator.language
  if (/^zh(?:-|$)/i.test(language))return vote==='down'?'不喜欢':'喜欢'
  return vote==='down'?'Dislike':'Like'
}


export function bingFeedbackGlyphStyle(el) {
  const transform=getComputedStyle(el).transform
  if (!transform || transform==='none') return undefined
  const matrix=new DOMMatrixReadOnly(transform)
  if (!matrix.is2D) return undefined
  const x=Math.hypot(matrix.a,matrix.b),y=Math.hypot(matrix.c,matrix.d)
  if (!x || !y) return undefined
  const a=matrix.a/x,b=matrix.b/x,c=matrix.c/y,d=matrix.d/y
  if (a===1 && b===0 && c===0 && d===1) return undefined
  // The bridge preserves Bing's source transform on the whole button. Bing's
  // legacy down vote flips an up sprite with scaleY(-1); guard the real glyph
  // from inheriting that sprite orientation without changing hit geometry.
  const upright=new DOMMatrixReadOnly([a,b,c,d,0,0]).inverse()
  return {transform:upright.toString()}
}
