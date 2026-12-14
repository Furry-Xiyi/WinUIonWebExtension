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
          return target?.hasAttribute?.('data-wow-bridge-shell') ? event.composedPath?.()[0] ?? target : target;
        };
        const wowExtensionFocus = () => {
          let node = document.activeElement;
          while (node?.hasAttribute?.('data-wow-bridge-shell') && node.shadowRoot?.activeElement) node = node.shadowRoot.activeElement;
          return node;
        };
        `
        return bridge + code.replace(listener, '$1.getRootNode().$2(au, e, !0)')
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
    rolldownOptions: { output: { codeSplitting: false } },
  },
})