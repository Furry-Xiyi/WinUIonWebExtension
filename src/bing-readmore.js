import { h } from 'vue'
import { Button } from 'winuionweb'
import { bingButtonStyle } from './bing-button-style.js'

const control = 'a,button,[role=button],input[type=button]'
const named = [
  '.b_algoReadMore','.b_readmore','.b_readMore','.readmore','.read-more','.readMore','.see-more',
  '.show-more','.more-link','.news-read-more','.continue-reading','.full-article','.expand-content',
  '.news-more','.acf-button-standard__link','.b_moreLink',
].join(',')
const articleRegions='#b_results,#b_topw,#b_context,#ans_nws,#news,#news_list,#news_results,.news-card,.newsitem,.newsresults,.news-headlines,.na_card_wrp'
const newsRegions='#ans_nws,#news,#news_list,#news_results,.news-card,.newsitem,.newsresults,.news-headlines,.na_card_wrp,acf-section-footer'
export const readMoreSelector = [
  ':is('+control+'):is('+named+')',
  '.acf-button-standard__link[aria-label*="MSN" i]',
  ':is('+articleRegions+') :is('+control+')',
].join(',')
const reading = /^(?:read (?:more|(?:the )?full (?:article|story|report)|on|less|the rest|original article)|continue reading|(?:see|view|show|load) (?:more(?: (?:articles|stories|news|results|details|coverage))?|(?:all|full) details|(?:the )?full (?:article|story|report))|(?:expand|collapse)(?: (?:details|article|summary|text))?|show less|阅读更多(?:文章)?|閱讀更多(?:文章)?|继续阅读|繼續閱讀|(?:阅读|閱讀|查看|瀏覽)(?:全文|全篇|原文|原始文章)|(?:前往|前往网页|前往網頁)(?:阅读|閱讀)|阅读完整(?:文章|报道)|閱讀完整(?:文章|報導)|更多(?:资讯|資訊|新闻|新聞|报道|報導|文章)|(?:查看|显示|顯示|载入|載入|加载|瀏覽|了解)更多(?:资讯|資訊|新闻|新聞|报道|報導|文章|结果|結果|内容|內容|详情|詳情)?|(?:查看|了解)(?:详细信息|詳細資訊|详细内容|詳細內容|详情|詳情|完整(?:文章|报道|報導))|(?:展开|展開|收起|折叠|摺疊)(?:全部|全文|详情|詳情|更多|内容|內容)?|顯示較少|显示较少|查看更多相关(?:报道|報導|资讯|資訊))$/iu
const ancillary = /^(?:learn more(?: about this (?:story|article))?|more details|more news|read the original|详见原文|詳見原文)$/iu
const msn = /^(?:(?:查看|瀏覽|浏览|閱讀|阅读)\s*MSN\s*上(?:的)?\s*更多文章|(?:view|see|read|find)\s+more\s+(?:articles|stories)\s+on\s+MSN)$/iu
const clean = value => String(value??'').replace(/\s+/g,' ').trim()
const normal = value => clean(value).replace(/[\s\u2026\u2022.!。:：>›»→]+$/u,'')
const captionOf = el => clean(el instanceof HTMLInputElement ? el.value : el.querySelector('.acf-button-standard__label')?.textContent ?? el.textContent)
function safeAnchor(el) {
  if (!(el instanceof HTMLAnchorElement)) return true
  const href=(el.getAttribute('href')||'').trim()
  return !el.hasAttribute('download') && (!href || /^javascript\s*:\s*void\s*\(\s*0\s*\)\s*;?$/iu.test(href) || /^https?:$/iu.test(el.protocol))
}
export function isBingReadMore(el, kind) {
  if (!kind || !(el instanceof HTMLElement) || !el.matches(readMoreSelector) || el.matches('.rd_card_sm_exp') || !safeAnchor(el) ||
      el.closest('h1,h2,h3,h4,nav,[role=menu],[role=dialog],dialog,form') || el.matches('[aria-haspopup=menu],[aria-haspopup=dialog]') ||
      el.querySelector('button,input,select,textarea,form,iframe,video,canvas,picture,img')) return false
  const label=normal(el.getAttribute('aria-label'))
  const caption=captionOf(el)
  const exact=normal(caption)
  return msn.test(label) || msn.test(exact) || reading.test(label) || reading.test(exact) ||
    ((el.matches(named) || el.matches('button,[role=button]')) && (ancillary.test(label)||ancillary.test(exact))) ||
    (el.matches('.b_algoReadMore,.b_readmore,.b_readMore,.news-read-more,.continue-reading,.full-article') && !!(caption||label))
}

export function placeBingReadMore(source,host) {
  const clamp=source.closest('.b_lineclamp2,.b_lineclamp3,.b_lineclamp4,.b_lineclamp5,.nscjk_card_snippet,.news-snippet,.news-card-description')
  // An intrinsic WinUI button is taller than the site’s original inline link.
  // Leave Bing’s original in its clipped paragraph, but put its proxy outside the clip.
  if(clamp && clamp!==source && !clamp.closest('a,button,[role=button]') && clamp.textContent.trim()) {
    clamp.after(host)
    host.setAttribute('data-wow-read-more-standalone','')
  } else source.after(host)
  if (source.closest(newsRegions)) host.setAttribute('data-wow-news-read-more','')
  if (source.closest('acf-section-footer') && (msn.test(normal(source.getAttribute('aria-label'))) || msn.test(normal(captionOf(source))))) {
    host.setAttribute('data-wow-msn-cta','')
  }
}

function relay(el,event) {
  if (!el.isConnected || el.matches(':disabled,[aria-disabled=true]') || !safeAnchor(el)) return
  if (el instanceof HTMLAnchorElement && (event?.type === 'auxclick' || event?.ctrlKey || event?.metaKey || event?.shiftKey || event?.altKey)) {
    // Keep the original link, target, and Bing analytics/redirect listener.
    el.dispatchEvent(new MouseEvent(event.type==='auxclick'?'auxclick':'click',{
      bubbles:true,cancelable:true,composed:true,view:window,button:event.button,buttons:event.buttons,
      ctrlKey:event.ctrlKey,metaKey:event.metaKey,shiftKey:event.shiftKey,altKey:event.altKey,
    }))
  } else el.click()
}
export function renderBingReadMore(record, common) {
  const el=record.el
  const label=clean(el.getAttribute('aria-label'))||captionOf(el)
  return h(Button,{
    ...common, Style:msn.test(normal(label))||msn.test(normal(captionOf(el)))?'AccentButtonStyle':bingButtonStyle(el),
    class:'wow-read-more-btn', Padding:'10,5', MinWidth:0,MinHeight:32,HorizontalContentAlignment:'Center',VerticalContentAlignment:'Center',
    Content:captionOf(el)||label, 'aria-label':label,
    'aria-expanded':el.getAttribute('aria-expanded')??undefined,
    'aria-controls':el.getAttribute('aria-controls')??undefined,
    IsEnabled:common.IsEnabled && el.getAttribute('aria-disabled')!=='true',
    onClick:(_sender,args)=>relay(el,args?.OriginalEvent),
    onAuxclick:event=>{if(event.button===1 && el instanceof HTMLAnchorElement){event.preventDefault();event.stopPropagation();relay(el,event)}},
  })
}

export const readMoreCss = [
  '[data-wow-bing-page] [data-wow-bing-control=read-more]{display:inline-block!important;width:fit-content!important;height:auto!important;min-width:0!important;max-width:100%!important;vertical-align:middle!important;box-sizing:border-box}',
  '[data-wow-bing-page] [data-wow-read-more-standalone]{display:block!important;margin:6px 0 0!important}',
  '[data-wow-bing-page] [data-wow-news-read-more]{margin-inline:0!important;align-self:flex-start!important;justify-self:start!important;vertical-align:middle!important}',
  '[data-wow-bing-page] :is(.news-card,.newsitem,acf-section-footer) > [data-wow-news-read-more]:first-child{margin-inline-start:var(--wow-news-action-inset,0px)!important}',
  // The stock footer uses the original CTA width to size its middle grid track.
  // Re-center the replaced, intrinsically sized Button across the full footer.
  'acf-section-footer:has(>[data-wow-msn-cta],>acf-button-standard>[data-wow-msn-cta]){display:grid!important;grid-template-columns:minmax(0,1fr)!important;justify-items:center!important;align-items:center!important;width:100%!important;min-width:0!important;box-sizing:border-box}',
  'acf-section-footer:has(>[data-wow-msn-cta],>acf-button-standard>[data-wow-msn-cta])>.acf-sfr__divider{display:none!important}',
  'acf-section-footer>acf-button-standard:has(>[data-wow-msn-cta]){display:flex!important;justify-content:center!important;align-items:center!important;justify-self:center!important;margin-inline:auto!important;width:fit-content!important;min-width:0!important;max-width:100%!important}',
  '[data-wow-bing-page] acf-section-footer [data-wow-news-read-more][data-wow-msn-cta]{justify-self:center!important;align-self:center!important;margin-inline:auto!important}',
].join('\n')
export const readMoreShadowCss = [
  ':host([data-wow-bing-control=read-more][data-wow-bridge-sized]) .wow-bridge-scope{width:fit-content!important;height:auto!important;max-width:100%}',
  ':host([data-wow-bing-control=read-more][data-wow-bridge-sized]) .wow-bridge-scope>.win-btn.wow-read-more-btn{width:fit-content!important;height:auto!important;min-height:32px!important;min-width:0!important;max-width:100%!important;padding:0!important}',
  ':host([data-wow-bing-control=read-more][data-wow-bridge-sized]) .wow-read-more-btn.win-btn .win-button-content-presenter{display:flex;align-items:center!important;justify-content:center!important;width:fit-content!important;min-width:0;max-width:100%;height:auto!important;min-height:30px!important;padding:4px 10px!important;box-sizing:border-box}',
  ':host([data-wow-bing-control=read-more]) .win-button-default-text{font-size:var(--wow-native-font-size,14px)!important;line-height:1.3!important;white-space:normal!important;overflow-wrap:anywhere;text-align:center}',
].join('\n')
