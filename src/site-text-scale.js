// Keep the native CSS pixel grid while allowing supported browsers to scale text.
export function supportsSiteTextScale(owner = window, ownExtensionPage = false) {
  const { protocol } = owner.location
  const browser = owner.navigator
  const platform = browser.userAgentData?.platform ?? browser.platform
  const version = Number(browser.userAgent.match(/(?:Chrome|Edg)\/(\d+)/)?.[1] ?? 0)
  return (/^https?:$/.test(protocol) || (ownExtensionPage && protocol==='chrome-extension:')) && /^win/i.test(platform) && version >= 147
}

export function createSiteTextScale(doc = document) {
  const selector = 'meta[name="text-scale" i]'
  let owned
  let observer
  let applied = false
  const sheet = new CSSStyleSheet()
  sheet.replaceSync('html { --wow-preferred-text-scale: env(preferred-text-scale, 1); }')
  function reconcile() {
    const existing = [...doc.head.querySelectorAll(selector)].some(node => node !== owned)
    if (!applied || existing) {
      owned?.remove()
      owned = undefined
    } else if (!owned?.isConnected) {
      owned = doc.createElement('meta')
      owned.name = 'text-scale'
      owned.content = 'scale'
      owned.setAttribute('data-wow-extension-text-scale','')
      doc.head.prepend(owned)
    }
    if (owned?.isConnected && !doc.adoptedStyleSheets.includes(sheet)) {
      doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet]
    } else if (!owned?.isConnected && doc.adoptedStyleSheets.includes(sheet)) {
      doc.adoptedStyleSheets = doc.adoptedStyleSheets.filter(item => item !== sheet)
    }
  }
  return {
    set(next) {
      if (applied === next) return
      applied = next
      if (applied) {
        observer = new MutationObserver(reconcile)
        observer.observe(doc.head, { childList:true, subtree:true, attributes:true, attributeFilter:['name'] })
      } else {
        observer?.disconnect()
        observer = undefined
      }
      reconcile()
    },
    get active() { return !!owned?.isConnected },
    get siteManaged() { return [...(doc.head?.querySelectorAll(selector) ?? [])].some(node => node !== owned) },
  }
}
