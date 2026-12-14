import { h } from 'vue'
import { Button, FontIcon, TextBlock } from 'winuionweb'
import { bingFeedbackVote, bingFeedbackLabel, bingFeedbackSelector, bingFeedbackGlyphStyle } from './bing-feedback.js'
import { bingButtonStyle } from './bing-button-style.js'

export const bingMediaFilter = '#fltIdt #fltIdtLnk[role=button]'
const FILTER = bingMediaFilter
const VIDEO_MORE = '.mm_seemore > .btn_seemore[role=button]'
const RELATED_CLOSE = '#inline_rs .b_clickback_close[role=button]'
const WEATHER_ARROW = '#b_results .wzc-day > button.wzc-switch:not(.wzc_hide)'
const DICT_SOUND = '.lf_area a.bigaud[data-mp3link]:is(#bigaud_us,#bigaud_uk)'
const DICT_TOGGLE = '.lf_area a[aria-label]:is(#tgdef,#tgdef_sen,[id^=posbtn_][data-posid])'
export const bingSearchActionSelector = [FILTER, VIDEO_MORE, RELATED_CLOSE, WEATHER_ARROW, bingFeedbackSelector, DICT_SOUND, DICT_TOGGLE].join(',')

export function bingSearchAction(el, page) {
  if (page === 'media') return el.matches(FILTER) || el.matches(VIDEO_MORE)
  if (page === 'results') return el.matches(WEATHER_ARROW) || el.matches(RELATED_CLOSE) || !!bingFeedbackVote(el)
  if(page === 'dictionary') return el.matches(DICT_SOUND) || el.matches(DICT_TOGGLE)
  return false
}

export const bingSearchActionShadowCss = [
  ':host([data-wow-bing-control=search-action]) .win-button-content-presenter{padding:0!important;min-height:0!important;height:100%;width:100%;align-self:stretch}',
  ':host([data-wow-bing-control=search-action]) .wow-search-action-caption{display:flex;gap:5px;align-items:center;justify-content:center;white-space:nowrap}',
].join('\n')

export function renderBingSearchAction({ el, mount, height }, common) {
  const vote = bingFeedbackVote(el)
  const filter = el.matches(FILTER)
  const hasCaption = filter || el.matches(VIDEO_MORE)
  const text = (filter ? el.querySelector('.fltIdtTit')?.textContent ?? el.textContent : el.textContent).trim()
  const pron = el.matches(DICT_SOUND)
  const disclosure = el.matches(DICT_TOGGLE)
  const expanded = disclosure ? el.matches('.tg_open,.pos_open') : undefined
  const english = /^en\b/i.test(document.documentElement.lang || navigator.language)
  const pronLabel = el.id==='bigaud_us' ? (english?'American pronunciation':'美式发音') : (english?'British pronunciation':'英式发音')
  const label = vote ? bingFeedbackLabel(el,vote) : el.getAttribute('aria-label') || text || el.title || (pron ? pronLabel : '')
  let glyph
  if (filter) glyph = '\uE71C'
  else if (el.matches(RELATED_CLOSE)) glyph = '\uE711'
  else if (el.matches(WEATHER_ARROW)) glyph = el.classList.contains('left') ? '\uE76B' : '\uE76C'
  else if (pron) glyph = '\uE767'
  else if (disclosure) glyph = expanded ? '\uE70E' : '\uE70D'
  else if (vote) glyph = vote==='down' ? '\uE8E0' : '\uE8E1'
  const glyphSize = filter ? 16 : Math.max(6,Math.min(20,height-2))
  const caption = hasCaption && h(TextBlock,{Text:text,FontSize:parseFloat(mount.style.getPropertyValue('--wow-native-font-size'))||14})
  return h(Button,{
    ...common,
    Style:el.matches(VIDEO_MORE) ? bingButtonStyle(el) : 'SubtleButtonStyle',
    Padding:0, HorizontalContentAlignment:'Center', VerticalContentAlignment:'Center',
    'aria-label':label || undefined,
    'aria-expanded':el.getAttribute('aria-expanded') ?? expanded,
    'aria-pressed':el.getAttribute('aria-pressed') ?? undefined,
    IsEnabled:common.IsEnabled && el.getAttribute('aria-disabled')!=='true',
    onClick:()=>el.click(),
  },{default:()=>h('span',{class:'wow-search-action-caption'},[
    caption, glyph && h(FontIcon,{Glyph:glyph,style:vote ? bingFeedbackGlyphStyle(el) : undefined,FontSize:glyphSize,'aria-hidden':'true'}),
  ])})
}
