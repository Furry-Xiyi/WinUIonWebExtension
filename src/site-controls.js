// Site-independent eligibility for the top-level web document. Keep a widget
// intact when replacing just one of its nodes would split its event or layout model.
const managed = [
  '[contenteditable]:not([contenteditable=false])', '[inert]', 'dialog', '[popover]',
  '[role=menu]', '[role=menubar]', '[role=tree]', '[role=toolbar]', '[role=listbox]',
  '[role=tablist]', '[role=combobox]', '[role=grid]', '[role=dialog]',
  '[data-xaml-root]', '.win-theme-scope', 'summary', '[slot]',
].join(',')
const compound = [
  'a[href]','input','select','button','textarea','[contenteditable]','[tabindex]',
  'svg','img','picture','video','audio','canvas','i','object','iframe','code','pre',
  'form','section','article','h1','h2','h3','h4','h5','h6','[role=img]','[role=button]',
].join(',')
const siteActions = 'button,a[href],[role=button]'
export const extraSiteControls = '[role=button],[role=switch],[role=progressbar]'

export function semanticControl(el) {
  if (el.localName !== 'div' && el.localName !== 'span') return null
  if (el.matches('[role=button]')) return 'button'
  if (el.matches('[role=switch][aria-checked]') && !el.textContent.trim()) return 'switch'
  if (el.matches('[role=progressbar]') && !el.textContent.trim()) return 'progress'
  return null
}

function githubSidebarHeading(el){
  if(location.hostname!=='github.com'||!(el instanceof HTMLAnchorElement)||el.origin!==location.origin)return false
  const section=el.closest('[class*="sidebarSection__"]')
  const repo=location.pathname.match(/^\/[^/]+\/[^/]+\/?$/)?.[0]?.replace(/\/$/,'')
  if(!section||!repo||!el.matches('h2[data-component="Heading"] a[data-component="Link"]'))return false
  return ['/releases','/packages','/graphs/contributors','/discussions','/wiki'].some(path=>el.pathname===repo+path)
}

export function keepSiteWidget(el, registered) {
  if (el.assignedSlot || el.closest(managed) || el.parentElement?.localName.includes('-') ||
      el.matches('[aria-haspopup]:not([aria-haspopup=false]),[aria-expanded],[aria-controls],[aria-owns],[popovertarget],[commandfor],[aria-current]:not([aria-current=false])')) return true
  if (!registered && (el.closest('[aria-hidden=true]') || el.matches('[tabindex="-1"]'))) return true
  if (el.matches('input,select,textarea,button') && el.getAttribute('role') &&
      !el.matches('[role=button],[role=switch],[role=checkbox],[role=radio],[role=textbox],[role=searchbox],[role=slider]')) return true
  if (el.matches('a[href]') && !githubSidebarHeading(el) && (el.closest('h1,h2,h3,h4,h5,h6,code,pre,figure,figcaption,th,summary,li[aria-current],label') ||
      el.matches('[download],[hreflang],[rel~=external]'))) return true
  if (el.matches(siteActions) && (el.querySelector(compound) ||
      el.parentElement?.closest('a[href],button,[role=button]'))) return true
  if (el.matches('div[role=button],span[role=button],div[role=switch],span[role=switch]') &&
      (!registered && el.tabIndex < 0 || el.querySelector(compound))) return true
  return false
}

function decoration(el) {
  return ['::before','::after'].some(pseudo=>{
    const style=getComputedStyle(el,pseudo)
    return !['none','normal'].includes(style.content) && style.display!=='none' &&
      (style.content!=='""' || style.backgroundImage!=='none' || style.maskImage!=='none' ||
        parseFloat(style.width)>0 || parseFloat(style.height)>0)
  })
}

export function siteFits(el, kind, css, measuring) {
  const r=el.getBoundingClientRect()
  if (r.width<8 || r.height<8 || css.visibility!=='visible' || css.clipPath!=='none' || css.clip!=='auto' ||
      (!measuring && (!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) || css.pointerEvents==='none' && !el.matches(':disabled,[aria-disabled=true]')))) return false
  if (kind!=='button' && kind!=='link') return true
  if (r.height<parseFloat(css.fontSize) || css.backgroundImage.includes('url(') || css.maskImage!=='none' || decoration(el)) return false
  if (el instanceof HTMLInputElement) return true
  if (el.getClientRects().length>1) return false
  const range=document.createRange()
  range.selectNodeContents(el)
  const lines=Array.from(range.getClientRects()).filter(b=>b.height>0 && b.width>0)
  const line=lines[0]
  // Preserve wrapped or structured captions, including responsive cards.
  return !!line && lines.every(b=>Math.abs((b.top+b.bottom-line.top-line.bottom)/2)<3) &&
    !!measureSiteCaption(el,css)
}

// Measure ink, not the outer button. Sites often style an inner text span or
// deliberately reserve space on only one side of an action.
const captionProperties = [
  'fontFamily', 'fontSize', 'fontStyle', 'fontWeight', 'fontStretch',
  'fontVariant', 'fontFeatureSettings', 'fontVariationSettings', 'fontKerning', 'fontOpticalSizing',
  'letterSpacing', 'wordSpacing', 'textTransform', 'direction',
]

function captionBounds(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  let bounds, source
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (!node.data.trim() || getComputedStyle(node.parentElement).visibility !== 'visible') continue
    range.selectNodeContents(node)
    const box = range.getBoundingClientRect()
    if (box.width <= 0 || box.height <= 0) continue
    if (source && source !== node.parentElement) return null
    source = node.parentElement
    bounds = bounds ? {left:Math.min(bounds.left,box.left),top:Math.min(bounds.top,box.top),
      right:Math.max(bounds.right,box.right),bottom:Math.max(bounds.bottom,box.bottom)} : box
  }
  return bounds && {bounds, source}
}

export function measureSiteCaption(el, css) {
  if (el instanceof HTMLInputElement || css.writingMode !== 'horizontal-tb') return null
  const caption = captionBounds(el)
  if (!caption) return null
  const box = el.getBoundingClientRect()
  const text = getComputedStyle(caption.source)
  const {left, right, top, bottom} = caption.bounds
  // A clipped caption (for example an ellipsized row) needs its native layout
  // contract; the WinUI text presenter does not reproduce the site's clipping.
  if (left < box.left-2 || right > box.right+2 || top < box.top-3 || bottom > box.bottom+3) return null
  return {x:left-box.left,y:(top+bottom)/2-box.top,width:right-left,
    properties:captionProperties.map(name=>[name,text[name]])}
}

export function prepareSiteCaption(record, caption) {
  const element = record.shadow.querySelector('.win-button-default-text')
  if (!caption || !element) return
  for (const [name,value] of caption.properties) {
    element.style.setProperty(name.replace(/[A-Z]/g,c=>'-'+c.toLowerCase()),value,'important')
  }
  element.style.setProperty('--wow-site-ink-width',caption.width+'px')
  element.style.setProperty('--wow-site-ink-offset','0px 0px')
  return element
}

export function siteCaptionOffset(host, element, caption) {
  const measured = captionBounds(element)?.bounds
  if (!measured) return
  const outer = host.getBoundingClientRect()
  const x = outer.left + caption.x - measured.left
  const y = outer.top + caption.y - (measured.top + measured.bottom)/2
  return x+'px '+y+'px'
}

export function siteTheme(fallback) {
  if(location.hostname==='github.com'){
    const mode=document.documentElement.dataset.colorMode
    if(mode==='light'||mode==='dark')return mode
  }
  for (const node of [document.body,document.documentElement]) {
    if (!node) continue
    const style=getComputedStyle(node)
    const rgb=style.backgroundColor.match(/^rgb\((\d+), (\d+), (\d+)\)$/)
    if (rgb) return (Number(rgb[1])*0.2126 + Number(rgb[2])*0.7152 + Number(rgb[3])*0.0722) < 128 ? 'dark' : 'light'
    if (/^(dark|light)$/.test(style.colorScheme)) return style.colorScheme
  }
  return fallback ? 'dark':'light'
}

export function submitByEnter(input) {
  const form=input.form
  if (!form || input.matches(':disabled')) return
  const controls=[...form.elements]
  const submit=controls.find(el=>el.type==='submit' && (el instanceof HTMLButtonElement || el instanceof HTMLInputElement))
  if (submit) {
    if (!submit.matches(':disabled')) submit.click()
    return
  }
  // HTML implicit submission is blocked when multiple text fields share a form.
  const blocking=controls.filter(el=>el instanceof HTMLInputElement &&
    /^(text|search|tel|url|email|password|date|month|week|time|datetime-local|number)$/.test(el.type))
  if (blocking.length===1) HTMLFormElement.prototype.requestSubmit.call(form)
}

export const siteShadowCss = `
:host([data-wow-site-kind]) .wow-bridge-scope {
  line-height:var(--wow-native-line-height);text-transform:none;letter-spacing:normal;
}
:host([data-wow-site-kind]) .wow-bridge-scope :is(.win-btn,.win-hyperlink-button) {
  display:flex;vertical-align:top
}
:host([data-wow-site-kind]) :is(.win-hyperlink-content-presenter,.win-button-content-presenter) {
  padding:0!important;min-height:0!important;min-width:0!important;max-width:100%;max-height:100%;
  align-items:center;box-sizing:border-box
}
:host([data-wow-site-kind]) .win-button-default-text {
  font:var(--wow-caption-font)!important;line-height:var(--wow-caption-line)!important;
  white-space:nowrap;letter-spacing:var(--wow-caption-spacing);text-transform:var(--wow-caption-transform)
}
:host([data-wow-site-caption]) .win-button-default-text {
  flex:none;max-width:none;min-width:var(--wow-site-ink-width,0px);
  translate:var(--wow-site-ink-offset,0px 0px)
}
:host([data-wow-site-caption]) :is(.win-button-content-presenter,.win-hyperlink-content-presenter) {
  overflow:visible
}
:host([data-wow-site-kind=link]) .win-hyperlink-content-presenter {
  border-width:0!important;overflow:visible
}
:host([data-wow-site-kind=link]) .win-hyperlink-button {
  justify-content:var(--wow-caption-align)!important
}
:host([data-wow-site-kind=button]) .wow-bridge-scope>.win-btn {
  padding-inline:0!important
}
`
