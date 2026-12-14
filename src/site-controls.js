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
const binaryRole = '[role=checkbox],[role=switch]'
export const siteTextCandidates = 'input,textarea,[contenteditable][role=textbox],[contenteditable=plaintext-only]'
export const extraSiteControls = '[role=link],[role=button],[role=switch],[role=checkbox],[role=progressbar]'

export function semanticControl(el) {
  if (['button','div','span'].includes(el.localName) && el.matches(binaryRole) && !el.textContent.trim()) {
    const state = el.getAttribute('aria-checked')
    const kind = el.getAttribute('role')
    if (state === 'true' || state === 'false' || (kind === 'checkbox' && state === 'mixed')) return kind
    return null
  }
  if (el.localName !== 'div' && el.localName !== 'span') return null
  if (el.matches('[role=button]')) return 'button'
  if (el.matches('[role=progressbar]') && !el.textContent.trim()) return 'progress'
  return null
}

const buttonLink='[data-variant=link],[data-wow-button-variant=link],.btn-link,.Button--link,.MuiButton-textLink'
const buttonAccent='[data-variant=primary],[data-variant=accent],[data-wow-button-variant=accent],.btn-primary,.Button--primary,.MuiButton-containedPrimary'
const buttonSubtle='[data-variant=ghost],[data-variant=subtle],[data-wow-button-variant=subtle],.btn-ghost,.Button--invisible,.Button--ghost'
const buttonNormal='[data-variant=default],[data-variant=secondary],[data-variant=outline],[data-wow-button-variant=default],.btn-outline-primary,.btn-outline-secondary'
const buttonCustom='[data-variant=success],[data-variant=danger],[data-variant=warning],[data-wow-button-variant=custom],.btn-success,.btn-danger,.btn-warning,.btn-info'
export function styledButtonLink(el,css=getComputedStyle(el)) {
  if (!(el instanceof HTMLAnchorElement)) return false
  if (el.matches('.btn,.Button,.MuiButton-root,[role=button],'+buttonLink+','+buttonAccent+','+buttonSubtle+','+buttonNormal+','+buttonCustom)) return true
  if (!['inline-block','inline-flex','inline-grid','block','flex','grid'].includes(css.display)) return false
  const horizontal=(parseFloat(css.paddingInlineStart)||0)+(parseFloat(css.paddingInlineEnd)||0)
  const vertical=(parseFloat(css.paddingBlockStart)||0)+(parseFloat(css.paddingBlockEnd)||0)
  const height=el.getBoundingClientRect().height
  return height>=20 && horizontal>=8 && vertical>=2 &&
    (visibleColor(colorBytes(css.backgroundColor)) || hasButtonStroke(css) || css.boxShadow!=='none')
}
const colorCache=new Map()
let colorReader
function colorBytes(value) {
  if (!value || !CSS.supports('color',value)) return null
  if (colorCache.has(value)) return colorCache.get(value)
  colorReader??=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  if (!colorReader) return null
  colorReader.clearRect(0,0,1,1)
  colorReader.fillStyle='#000'
  colorReader.fillStyle=value
  colorReader.fillRect(0,0,1,1)
  const bytes=[...colorReader.getImageData(0,0,1,1).data]
  if (colorCache.size>=256) colorCache.clear()
  colorCache.set(value,bytes)
  return bytes
}
const visibleColor=bytes=>!!bytes&&bytes[3]>3
const sameColor=(a,b)=>!!a&&!!b&&a.every((channel,i)=>Math.abs(channel-b[i])<=2)
function hasButtonStroke(css) {
  return ['Top','Right','Bottom','Left'].some(side=>parseFloat(css['border'+side+'Width'])>=1 &&
    !['none','hidden'].includes(css['border'+side+'Style']) && visibleColor(colorBytes(css['border'+side+'Color'])))
}
export function siteButtonAppearance(el, css) {
  const explicit=el.getAttribute('data-wow-button-variant')??el.getAttribute('data-variant')
  if (['default','normal','secondary','outline'].includes(explicit)) return {Kind:'standard',Style:'DefaultButtonStyle'}
  if (['primary','accent'].includes(explicit)) return {Kind:'accent',Style:'AccentButtonStyle'}
  if (['ghost','subtle'].includes(explicit)) return {Kind:'subtle',Style:'SubtleButtonStyle'}
  const custom=['custom','color','success','warning','danger'].includes(explicit)
  const fill=colorBytes(css.backgroundColor),stroke=hasButtonStroke(css)
  const painted=visibleColor(fill)||stroke||css.backgroundImage!=='none'||css.boxShadow!=='none'
  if (el.getAttribute('data-wow-button-variant')==='link' || !painted && !custom && (explicit==='link' || el.matches('[role=link]'))) return {Kind:'link'}
  if (!custom && el.matches(buttonNormal)) return {Kind:'standard',Style:'DefaultButtonStyle'}
  if (!painted && !custom && el.matches(buttonLink) && !el.matches(buttonAccent+','+buttonSubtle+','+buttonCustom)) return {Kind:'link'}
  if (custom && visibleColor(colorBytes(css.backgroundColor)))
    return {Kind:'custom',Style:'DefaultButtonStyle',Background:css.backgroundColor,Foreground:css.color}
  if (!custom && el.matches(buttonAccent)) return {Kind:'accent',Style:'AccentButtonStyle'}
  if (!custom && el.matches(buttonSubtle)) return {Kind:'subtle',Style:'SubtleButtonStyle'}
  if (el.matches(buttonNormal) || css.backgroundImage !== 'none') return {Kind:'standard',Style:'DefaultButtonStyle'}
  if (!visibleColor(fill)) {
    return stroke || css.boxShadow!=='none' ? {Kind:'standard',Style:'DefaultButtonStyle'} : {Kind:'subtle',Style:'SubtleButtonStyle'}
  }
  const primary=['--bs-primary','--accent-color','--color-primary','--button-primary-background'].some(name=>
    sameColor(fill,colorBytes(css.getPropertyValue(name).trim())))
  if (primary && !custom && !el.matches(buttonCustom)) return {Kind:'accent',Style:'AccentButtonStyle'}
  const rgb=fill.slice(0,3)
  if (el.matches(buttonCustom) || Math.max(...rgb)-Math.min(...rgb)>=20)
    return {Kind:'custom',Style:'DefaultButtonStyle',Background:css.backgroundColor,Foreground:css.color}
  return {Kind:'standard',Style:'DefaultButtonStyle'}
}

const richEditor = '.ProseMirror,.tiptap,.ql-editor,.ck-editor,.tox,.CodeMirror,.cm-editor,.monaco-editor,[data-lexical-editor],[data-slate-editor],[data-editor-root]'
const textOwner = '[contenteditable]:not([contenteditable=false]),[inert],[role=menu],[role=menubar],[role=tree],[role=listbox],[role=tablist],[role=combobox],[role=grid],[aria-activedescendant],[data-xaml-root],.win-theme-scope,summary,[slot],'+richEditor
const textPopup = '[aria-haspopup]:not([aria-haspopup=false]),[aria-expanded],[aria-owns],[aria-activedescendant],[aria-autocomplete]:not([aria-autocomplete=none])'

export function nativeSiteTextField(el) {
  return el instanceof HTMLTextAreaElement || el instanceof HTMLInputElement && ['text','search','email','url','tel'].includes(el.type)
}
// Adjacent controls can be absolutely positioned inside a site input. Use
// the original field rectangle and only reserve space for edge adornments.
export function nativeFieldInsets(el, css) {
  const pad=['paddingTop','paddingRight','paddingBottom','paddingLeft'].map(key=>parseFloat(css[key])||0)
  if (!nativeSiteTextField(el) || css.writingMode!=='horizontal-tb') return pad
  const frame=el.getBoundingClientRect()
  if (frame.width<50 || frame.height<15) return pad
  const wrapper=el.parentElement
  if (!wrapper || wrapper.querySelectorAll('input:not([type=hidden]),textarea').length!==1) return pad
  const inset=pad.slice()
  const candidates=[...wrapper.children].filter(node=>node!==el&&!node.hasAttribute('data-wow-bridge-shell')&&(node.matches('button,a[href],[role=button],svg,[aria-hidden=true],label,[part~="search-icon"],[part~="prefix"],[part~="suffix"]')||
    !!node.querySelector('button,a[href],[role=button],svg')))
  for(const node of candidates) {
    if (node.hidden) continue
    const nativeBox=node.getBoundingClientRect()
    const linked=node.hasAttribute('data-wow-bridge-native')&&node.nextElementSibling?.hasAttribute('data-wow-bridge-shell')
    const measured=linked&&nativeBox.width<5?node.nextElementSibling:node
    const paint=getComputedStyle(measured), box=measured.getBoundingClientRect()
    if (paint.visibility!=='visible'||paint.display==='none'||parseFloat(paint.opacity)===0&&!linked ||
        box.width<5||box.width>Math.min(100,frame.width*.42)||box.height<5 || box.height>frame.height+8 ||
        box.bottom<frame.top+6||box.top>frame.bottom-6 || box.right<=frame.left || box.left>=frame.right) continue
    const relative=(box.left+box.right)/2-frame.left
    if (relative<=frame.width*.36) inset[3]=Math.max(inset[3],Math.ceil(box.right-frame.left+4))
    else if (relative>=frame.width*.64) inset[1]=Math.max(inset[1],Math.ceil(frame.right-box.left+4))
  }
  return inset[1]+inset[3]<=frame.width-20?inset:pad
}
export function keepNativeSiteTextField(el, registered) {
  if (el.assignedSlot || el.parentElement?.closest(textOwner) || el.parentElement?.localName.includes('-') ||
      el.matches(textPopup) || el.hasAttribute('aria-controls') ||
      (!registered && (el.closest('[aria-hidden=true]') || el.matches('[tabindex="-1"]')))) return true
  const role=el.getAttribute('role')
  return !!role && !['textbox','searchbox'].includes(role)
}

// Adopt only explicit, unstructured text editors. Framework editors and
// anything with document structure, own suggestions or inherited editing stay native.
export function plainSiteEditor(el) {
  if (!(el instanceof HTMLElement) || !el.matches('div[contenteditable],span[contenteditable],p[contenteditable]') ||
      !el.isContentEditable || el.children.length || el.matches(textPopup+', [aria-controls],'+richEditor) ||
      el.assignedSlot || el.parentElement?.closest(textOwner) || el.parentElement?.localName.includes('-')) return false
  const mode=el.getAttribute('contenteditable').toLowerCase(),role=el.getAttribute('role')
  if (mode==='plaintext-only' ? !!role && role!=='textbox' : !['','true'].includes(mode) || role!=='textbox') return false
  const multiline=el.getAttribute('aria-multiline')==='true'
  if (multiline) return ['pre','pre-wrap','pre-line','break-spaces'].includes(getComputedStyle(el).whiteSpace)
  return !/[\r\n]/.test(el.textContent)
}

export function isSiteCommandAnchor(el) {
  return el instanceof HTMLAnchorElement && el.getAttribute('role')==='button' &&
    el.getAttribute('href')==='#' && !el.target && !document.querySelector('base[target]') &&
    !el.matches('[download],[ping],[aria-haspopup],[aria-expanded]')
}
function githubSidebarHeading(el){
  if(location.hostname!=='github.com'||!(el instanceof HTMLAnchorElement)||el.origin!==location.origin)return false
  const section=el.closest('[class*="sidebarSection__"]')
  const repo=location.pathname.match(/^\/[^/]+\/[^/]+\/?$/)?.[0]?.replace(/\/$/,'')
  if(!section||!repo||!el.matches('h2[data-component="Heading"] a[data-component="Link"]'))return false
  return ['/releases','/packages','/graphs/contributors','/discussions','/wiki'].some(path=>el.pathname===repo+path)
}


const menuLinkAttributes='[aria-haspopup],[aria-expanded],[aria-controls],[aria-owns],[aria-disabled],[aria-labelledby],[aria-current],[download],[ping],[attributionsrc],[referrerpolicy],[rel],[hreflang],[onclick],[onauxclick],[onkeydown]'
function safeMenuAnchor(anchor) {
  return anchor instanceof HTMLAnchorElement && /^https?:$/.test(anchor.protocol) &&
    (!anchor.target || ['_self','_blank','_parent','_top'].includes(anchor.target.toLowerCase())) &&
    !anchor.matches(menuLinkAttributes) && !anchor.assignedSlot &&
    (anchor.hasAttribute('target') || !document.querySelector('base[target]')) &&
    !anchor.querySelector(compound) && !!anchor.textContent.trim()
}

export function siteMenuLink(anchor) {
  if (!(anchor instanceof HTMLAnchorElement) || !anchor.hasAttribute('href')) return null
  const menu=anchor.closest('[role=menu],.dropdown-menu')
  if (!menu) return null
  if (!safeMenuAnchor(anchor) || menu.closest('form,[inert],dialog,[popover],[contenteditable],.win-theme-scope,[data-xaml-root]') ||
      (menu.parentElement?.closest('[role=menu],.dropdown-menu'))) return null
  if (menu.matches('.dropdown-menu:not([role])') && anchor.matches('.dropdown-item:not([role]):not(.disabled)')) {
    const popup=menu.parentElement
    if (popup?.matches('.dropdown,.btn-group,.dropup,.dropstart,.dropend,.dropdown-center,.dropup-center') &&
        popup.querySelector(':scope > button[data-bs-toggle=dropdown]') &&
        (anchor.parentElement===menu || anchor.parentElement?.matches('li') && anchor.parentElement.parentElement===menu)) return 'bootstrap'
  }
  if (!menu.matches('[role=menu][id]') || !anchor.matches('[role=menuitem]:is([tabindex="-1"],[tabindex="0"])') ||
      menu.matches('[aria-activedescendant]') || menu.querySelector('[role=menu],[aria-haspopup]')) return null
  const owner=[...document.querySelectorAll('button[aria-controls][aria-expanded]')].filter(button=>
    button.getAttribute('aria-controls')===menu.id && ['true','menu'].includes(button.getAttribute('aria-haspopup')))
  if (owner.length!==1) return null
  const nativeChildren=node=>[...node.children].filter(child=>!child.hasAttribute('data-wow-bridge-shell'))
  const rows=nativeChildren(menu).map(row=>{
    if (!row.matches('li:is([role=none],[role=presentation])')) return row
    const children=nativeChildren(row)
    return children.length===1?children[0]:row
  })
  if (rows.length<1 || rows.length>24 || !rows.includes(anchor) || !rows.every(row=>
    safeMenuAnchor(row) && row.matches('[role=menuitem]:is([tabindex="-1"],[tabindex="0"])'))) return null
  return 'aria'
}

export function keepSiteWidget(el, registered) {
  if (nativeSiteTextField(el)) return keepNativeSiteTextField(el, registered)
  if (el.assignedSlot || el.closest(managed) || el.parentElement?.localName.includes('-') ||
      el.matches('[aria-haspopup]:not([aria-haspopup=false]),[aria-expanded],[aria-controls],[aria-owns],[popovertarget],[commandfor],[aria-current]:not([aria-current=false])')) return true
  if (!registered && (el.closest('[aria-hidden=true]') || el.matches('[tabindex="-1"]'))) return true
  if (el.matches('input,select,textarea,button') && el.getAttribute('role') &&
      !el.matches('[role=button],button[role=link],[role=switch],[role=checkbox],[role=radio],[role=textbox],[role=searchbox],[role=slider]')) return true
  if (el.matches('a[href]') && !githubSidebarHeading(el) && (el.closest('h1,h2,h3,h4,h5,h6,code,pre,figure,figcaption,th,summary,li[aria-current],label') ||
      el.matches('[download],[hreflang],[rel~=external]'))) return true
  if (el.matches(siteActions) && ((!simpleSiteIcon(el,registered) && el.querySelector(compound)) ||
      el.parentElement?.closest('a[href],button,[role=button]'))) return true
  if (el.matches('div[role=button],span[role=button],div[role=switch],span[role=switch],div[role=checkbox],span[role=checkbox]') &&
      (!registered && el.tabIndex < 0 || (!simpleSiteIcon(el,registered) && el.querySelector(compound)))) return true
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


const graphicTags=new Set(['svg','g','path','rect','circle','ellipse','line','polyline','polygon'])
const graphicAttrs=new Set(['d','viewBox','fill','fill-rule','fill-opacity','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-miterlimit','stroke-dasharray','stroke-dashoffset','stroke-opacity','clip-rule','opacity','transform','x','y','x1','y1','x2','y2','cx','cy','r','rx','ry','width','height','points','vector-effect','preserveAspectRatio'])
const svgNamespace='http://www.w3.org/2000/svg'
const numericViewBox=/^[-+\d.eE]+[\s,]+[-+\d.eE]+[\s,]+[-+\d.eE]+[\s,]+[-+\d.eE]+$/

// A single reference to a local symbol can be rendered with passive shapes.
function localIconSymbol(graphic) {
  if (graphic.children.length!==1 || !graphic.firstElementChild.matches('use')) return null
  const use=graphic.firstElementChild
  const href=use.getAttribute('href')??use.getAttributeNS('http://www.w3.org/1999/xlink','href')
  if (!href || !/^#[A-Za-z0-9_.:-]{1,100}$/.test(href) || [...use.attributes].some(a=>!['href','xlink:href'].includes(a.name))) return null
  const symbol=graphic.getRootNode().getElementById?.(href.slice(1))
  if (symbol?.namespaceURI!==svgNamespace || symbol.localName!=='symbol' || !symbol.children.length ||
      !numericViewBox.test(symbol.getAttribute('viewBox')?.trim()??'') ||
      [...symbol.attributes].some(a=>!['id','viewBox','preserveAspectRatio'].includes(a.name))) return null
  return symbol
}
export function simpleSiteIcon(el, originalMasked=false) {
  if (!el.matches('button,[role=button]') || el.children.length!==1 || el.textContent.trim() ||
      !el.matches('[aria-label],[aria-labelledby]')) return null
  const graphic=el.firstElementChild
  if (graphic?.namespaceURI!==svgNamespace || graphic.localName!=='svg') return null
  const symbol=localIconSymbol(graphic)
  const boxSpec=graphic.getAttribute('viewBox')??symbol?.getAttribute('viewBox')
  if (!numericViewBox.test(boxSpec?.trim()??'')) return null
  let count=0
  function describe(node) {
    if (node.namespaceURI!==svgNamespace || !graphicTags.has(node.localName) || ++count>28 || node.childElementCount>16)
      throw Error('complex icon')
    const attributes={}
    for (const item of node.attributes) {
      if (!graphicAttrs.has(item.name)) continue
      if (item.value.length>3000 || /url\s*\(|[<>"\x00-\x08]/i.test(item.value)) throw Error('unsupported icon resource')
      attributes[item.name]=item.value
    }
    if (node===graphic) {
      delete attributes.width
      delete attributes.height
      attributes.viewBox=boxSpec
      if (symbol && !attributes.fill) attributes.fill='currentColor'
      if (symbol?.hasAttribute('preserveAspectRatio') && !attributes.preserveAspectRatio) attributes.preserveAspectRatio=symbol.getAttribute('preserveAspectRatio')
    }
    const children=node===graphic&&symbol?symbol.children:node.children
    return {tag:node.localName,attributes,children:[...children].map(describe)}
  }
  try {
    const box=graphic.getBoundingClientRect(), frame=el.getBoundingClientRect()
    if (box.width<6||box.height<6||box.width>48||box.height>48||
        (!originalMasked&&(box.width>frame.width||box.height>frame.height))) return null
    return {...describe(graphic),width:box.width,height:box.height}
  } catch {return null}
}
export function observeSiteIcon(el, onChange) {
  const observer=new MutationObserver(()=>{watchGraphic();onChange()})
  // Observe the graphic, not the host attributes extension manages.
  const graphic=el.firstElementChild
  if (!graphic) return ()=>{}
  const watchGraphic=()=>{
    observer.disconnect()
    observer.observe(graphic,{childList:true,subtree:true,attributes:true})
    const symbol=localIconSymbol(graphic)
    if (symbol) observer.observe(symbol,{childList:true,subtree:true,attributes:true})
  }
  watchGraphic()
  return ()=>observer.disconnect()
}
export function siteFits(el, kind, css, measuring) {
  const r=el.getBoundingClientRect()
  if (r.width<8 || r.height<8 || css.visibility!=='visible' || css.clipPath!=='none' || css.clip!=='auto' ||
      (!measuring && (!el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) || css.pointerEvents==='none' && !el.matches(':disabled,[aria-disabled=true]')))) return false
  if (kind!=='button' && kind!=='link') return true
  if (r.height<parseFloat(css.fontSize) || css.backgroundImage.includes('url(') || css.maskImage!=='none' || decoration(el)) return false
  if (el instanceof HTMLInputElement || (kind==='button' && simpleSiteIcon(el))) return true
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

const modeAttributes=['data-color-mode','data-theme','data-bs-theme','data-color-scheme','data-appearance']
let themeColorContext
function canvasColor(value) {
  const rgb=value.match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)$/)
  if (rgb) return [Number(rgb[1]),Number(rgb[2]),Number(rgb[3]),Number(rgb[4]??1)]
  if (!value || value==='transparent') return [0,0,0,0]
  themeColorContext??=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  if (!themeColorContext) return [0,0,0,0]
  const ctx=themeColorContext
  ctx.clearRect(0,0,1,1)
  ctx.fillStyle='transparent'
  ctx.fillStyle=value
  ctx.fillRect(0,0,1,1)
  const [r,g,b,a]=ctx.getImageData(0,0,1,1).data
  return [r,g,b,a/255]
}
function colorScheme(value, prefersDark) {
  const modes=value.split(/\s+/)
  const light=modes.includes('light'), dark=modes.includes('dark')
  if (light&&dark) return prefersDark?'dark':'light'
  if (dark) return 'dark'
  if (light) return 'light'
  return null
}
function pageWrapper(body) {
  const width=document.documentElement.clientWidth, height=document.documentElement.clientHeight
  for (const node of body?.children??[]) {
    if (!node.matches('main,[role=main],#app,#root,#__next,#___gatsby,[data-theme],[data-color-mode]')) continue
    const rect=node.getBoundingClientRect()
    if (rect.left<=16 && rect.right>=width-16 && rect.top<=32 && rect.height>=height*.72) return node
  }
  return null
}
export function siteTheme(prefersDark) {
  const root=document.documentElement, body=document.body
  const wrapper=pageWrapper(body)
  const nodes=[root,body,wrapper].filter(Boolean)
  for (const node of nodes) {
    for (const name of modeAttributes) {
      const mode=node.getAttribute(name)?.toLowerCase().trim()
      if (mode==='light'||mode==='dark') return mode
    }
  }
  const styles=nodes.map(node=>getComputedStyle(node))
  // CSS "normal" opts out of OS dark mode. A site using transparent backgrounds
  // and the default browser canvas is still a light site.
  const declared=document.head?.querySelector('meta[name="color-scheme" i]')?.content?.trim()??''
  const scheme=colorScheme(styles.at(-1)?.colorScheme??'',prefersDark)
    ?? colorScheme(styles[0]?.colorScheme??'',prefersDark) ?? colorScheme(declared,prefersDark) ?? 'light'
  const base=scheme==='light'?255:18
  const pixel=[base,base,base]
  for (const {backgroundColor} of styles) {
    const [r,g,b,alpha]=canvasColor(backgroundColor)
    for (const [i,channel] of [r,g,b].entries()) pixel[i]=pixel[i]*(1-alpha)+channel*alpha
  }
  return pixel[0]*.2126+pixel[1]*.7152+pixel[2]*.0722<128?'dark':'light'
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
:host([data-wow-site-kind=text]) .win-textbox,:host([data-wow-site-kind=editable-text]) .win-textbox,
:host([data-wow-site-kind=textarea]) .win-textbox{width:100%;min-width:0;max-width:100%;--TextControlThemeMinHeight:0px}
:host([data-wow-site-kind=text]) :is(.win-textbox-content,.win-textbox-content-element,.win-textbox-field),:host([data-wow-site-kind=editable-text]) :is(.win-textbox-content,.win-textbox-content-element,.win-textbox-field),
:host([data-wow-site-kind=textarea]) :is(.win-textbox-content,.win-textbox-content-element,.win-textbox-field){min-height:0}
:host([data-wow-site-kind=text]) .win-textbox-field,
:host([data-wow-site-kind=textarea]) .win-textbox-field,
:host([data-wow-site-kind=suggestions]) .win-textbox-field {
  padding:var(--wow-native-text-padding)!important
}
:host([data-wow-site-kind=text]) .win-textbox-field,:host([data-wow-site-kind=editable-text]) .win-textbox-field,
:host([data-wow-site-kind=textarea]) .win-textbox-field{font-size:var(--wow-native-font-size)!important;line-height:var(--wow-native-line-height)!important}
:host([data-wow-field-invalid]) .win-textbox {
  --textbox-border-override:var(--SystemFillColorCriticalBrush,#c42b1c);
  --TextControlBorderBrushPointerOver:var(--SystemFillColorCriticalBrush,#c42b1c);
  --TextControlBorderBrushFocused:var(--SystemFillColorCriticalBrush,#c42b1c);
}
:host([data-wow-site-button=custom]) .win-btn{
  --ButtonBackgroundPointerOver:color-mix(in srgb,var(--wow-custom-fill) 88%,var(--wow-custom-text));
  --ButtonBackgroundPressed:color-mix(in srgb,var(--wow-custom-fill) 80%,var(--wow-custom-text));
  --ButtonForegroundPointerOver:var(--wow-custom-text);
  --ButtonForegroundPressed:var(--wow-custom-text);
}
:host([data-wow-site-button]:not([data-wow-site-button=link])) .win-hyperlink-button{
  text-decoration:none!important;
  --HyperlinkButtonBackground:var(--wow-link-button-fill, var(--ButtonBackground));
  --HyperlinkButtonBackgroundPointerOver:var(--wow-link-button-hover,var(--ButtonBackgroundPointerOver));
  --HyperlinkButtonBackgroundPressed:var(--wow-link-button-pressed,var(--ButtonBackgroundPressed));
  --HyperlinkButtonForeground:var(--wow-link-button-text,var(--ButtonForeground));
  --HyperlinkButtonForegroundPointerOver:var(--wow-link-button-text,var(--ButtonForegroundPointerOver));
  --HyperlinkButtonForegroundPressed:var(--wow-link-button-text,var(--ButtonForegroundPressed));
  --HyperlinkButtonBorderBrush:var(--wow-link-button-stroke,var(--ButtonBorderBrush));
}
:host([data-wow-site-button]:not([data-wow-site-button=link])) .win-hyperlink-content-presenter{border-width:1px!important}
:host([data-wow-site-button=accent]) .win-hyperlink-button{
  --wow-link-button-fill:var(--AccentButtonBackground);--wow-link-button-hover:var(--AccentButtonBackgroundPointerOver);
  --wow-link-button-pressed:var(--AccentButtonBackgroundPressed);--wow-link-button-text:var(--AccentButtonForeground);
  --wow-link-button-stroke:var(--AccentButtonBorderBrush)
}
:host([data-wow-site-button=subtle]) .win-hyperlink-button{
  --wow-link-button-fill:var(--SubtleButtonBackground,transparent);--wow-link-button-hover:var(--SubtleButtonBackgroundPointerOver);
  --wow-link-button-pressed:var(--SubtleButtonBackgroundPressed);--wow-link-button-stroke:transparent
}
:host([data-wow-site-button=custom]) .win-hyperlink-button{
  --wow-link-button-fill:var(--wow-custom-fill);--wow-link-button-text:var(--wow-custom-text);
  --wow-link-button-hover:color-mix(in srgb,var(--wow-custom-fill) 88%,var(--wow-custom-text));
  --wow-link-button-pressed:color-mix(in srgb,var(--wow-custom-fill) 80%,var(--wow-custom-text))
}
`
