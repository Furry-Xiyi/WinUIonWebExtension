import { h, shallowRef } from 'vue'
import { Border, Grid, StackPanel, TextBlock } from 'winuionweb'

const MARK = 'data-wow-demo-surface'
const CARD = 'data-wow-demo-card'
const structureCss = `
  .catalog-grid:has(>[${MARK}=grid]){display:block}
  .catalog-item[${CARD}]{position:relative;isolation:isolate;border-color:transparent}
  #demo-catalog[${CARD}]{position:relative;isolation:isolate;border-top-color:transparent}
  [${MARK}=card],[${MARK}=rule]{position:absolute;pointer-events:none;z-index:-1}
  [${MARK}=card]{inset:-1px}
  [${MARK}=rule]{inset:-1px 0 auto;height:1px}
  [${MARK}=grid]{display:block;min-width:0}
  [${MARK}=text]{display:inline}
`
const shadowCss = `
  :host([${MARK}=grid]) .win-grid{
    grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))!important;
    gap:10px!important;align-items:stretch;grid-auto-flow:row
  }
  :host([${MARK}=grid][data-wow-demo-compact]) .win-grid {
    grid-template-columns:minmax(0,1fr)!important;
  }
  :host([${MARK}=grid]) slot{display:contents}
  :host([${MARK}=text]) :is(.wow-bridge-scope,.win-text-block){
    display:inline!important;vertical-align:baseline;font:inherit;line-height:inherit;
    white-space:normal!important;overflow:visible;color:inherit;overflow-wrap:anywhere;min-width:0
  }
  :host([${MARK}=text]) .win-text-block slot{display:contents;white-space:normal}
  :host(:is([${MARK}=card],[${MARK}=rule])) .wow-bridge-scope{height:100%}
`
const staticText = 'h1,h2,h3,p,small,label,code,.catalog-heading>span,.catalog-option>span,.catalog-inline>span,#catalog-scroll>div,output:not(#catalog-output)'

export function createDemoContent(makeScope, refreshScope) {
  const entries = new Map()
  const visible = shallowRef([])
  let styles, innerSheet, outputObserver

  function mount(target, kind) {
    // The Grid slots original source controls: keep its wrapper eligible for discovery.
    const scope = makeScope(kind === 'grid' ? document.createElement('span') : 'span')
    scope.host.setAttribute(MARK, kind)
    scope.shadow.adoptedStyleSheets = [...scope.shadow.adoptedStyleSheets, innerSheet]
    if (kind === 'text') {
      target.replaceWith(scope.host)
      scope.host.append(target)
    } else if (kind === 'grid') {
      scope.host.append(...target.childNodes)
      target.append(scope.host)
    } else {
      target.setAttribute(CARD, '')
      scope.host.setAttribute('aria-hidden', 'true')
      target.prepend(scope.host)
    }
    entries.set(target, { ...scope, kind, target })
  }

  function sync(enabled, compact = false) {
    const catalog = enabled && document.getElementById('demo-catalog')
    if (!catalog) return
    if (!styles) {
      styles = new CSSStyleSheet()
      styles.replaceSync(structureCss)
      innerSheet = new CSSStyleSheet()
      innerSheet.replaceSync(shadowCss)
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, styles]
      outputObserver = new MutationObserver(changes => {
        if (changes.some(({target}) => [...target.childNodes].some(node => node.nodeType === Node.TEXT_NODE && node.data.trim()))) sync(true, catalog.dataset.wowDemoLayout === 'mobile')
      })
      for (const el of catalog.querySelectorAll("output:not(#catalog-output),.catalog-status")) outputObserver.observe(el, {childList:true})
    }
    let changed = false
    for (const [target, entry] of entries) {
      if (!entry.host.isConnected) { entries.delete(target); changed = true }
    }
    const ensure = (target, kind) => {
      if (entries.has(target)) return
      mount(target, kind)
      changed = true
    }
    for (const grid of catalog.querySelectorAll('.catalog-grid')) {
      ensure(grid, 'grid')
      entries.get(grid).host.toggleAttribute('data-wow-demo-compact', compact)
    }
    ensure(catalog, 'rule')
    for (const card of catalog.querySelectorAll('.catalog-item')) ensure(card, 'card')
    for (const el of catalog.querySelectorAll(staticText)) {
      // Leave the source dialog/details/popover copy for their WinUI presenters.
      if (el.closest('details,dialog,[popover],[contenteditable]')) continue
      for (const child of [...el.childNodes]) {
        if (child.nodeType === Node.TEXT_NODE && child.data.trim()) ensure(child, 'text')
      }
    }
    if (changed) visible.value = [...entries.values()]
  }

  function refreshTheme() {
    for (const entry of entries.values()) refreshScope(entry)
  }

  function render(Teleport) {
    return visible.value.map(({host, mount, kind}) => {
      const slot = {default:()=>h('slot')}
      const control = kind === 'text' ? h(TextBlock, { IsTextScaleFactorEnabled:false, IsTextSelectionEnabled:true, TextWrapping:"Wrap" }, slot)
        : kind === 'grid' ? h(Grid, { Width:'100%' }, slot)
          : h(Border, {
            Width:'100%', Height:'100%', IsHitTestVisible:false,
            ...(kind === 'card' ? { CornerRadius:'{ThemeResource ControlCornerRadius}', BorderThickness:1,
              Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}',
              BorderBrush:'{ThemeResource CardStrokeColorDefaultBrush}' }
              : { Background:'{ThemeResource DividerStrokeColorDefaultBrush}' }),
          })
      return h(Teleport,{key:host,to:mount},[control])
    })
  }

  function reset() {
    if (!styles) return
    // Put the actual source nodes back, not synthesized copies.
    for (const {host,target,kind} of [...entries.values()].reverse()) {
      if (kind === 'text' || kind === 'grid') host.replaceWith(...host.childNodes)
      else { host.remove(); target.removeAttribute(CARD) }
    }
    outputObserver?.disconnect()
    outputObserver = undefined
    entries.clear()
    visible.value = []
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(sheet => sheet !== styles)
    styles = innerSheet = undefined
  }

  return { sync, render, refreshTheme, reset }
}

export function renderDemoHeader({ intro, actions, compact }) {
  return h(Border, {
    class:'wow-demo-header', Width:'100%', Padding:compact ? '14' : '18',
    BorderThickness:1, CornerRadius:'{ThemeResource OverlayCornerRadius}',
    BorderBrush:'{ThemeResource CardStrokeColorDefaultBrush}',
    Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}',
  }, {default:()=>h(Grid,{
    class:'wow-demo-header-grid', Width:'100%', ColumnDefinitions:'2*,*',
    ColumnSpacing:18, RowSpacing:12,
  }, {default:()=>[
    h(StackPanel,{ class:'wow-demo-header-intro', Spacing:6 },{default:intro}),
    h(StackPanel,{ class:'wow-demo-header-actions', 'Grid.Column':1, Spacing:5 },{default:actions}),
  ]})})
}
