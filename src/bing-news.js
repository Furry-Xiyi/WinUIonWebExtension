// Scope the news adapter to Bing's own article and filter markup. Site
// nodes, images and navigation remain in the document and keep their events.
export const newsCards = [
  '.news-card','.newsitem','.b_newsItem','.news-card-list > article',
  '#news_list article','#news_list .b_cards','.news-card-container > article',
  '.newscluster .newsitem','.b_topstory .b_algo','.b_newsitem',
].join(',')
export const newsRails = [
  '.newscluster','.b_news',' #news_list','#news',' .news-card-list',
  '.b_topstory','.newsresults','#news_results','.news-headlines',
].join(',')
export const newsFilters = [
  '#news_filters','#news_filterbar','.newsfilters','.news-filterbar',
  '.news-filters','.newsfilter','.ns_filter','.news-categories','.news-category-bar',
  'nav[aria-label="News categories"]','[aria-label="资讯类别"]',
].join(',')
const headlines = 'a.title,a.news-title,a.newstitle,a.titlelink,h1 a[href],h2 a[href],h3 a[href],.news-title a[href]'
const actions = 'button,[role=button][aria-label],a[href],select'
const meta = '.news-source,.news-snippet,.news-time,.source,.snippet,.time,.nsrc,.news-card-description,time'
export const newsMetaSelector = ':is('+newsCards+') :is('+meta+')'
export function isNewsMeta(node,kind) {
  return newsScope(node,kind) && node.matches(newsMetaSelector) && !node.closest('a,button,[role=button]') &&
    node.children.length===0 && !!node.textContent.trim() && node.textContent.trim().length<=450
}
const imageOrNestedControl = 'img,picture,video,canvas,input,select,textarea,button,iframe,svg'
const iconKinds = [
  [/share|分享/iu,'\uE72D'],[/save|bookmark|收藏|保存/iu,'\uE734'],
  [/more|更多/iu,'\uE712'],[/close|关闭|關閉/iu,'\uE711'],[/filter|筛选|篩選/iu,'\uE71C'],
  [/previous|上一/iu,'\uE76B'],[/next|下一/iu,'\uE76C'],
]
export const newsControlSelector = ':is('+newsCards+','+newsFilters+') :is('+actions+')'

export function newsScope(node,kind) {
  return !!(node.closest(newsCards) || (kind==='news' && node.closest(newsFilters+','+newsRails)))
}
export function isNewsHeadline(node,kind) {
  return newsScope(node,kind) && node.matches(headlines) && !node.querySelector(imageOrNestedControl) &&
    !!node.textContent.trim() && node.textContent.trim().length<=350 &&
    node instanceof HTMLAnchorElement && /^https?:$/.test(node.protocol)
}
export function newsIcon(node,kind) {
  if (!newsScope(node,kind) || !node.matches('button,[role=button]') || node instanceof HTMLAnchorElement ||
      node.querySelector('button,input,select,textarea,iframe')) return null
  const label=(node.getAttribute('aria-label')||node.title||'').trim()
  if (!label || node.textContent.trim()) return null
  const match=iconKinds.find(([p])=>p.test(label))
  return match ? {label,glyph:match[1]} : null
}
export function newsArticleCards(root=document) {
  const found=[...root.querySelectorAll(newsCards)].filter(node=>!!node.querySelector(headlines+',a[href]:has(img)'))
  const known=new Set(found)
  // If an A/B layout puts two known classes on nested wrappers, paint once.
  return found.filter(node=>{for(let p=node.parentElement;p;p=p.parentElement)if(known.has(p))return false;return true})
}
export const newsCss = [
  '[data-wow-bing-surface=news-card]{border-radius:8px!important;overflow-wrap:anywhere}',
  '[data-wow-bing-surface=news-card] :is(.news-title,.newstitle,.titlelink,h1,h2,h3){min-width:0}',
  '[data-wow-bing-link=news]{display:block!important;max-width:100%!important;min-width:0!important;min-height:0!important;height:auto!important;vertical-align:top}',
  '[data-wow-bing-page=news] :is('+newsFilters+') {min-width:0}',
  '[data-wow-bing-surface=news-filter]{border-radius:8px!important}',
  '[data-wow-news-text]{min-width:0;max-width:100%;vertical-align:baseline}',
].join('\n')
export const newsShadowCss = [
  ':host([data-wow-bing-link=news]) .wow-bridge-scope{height:auto;min-width:0;max-width:100%}',
  ':host([data-wow-bing-link=news]) .wow-bridge-scope>.win-hyperlink-button{width:100%!important;height:auto!important;min-width:0!important;max-width:100%;white-space:normal;vertical-align:top;padding:0!important}',
  ':host([data-wow-bing-link=news]) .win-hyperlink-content-presenter{padding:0!important;min-width:0!important;min-height:0;justify-items:start!important}',
  ':host([data-wow-bing-link=news]) .win-text-block{white-space:normal;overflow-wrap:anywhere;text-align:start;max-width:100%}',
].join('\n')
