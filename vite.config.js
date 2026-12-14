import { defineConfig } from 'vite'
export default defineConfig({
  publicDir: 'public',

  plugins: [{
    name: 'isolate-site-context-menu',
    enforce: 'pre',
    transform(code, id) {

      if (/\/winuionweb\/dist-lib\/runtime-[^/]+\.js$/.test(id.replaceAll('\\', '/')) && code.includes('winui-animated-icon-state-changed')) {
        // Animate inside each shadow tree. The library's document listener cannot see its non-composed event.
        const listener = /(\b\w+)\.ownerDocument\.(addEventListener|removeEventListener)\(au, e, !0\)/g
        const matches = [...code.matchAll(listener)]
        if (matches.length !== 2) throw new Error('Review AnimatedIcon shadow-root routing for this dependency version')
        const bridge = `
        const wowExtensionOverlay = () => document.querySelector('[data-wow-bridge-overlay]')?.shadowRoot;
const wowExtensionQueryAll = selector => {
  const items = document.querySelectorAll(selector), shadow = wowExtensionOverlay();
  return shadow ? [...items, ...shadow.querySelectorAll(selector)] : items;
};
const wowExtensionTarget = event => {
          const target = event?.target;
          if (target?.hasAttribute?.('data-wow-bridge-overlay')) {
            const inner = event.composedPath?.()[0];
            if (inner?.closest?.('.win-media-volume-panel,.win-tooltip')) return inner;
          }
          return target?.hasAttribute?.('data-wow-bridge-shell') ? event.composedPath?.()[0] ?? target : target;
        };
        const wowExtensionFocus = () => {
          let node = document.activeElement;
          while (node?.hasAttribute?.('data-wow-bridge-shell') && node.shadowRoot?.activeElement) node = node.shadowRoot.activeElement;
          return node;
        };
const wowMediaButtonHit = (button, x, y) => {
  const hit = document.elementFromPoint(x, y);
  if (!button?.closest('.win-media-player-element,.win-media-volume-panel')) return hit;
  const root = button.getRootNode();
  // At document level, a click inside our player is retargeted to its host.
  // Keep the original obscured-control guard when anything else is on top.
  return hit === root.host ? root.elementFromPoint(x, y) : hit;
};
const wowLocalDemoMedia = video => location.protocol === 'chrome-extension:' &&
  video?.getRootNode()?.host?.hasAttribute('data-wow-bridge-shell') &&
  /^(?:data:|blob:|chrome-extension:)/.test(video.currentSrc || video.src);
const wowMediaTooltipRoots = doc => [
  ...doc.querySelectorAll('[data-wow-site-kind="demo-media"],[data-wow-bridge-overlay]')
].map(host=>host.shadowRoot).filter(Boolean);
const wowTooltipListeners = new WeakMap();
const wowListenMediaTooltip = (doc, type, handler, add) => {
  if (add) {
    const roots = wowMediaTooltipRoots(doc);
    const targets = type === 'keydown' || type === 'pointermove' ? [doc] : roots;
    wowTooltipListeners.set(handler, new Map(wowTooltipListeners.get(handler)).set(type, targets));
    for (const target of targets) target.addEventListener(type, handler, true);
  } else {
    const events = wowTooltipListeners.get(handler);
    for (const target of events?.get(type) ?? []) target.removeEventListener(type, handler, true);
    events?.delete(type);
  }
};
        `
        // Only opted-in site subitems ask their owning web menu to open/close.
        // Fail closed on dependency layout changes; other WinUI subitems are unmodified.
        const submenuOpen = /(\w+\.value && \w+ && \w+\.value && \(\w+\(\), \w+\?\.CloseSiblings\(\w+\), )await (\w+)\.value\?\.ShowAt\((\w+)\.value, \{\s*Placement: "Right",\s*AllowFocusOnInteraction: \w+\s*\}\)\);/
        const submenuOwner = /(Options: \(\) => )(\w+\?\.Options\(\) \?\? \{\}),(\s*Raise: \((\w+)\) => \{\s*\4 === "Opened" && \(\w+\.value = !0\), \(\4 === "Closing" \|\| \4 === "Closed"\) && \(\w+\.value = !1\);)/
        if ([...code.matchAll(new RegExp(submenuOpen,'g'))].length!==1 || [...code.matchAll(new RegExp(submenuOwner,'g'))].length!==1) throw new Error('Review the pinned MenuFlyoutSubItem bridge')
        code=code.replace(submenuOpen, (_all, start, flyout, anchor)=> {
          const tail=_all.slice(start.length)
          return start+'r.onWowSubmenuOpening?.(() => '+flyout+'.value?.Hide(false), '+anchor+'.value) !== false && '+tail
        }).replace(submenuOwner, (_all, start, base, raise, event) =>
          start+'({...('+base+'), ...(r.wowSubmenuStyle ? {PresenterStyle:r.wowSubmenuStyle()} : {})}),'+raise+
            ' if ('+event+' === "Closing") r.onWowSubmenuClosing?.();')

        // Popup targets can live in our Shadow DOM. The package's document theme
        // observer cannot see their scope change, so prefer our reactive theme.
        const popupTheme = /\b(\w+) \? (\w+) \?\? (\w+)\.value : \3\.value \?\? \2\b/g
        if ([...code.matchAll(popupTheme)].length !== 1) throw new Error('Review the pinned WinUI popup theme resolver')
        const appBarHit = /document\.elementFromPoint\((\w+)\.clientX, \1\.clientY\)(;\s*(?:if \(!\w+ \|\| !|[^\n]+?!!)(\w+)\.value\??\.contains\()/g
        if ([...code.matchAll(appBarHit)].length!==2) throw new Error('Review the pinned MediaPlayer AppBarButton hit test')
        // The demo ships offline media, not a URL the receiver can fetch.
        // Keep normal RemotePlayback intact; do not request new site permissions.
        const castGate = /(if \(\w+\?\.features\?\.\(\)\.includes\("remote-playback"\)[^\n]*\) )(\w+)( = "text\.casting-permission-denied";)/
        const castVideo = /let \w+ = (\w+)\.remote;\s*if \(\w+\?\.prompt\) try/
        const videoName = code.match(castVideo)?.[1]
        if (!castGate.test(code) || !videoName) throw new Error('Review the pinned MediaPlayer remote playback handler')
        code = code.replace(castGate, 'if (wowLocalDemoMedia('+videoName+')) $2 = "text.wow-local-demo-cast"; else $&')
          .replace('"text.casting-permission-denied": "Casting permission was denied.",', '"text.wow-local-demo-cast": "This offline sample plays locally only. Try casting a supported online video from a regular browser tab.", $&')
          .replace(/"text\.casting-permission-denied": "投放权限被拒绝。",/, '"text.wow-local-demo-cast": "这是离线示例，只能本地播放。请在普通网页中用支持投放的在线视频测试。", $&')
        // Moving between siblings in a shadow tree never reaches the document's
        // pointerover/out listeners. Keep the stock service and listen where the
        // buttons actually live, including the volume Flyout's overlay.
        const tipListeners = /(for \(let \[(\w+), (\w+)\] of Object\.entries\(\w+\)\)) (\w+)\.(add|remove)EventListener\(\2, \3, !0\);(?=\s*\w+\.(?:add|remove)EventListener\("blur",)/
        if ([...code.matchAll(new RegExp(tipListeners,'g'))].length!==2) throw new Error('Review the pinned ToolTipService listeners')
        code = code.replace(new RegExp(tipListeners,'g'),(_all,loop,type,handler,doc,method)=>loop+' wowListenMediaTooltip('+doc+', '+type+', '+handler+', '+(method==='add')+');')
        return bridge + code.replace(popupTheme, '$2 ?? $3.value').replace(listener, '$1.getRootNode().$2(au, e, !0)')
          .replace(appBarHit, 'wowMediaButtonHit($3.value, $1.clientX, $1.clientY)$2')
          .replace(/\bdocument\.activeElement\b/g, 'wowExtensionFocus()')
          .replace(/\bdocument\.body\.appendChild\(/g, '(wowExtensionOverlay()?.firstElementChild ?? document.body).appendChild(')
          .replace(/\bdocument\.querySelectorAll\(/g, 'wowExtensionQueryAll(')
          .replace(/\b(\w+)\.fullscreenElement\s*\|\|\s*\1\.body\b/g, '(wowExtensionOverlay()?.firstElementChild ?? ($1.fullscreenElement || $1.body))')
          .replace(/(?<![\w$.])([A-Za-z_$][\w$]*)\.target\b(?!\s*=(?!=|>))/g, 'wowExtensionTarget($1)')
      }
      if (!id.replaceAll('\\', '/').endsWith('/winuionweb/dist-lib/index.js')) return
      // Keep control-level menus, but do not install the library's unrelated whole-document fallback.
      const bootstrap = /(\w+)\(\), (\w+) \|\| typeof document > "u" \|\| \(\2 = !0, document\.addEventListener\("contextmenu", \(e\) => \{\s*\w+\(e\);\s*\}\)\);/
      if (!bootstrap.test(code)) throw new Error('Review the pinned WinUI on Web context-menu bootstrap before updating the dependency')
      return code.replace(bootstrap, '$1();')
    },
  }],
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  build: {
    target: 'chrome109',
    assetsInlineLimit: 20000,
    lib: { entry: 'src/extension.js', name: 'WoWControlReplacer', formats: ['iife'], fileName: () => 'extension.js' },
    rolldownOptions: {
      output: {
        codeSplitting: false,
        // Stop before the bundle initializes in third-party or sandboxed frames.
        banner: `(()=>{if(window!==window.top){try{if(window.parent!==window.top||
          window.parent.location.origin!==location.origin||!window.parent.document.body||
          !window.frameElement?.matches('iframe:not([sandbox])'))return}catch{return}}`,
        footer: '})();',
      },
    },
  },
})
