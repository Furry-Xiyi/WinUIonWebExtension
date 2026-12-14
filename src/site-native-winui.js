const optOut = 'meta[name="winui-on-web" i][content="native" i]'
const nativeControl = [
  'button.win-btn:has(.win-button-content-presenter.win-content-presenter)',
  'a.win-hyperlink-button:has(.win-hyperlink-content-presenter)',
  '.win-theme-scope .win-textbox:has(input,textarea)',
  '[data-xaml-root] :is(.win-checkbox,.win-switch-root,.win-combo-box)',
].join(',')

export function knownWinUIPage(loc) {
  return loc.hostname === 'furry-xiyi.github.io' &&
    /^\/WinUIonWeb-Gallery(?:\/|$)/i.test(loc.pathname)
}

function nativeUnder(node) {
  return node.matches(nativeControl) || !!node.querySelector(nativeControl)
}

// The extension renders in a separate shadow tree, so these queries see host
// components only. Latch once detected to avoid reapplying during SPA remounts.
export function watchNativeWinUI(doc, onDetected) {
  if (knownWinUIPage(doc.location) || doc.querySelector(optOut) || (doc.body && nativeUnder(doc.body))) return true
  const observer = new MutationObserver(changes => {
    const marker = changes.some(({type,target,addedNodes}) => {
      if (type === 'attributes') {
        if (target.matches(optOut)) return true
        if (!target.className?.includes?.('win-') && !target.hasAttribute('data-xaml-root')) return false
        return nativeUnder(target.closest('.win-theme-scope,[data-xaml-root],button.win-btn,a.win-hyperlink-button') || target)
      }
      return [...addedNodes].some(node=>node.nodeType===1 && (
        node.matches(optOut) || !!node.querySelector(optOut) ||
        nativeUnder(node.closest('button.win-btn,a.win-hyperlink-button,.win-textbox') || node)
      ))
    })
    if (!marker) return
    observer.disconnect()
    onDetected()
  })
  observer.observe(doc,{subtree:true,childList:true,attributes:true,attributeFilter:['class','name','content','data-xaml-root']})
  return false
}
