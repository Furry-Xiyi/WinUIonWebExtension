import {bindWinUITextHistory} from './text-context-menu.js'

import { h, ref, shallowRef } from 'vue'
import { Border, Button, FontIcon, HyperlinkButton, Image, InfoBar, ScrollViewer, StackPanel, TextBlock, TextBox } from 'winuionweb'

const TABS = [
  ['网页','Web','/search'], ['图片','Images','/images/search'], ['视频','Videos','/videos/search'], ['资讯','News','/news/search'],
]
const clean = (value, limit = 520) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, limit)
const uniqueLinks = (items, limit) => [...new Map(items.filter(Boolean).map(item => [item.url,item])).values()].slice(0,limit)
const safeUrl = (value, base = location.href) => {
  if (!value || value[0] === '#') return ''
  try {
    const url = new URL(value,base)
    return ['https:','http:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''
  } catch { return '' }
}
const label = el => clean(el?.getAttribute('aria-label') || el?.textContent || el?.getAttribute('title'),155)
const getLink = a => {
  const url = safeUrl(a?.getAttribute('href')), title = label(a)
  return url && title ? {url,title} : null
}
const linksIn = (root, selector, limit) => uniqueLinks([...root.querySelectorAll(selector)].map(getLink),limit)
const heading = node => node.querySelector('h2,h3,[role="heading"],.news-title,.title')
const publicMedia = el => {
  let data = {}
  try { data = JSON.parse(el.getAttribute('m') || '{}') } catch {}
  const img = el.querySelector('img')
  const title = clean(data.t || el.getAttribute('aria-label') || el.querySelector('.mc_vtvc_title,.title,.caption')?.textContent || img?.alt || el.title,155)
  const thumb = safeUrl(data.turl || img?.getAttribute('data-src') || img?.getAttribute('src'))
  const url = safeUrl(data.purl || el.getAttribute('href') || el.querySelector('a[href]')?.getAttribute('href') || data.murl)
  return url && (title || thumb) ? {url,title,thumb} : null
}

function card(node) {
  const head = heading(node)
  const main = getLink(head?.querySelector('a[href]')) || getLink(head?.closest('a[href]')) ||
    getLink(node.querySelector('a.title[href],a.tilk[href],a[data-testid="result-title"][href]'))
  const related = linksIn(node,'a[href]',12).filter(link => link.url !== main?.url)
  const copy = clean(node.querySelector('.b_caption p,.b_paractl,.b_snippet,.snippet,.b_caption,p')?.textContent)
  const source = clean(node.querySelector('cite,.b_attribution')?.textContent,115)
  const title = main?.title || clean(head?.textContent,155)
  const fallback = !title && !copy && !related.length && node.matches('.b_ans, #b_context > li')
    ? clean(node.textContent,420) : ''
  if (!title && !copy && !related.length && !fallback) return null
  return {title,url:main?.url || '',copy:copy || fallback,source,related:related.slice(0,8),
    sponsored:!!(node.matches('.b_ad,[data-tag="ad"]') || node.closest('.b_ad') || node.querySelector('.b_adlabel,.b_adLabel'))}
}
function capture(kind) {
  if (document.querySelector('iframe[src*="captcha" i],#b_captcha,form[action*="/challenge" i]')) return null
  const form = document.querySelector('form#sb_form')
  if (!form?.querySelector('#sb_form_q')) return null
  const footer = linksIn(document,'#b_footer a[href],#b_footerItems a[href],.b_footer a[href],.hpf a[href],#hpf a[href],footer a[href]',22)
  const primary = [...document.querySelectorAll('#b_results>li:not(.b_pag),#b_results .b_ad>li')].map(card).filter(Boolean).slice(0,65)
  const secondary = [...document.querySelectorAll('#b_context>li,#b_pole>li')].map(card).filter(Boolean).slice(0,22)
  const media = uniqueLinks([...document.querySelectorAll('#b_content a.iusc[m],#b_content .mc_vtvc,#b_content .mc_vtvc_v2')].map(publicMedia),80)
  const news = [...document.querySelectorAll('#b_content .news-card,#b_content .newsitem,#b_content .b_newsItem')].map(card).filter(Boolean).slice(0,50)
  const home = kind === 'home' || !new URLSearchParams(location.search).get('q')
  const validEmpty = document.querySelector('.b_no,.b_noResults,.noResults,#no_results')
  if (!home && !primary.length && !media.length && !news.length && !validEmpty) return null
  const pages = linksIn(document,'#b_results .b_pag a[href],.dg_next a[href],.b_page a[href]',24)
  const trending = home ? linksIn(document,'#vs_cont a[href],.musCard a[href],#scroll_cont a[href]',24).filter(a=>!footer.some(f=>f.url===a.url)) : []
  const filters = home ? [] : linksIn(document,'#b_tween a[href],.b_filter a[href],.b_scopebar .b_scopebar a[href]',20)
  const account = getLink(document.querySelector('#id_l[href^="https:"],#id_l[href^="/"]'))
  return { home, primary:[...primary,...news],secondary,media,footer,trending,pages,filters,account,
    count:clean(document.querySelector('.sb_count,#b_tween_searchResults')?.textContent,90) }
}

export function createBingView({ zh, theme }) {
  const data = shallowRef(null)
  const query = ref('')
  let fingerprint = ''
  let activePath = ''
  const t = (cn,en) => zh ? cn : en
  const stack = (klass, content, props={}) => h(StackPanel,{class:klass,Spacing:8,...props},{default:()=>content})
  const text = (value, klass='', props={}) => h(TextBlock,{class:klass,Text:value,TextWrapping:'Wrap',...props})
  const box = (klass, content) => h(Border,{class:klass,CornerRadius:8,BorderThickness:1,
    BorderBrush:'{ThemeResource CardStrokeColorDefaultBrush}',Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}'},{default:()=>content})
  const hrefFor = (path, q) => {
    const url = new URL(path,location.origin)
    if (q.trim()) url.searchParams.set('q',q.trim())
    return url.href
  }
  const link = (entry, klass='') => h(HyperlinkButton,{key:entry.url, class:klass, Content:entry.title,
    NavigateUri:entry.url, ToolTip:entry.title})
  function sync(kind) {
    if (!kind) { reset(); return false }
    const model = capture(kind)
    if (!model) return !!data.value && activePath === location.href
    if (activePath !== location.href) {
      activePath = location.href
      query.value = new URLSearchParams(location.search).get('q') || ''
    }
    const next = JSON.stringify(model)
    if (fingerprint !== next) { fingerprint = next; data.value = model }
    return true
  }
  function reset() { data.value = null; fingerprint = ''; activePath = '' }
  function submit(path = location.pathname) {
    if (!query.value.trim()) return
    location.assign(hrefFor(TABS.some(([, , target]) => target === path) ? path : '/search',query.value))
  }
  function result(entry,index) {
    const details = []
    if (entry.sponsored) details.push(text(t('广告','Sponsored'),'wow-bing-tag'))
    if (entry.source) details.push(text(entry.source,'wow-bing-muted'))
    if (entry.title) details.push(entry.url ? link(entry,'wow-bing-result-heading') : text(entry.title,'wow-bing-section-title'))
    if (entry.copy) details.push(text(entry.copy,'wow-bing-snippet'))
    if (entry.related.length) details.push(stack('wow-bing-links',entry.related.map(a=>link(a))))
    return h(Border,{key:index,class:'wow-bing-card',CornerRadius:8,BorderThickness:1,
      BorderBrush:'{ThemeResource CardStrokeColorDefaultBrush}',Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}'},
      {default:()=>stack('wow-bing-card-content',details)})
  }
  function render() {
    const model = data.value
    if (!model) return null
    const path = location.pathname
    const selectedQ = new URLSearchParams(location.search).get('q') || ''
    const tabbar = stack('wow-bing-tabs',TABS.map(([cn,en,route])=>h(HyperlinkButton,{
      key:route, Content:t(cn,en), NavigateUri:hrefFor(route,selectedQ || query.value), class:{
        'wow-bing-tab':true,'wow-bing-tab-active':(path==='/' && route==='/search') || path===route
      }, 'aria-current':path===route?'page':undefined,
    })))
    const controls = stack('wow-bing-search-controls',[
      h(TextBox,{ref:bindWinUITextHistory,class:'wow-bing-query',Text:query.value,'onUpdate:Text':v=>{query.value=v},
        PlaceholderText:t('搜索网页','Search the web'),InputScope:'Search',AutomationProperties:{Name:t('搜索','Search')},
        'aria-label':t('搜索','Search'),onKeydown:e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit()}}}),
      h(Button,{Style:'AccentButtonStyle', ToolTip:t('搜索','Search'), 'aria-label':t('搜索','Search'),onClick:()=>submit()},
        {default:()=>h(FontIcon,{Glyph:'\uE721',FontSize:16})}),
    ])
    const header = box('wow-bing-header',stack('wow-bing-header-inner',[
      stack('wow-bing-brand-line',[h(FontIcon,{Glyph:'\uE721',FontSize:model.home?24:18}),text('Microsoft Bing','wow-bing-brand'),
        model.account ? link(model.account) : null]),
      controls,tabbar
    ]))
    const left = []
    if (model.count) left.push(text(model.count,'wow-bing-muted'))
    if (model.filters.length) left.push(stack('wow-bing-links',model.filters.map(a=>link(a))))
    if (model.primary.length) left.push(...model.primary.map(result))
    if (model.media.length) left.push(stack('wow-bing-media',model.media.map((item,i)=>
      box('wow-bing-media-card',stack('wow-bing-card-content',[
        item.thumb ? h(Image,{Source:item.thumb,Stretch:'UniformToFill',Height:155,'aria-hidden':'true'}) : null,
        link({url:item.url,title:item.title||t('打开结果','Open result')})
      ])))))
    if (model.pages.length) left.push(stack('wow-bing-links wow-bing-pages',model.pages.map(a=>link(a))))
    const aside = model.secondary.length
      ? stack('wow-bing-aside',model.secondary.map(result),{role:'complementary','aria-label':t('相关内容','Related content')})
      : null
    const homeContent = model.trending.length ? box('wow-bing-trending',stack('wow-bing-card-content',[
      text(t('发现更多','Discover more'),'wow-bing-section-title'), stack('wow-bing-links',model.trending.map(a=>link(a)))
    ])) : null
    const empty = !left.length ? h(InfoBar,{IsOpen:true,IsClosable:false,Title:t('没有可显示的结果','No results to display')}) : null
    const view = stack('wow-bing-rebuilt '+(model.home?'wow-bing-home':'wow-bing-results'),[
      header,
      model.home ? homeContent : stack('wow-bing-columns'+(aside?' has-aside':''),[
        stack('wow-bing-primary',left.length ? left : [empty],{role:'region','aria-label':t('搜索结果','Search results')}),aside
      ]),
      model.footer.length ? box('wow-bing-footer',stack('wow-bing-links',model.footer.map(a=>link(a)))) : null,
    ],{role:'main','aria-label':'Microsoft Bing','data-wow-bing-ui':theme.value})
    return h(ScrollViewer,{class:'wow-bing-scroller', Height:'100dvh', HorizontalScrollMode:'Disabled', HorizontalScrollBarVisibility:'Disabled', VerticalScrollBarVisibility:'Auto'},{default:()=>view})
  }
  return {sync,reset,render}
}
