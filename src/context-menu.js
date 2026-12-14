import { h, nextTick, shallowRef } from 'vue'
import { ContentDialog, InfoBar, MenuFlyout } from 'winuionweb'
import qrcode from 'qrcode-generator'
import { MenuFlyoutItem, MenuFlyoutSeparator } from 'winuionweb/runtime'

// Editing controls, links, media and existing menus retain their target-specific actions.
const nativeTargets = [
  'input:not([type=button],[type=submit],[type=reset]), textarea, select', 'a[href]:not([role=button])', 'area[href]', 'video', 'audio',
  'canvas', 'object', 'embed', 'iframe', 'dialog', '[inert]', '[contenteditable]:not([contenteditable="false"])',
  '[role=link]', '[role=textbox]', '[role=menu]', '[role=menuitem]', '[role=scrollbar]',
  '.win-menu-flyout-dismiss-layer', '.win-commandbar-flyout', '.wow-bing-account-flow',
].join(',')

const buttonTarget = 'button, [role=button], input[type=button], input[type=submit], input[type=reset]'

// Request a single frame via the browser's own chooser. The extension never needs
// host-wide capture permission. Keep the video track and the PNG off the page DOM.
async function captureFrame(signal) {
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: { displaySurface: 'browser' }, audio: false, preferCurrentTab: true,
  })
  const stop = () => stream.getTracks().forEach(track => track.stop())
  let frame
  try {
    signal.throwIfAborted()
    signal.addEventListener('abort', stop, {once:true})
    window.addEventListener('pagehide', stop, {once:true})
    frame = await new ImageCapture(stream.getVideoTracks()[0]).grabFrame()
  } finally {
    stop()
    window.removeEventListener('pagehide', stop)
    signal.removeEventListener('abort', stop)
  }
  try {
    signal.throwIfAborted()
    const canvas = new OffscreenCanvas(frame.width, frame.height)
    canvas.getContext('2d').drawImage(frame, 0, 0)
    const png = await canvas.convertToBlob({type:'image/png'})
    signal.throwIfAborted()
    const link = document.createElement('a')
    const url = URL.createObjectURL(png)
    link.href = url
    link.download = 'Screenshot-'+Date.now()+'.png'
    try { link.click() } finally { setTimeout(() => URL.revokeObjectURL(url), 30000) }
  } finally {
    frame.close()
  }
}

export function createPageMenu({ zh, onSave, onSource, onQr, onCapture, onError }) {
  const t = (cn,en) => (typeof zh==='function'?zh():zh) ? cn : en
  const flyout = shallowRef(null)
  const entries = shallowRef([])
  const notice = shallowRef('')
  const qrDialog=shallowRef(null)
  const qrRoot=shallowRef(null)
  const qrImage=shallowRef(null)
  let request = 0, noticeTimer, capture, activation, afterDismiss

  // MenuFlyoutItem raises Click without the underlying DOM event. Only accept
  // actions during dispatch of a real click or keyboard invocation on this item.
  function remember(event) { activation = event }
  function listen() {
    window.addEventListener('click', remember, true)
    window.addEventListener('keyup', remember, true)
  }
  function closed() {
    window.removeEventListener('click', remember, true)
    window.removeEventListener('keyup', remember, true)
    activation = null
    const action = afterDismiss
    afterDismiss = null
    action?.()
  }
  function reset() {
    ++request
    afterDismiss = null
    closed()
    capture?.abort()
    clearTimeout(noticeTimer)
    notice.value = ''
    entries.value = []
    flyout.value?.Hide(false)
    qrDialog.value?.Hide()
  }
  function failed(error, label) {
    if (error?.name === 'AbortError') return
    if (onError) return onError(error, label)
    notice.value = label.replace(/…$/, '') + t('未完成。按住 Shift 再右键可打开浏览器菜单。', ' failed. Shift + right-click opens the browser menu.')
    clearTimeout(noticeTimer)
    noticeTimer = setTimeout(() => { notice.value = '' }, 6000)
  }
  async function takeScreenshot() {
    if (capture || !navigator.userActivation?.isActive) return
    capture = new AbortController()
    try { await captureFrame(capture.signal) }
    finally { capture = null }
  }
  async function showQr() {
    // Encode locally; the current tab's address never leaves the browser.
    const url=new URL(location.href)
    if(!/^https?:$/.test(url.protocol))return
    const code=qrcode(0,'M')
    code.addData(url.href,'Byte')
    code.make()
    const size=code.getModuleCount()
    let path=''
    for(let y=0;y<size;y++)for(let x=0;x<size;x++)if(code.isDark(y,x)) path+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'
    qrImage.value={size:size+8,path}
    await nextTick()
    await qrDialog.value?.ShowAsync()
    qrImage.value=null
  }
  function commands() {
    const items = []
    const add = (label, icon, shortcut, action, enabled = true, defer = false) => {
      if (action || !enabled) items.push({label, icon, shortcut, action, enabled, defer})
    }
    const separator = () => items.push(null)
    // The Navigation API can only see same-origin entries. For opaque history
    // keep native back/forward available instead of ruling out a previous site.
    const nav = window.navigation
    const knownHistory = nav && nav.entries().length === history.length
    add(t('返回','Back'), 'Back', 'Alt + ←', () => history.back(), knownHistory ? nav.canGoBack : history.length > 1)
    add(t('前进','Forward'), 'Forward', 'Alt + →', () => history.forward(), knownHistory ? nav.canGoForward : history.length > 1)
    add(t('刷新','Reload'), 'Refresh', 'Ctrl + R', () => location.reload())
    separator()
    add(t('另存为 HTML 快照…','Save HTML snapshot…'), 'Save', 'Ctrl + S', onSave, true, true)
    add(t('打印…','Print…'), 'Print', 'Ctrl + P', () => window.print(), true, true)
    add(t('为此页面创建 QR 代码','Create QR code for this page'), {Glyph:'\uED14'}, '', onQr||showQr)
    if (navigator.share && /^https?:$/.test(location.protocol)) {
      add(t('分享…','Share…'), 'Share', '', () => navigator.share({title:document.title, url:location.href}))
    }
    const canCapture = navigator.mediaDevices?.getDisplayMedia && typeof ImageCapture === 'function' && typeof OffscreenCanvas === 'function'
    add(t('截图…','Take screenshot…'), 'Camera', '', onCapture || (canCapture && takeScreenshot), !capture)
    if (onSource) {
      separator()
      add(t('查看网页源代码','View page source'), 'Document', 'Ctrl + U', onSource)
    }
    separator()
    add(t('浏览器原菜单：翻译、检查等','Browser menu: translate, inspect and more'), 'Help', t('Shift + 右键','Shift + right-click'), null, false)
    return items
  }
  function show(event, buttonsOnly = false) {
    if (!event.cancelable || event.defaultPrevented || event.shiftKey || !flyout.value || afterDismiss) return
    const path = event.composedPath()
    const elements = path.filter(node => node instanceof Element)
    const button = elements.find(node => node.matches(buttonTarget))
    if (buttonsOnly && !button) return
    if (elements.some(node => node.matches(nativeTargets))) return
    if (!button && (elements.some(node => node.matches('img,picture')) || document.getSelection()?.toString())) return
    const target = button ?? elements.find(node => node instanceof HTMLElement)
    if (!target || target.closest('form')?.querySelector('input[type=password],input[autocomplete^="cc-"],input[autocomplete=one-time-code]')) return
    const point = event.button === 2 || event.clientX || event.clientY
      ? {X:event.clientX, Y:event.clientY}
      : {X:target.getBoundingClientRect().left, Y:target.getBoundingClientRect().bottom}
    const id = ++request
    entries.value = commands()
    event.preventDefault()
    if (buttonsOnly) event.stopPropagation()
    nextTick(() => {
      if (request !== id || !target.isConnected || !flyout.value) return
      listen()
      flyout.value.ShowAt(target, {ContextPoint:point})
    })
  }
  function item(entry, index) {
    if (!entry) return h(MenuFlyoutSeparator, {key:index})
    return h(MenuFlyoutItem, {
      key:entry.label, Text:entry.label, Icon:entry.icon, IsEnabled:entry.enabled,
      KeyboardAcceleratorTextOverride:entry.shortcut,
      onClick(sender) {
        const input = activation
        activation = null
        if (!entry.enabled || !input?.isTrusted || input.eventPhase === Event.NONE ||
            !input.composedPath().includes(sender.Element)) return
        const run = async () => {
          try { await entry.action() }
          catch (error) { failed(error, entry.label) }
        }
        // Print and save only after the flyout has left the page.
        if (entry.defer) afterDismiss = run
        else void run()
      },
    })
  }
  function render() {
    return [
      h(MenuFlyout, {ref:flyout, onClosed:closed}, {default:() => entries.value.map(item)}),
      h('div',{ref:qrRoot,'aria-hidden':'true',style:{position:'fixed',inset:'0',pointerEvents:'none',visibility:'hidden'}}),
      h(ContentDialog,{ref:qrDialog,XamlRoot:qrRoot.value,Title:t('此页面的 QR 代码','QR code for this page'),CloseButtonText:t('关闭','Close')},
        {default:()=>qrImage.value ? h('svg',{class:'wow-page-qr',role:'img','aria-label':t('此页面的 QR 代码','QR code for this page'),
          viewBox:'0 0 '+qrImage.value.size+' '+qrImage.value.size,'shape-rendering':'crispEdges',
          style:{display:'block',width:'240px',maxWidth:'100%',height:'auto',margin:'auto'}},[
            h('rect',{x:0,y:0,width:qrImage.value.size,height:qrImage.value.size,fill:'#fff'}),
            h('path',{d:qrImage.value.path,fill:'#000'}),
          ]) : null}),
      notice.value && h(InfoBar, {
        IsOpen:true, Severity:'Warning', Message:notice.value, onClosed:() => { notice.value = '' },
        style:{position:'fixed', zIndex:2147483647, inset:'auto 16px 16px auto', maxWidth:'min(420px, 90vw)'},
      }),
    ]
  }
  return {show, reset, render}
}
