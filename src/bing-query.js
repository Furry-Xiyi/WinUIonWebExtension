import { createRenderer, h, Teleport, nodeOps, patchProp, ref, shallowRef } from 'vue'
import { AutoSuggestBox, Button, createI18n, i18nKey, registerWinUIComponents } from 'winuionweb'
import { xamlThemeKey } from 'winuionweb/runtime'

const imeAnchorStyles = new WeakMap()

function useSlottedImeAnchor(shadow) {
  for (const sheet of shadow.adoptedStyleSheets) {
    let projected = imeAnchorStyles.get(sheet)
    if (!projected) {
      const rule = [...sheet.cssRules].find(rule => rule.selectorText?.includes('.win-textbox-field.is-ime-anchor'))
      if (!rule) continue
      projected = new CSSStyleSheet()
      // The library's scoped selector cannot match Bing's slotted input.
      // Retarget its original declarations, including cascade priority over
      // Bing's own field styling, without recalculating the native caret.
      const declarations = [...rule.style].map(name=>name+':'+rule.style.getPropertyValue(name)+'!important').join(';')
      // Do not let Bing's full-height editor style center the invisible
      // composition line vertically; the stock bottom edge expects auto height.
      projected.replaceSync('slot::slotted(.is-ime-anchor){height:auto!important;'+declarations+'}')
      imeAnchorStyles.set(sheet,projected)
    }
    shadow.adoptedStyleSheets = [...shadow.adoptedStyleSheets,projected]
    return true
  }
  return false
}

// Project the site's actual field into the package AutoSuggestBox. Both Bing and the
// component receive the same trusted input, keyboard, selection and IME events.
// The browser keeps #sb_form_q in the form and in document.getElementById().
export function createBingQuery({makeScope, theme, portal}) {
  let active, dismissed
  const suggestions = shallowRef(null)
  const popupTarget = shallowRef(null)
  const isFooterAction = item => item.kind==='history' || item.kind==='report'
  const popupKeys = new Set(['ArrowDown', 'ArrowUp', 'Escape', 'Enter', 'Tab'])
  function applyOptionTemplate(vnode) {
    const label=vnode.el
    const option=label?.closest('.win-asb-item')
    if(!option)return
    const {kind,row,narrowRow,heading}=vnode.props
    option.dataset.wowBingSuggestionKind=kind
    option.style.setProperty('--wow-asb-row',row)
    option.style.setProperty('--wow-asb-narrow-row',narrowRow)
    const list=option.parentElement
    if(kind==='related')list.dataset.wowBingRelatedTitle=heading
  }
  const optionTemplate = item => h('span', {
    class:'win-asb-item-title',
    kind:item.kind, row:item.row, narrowRow:item.narrowRow, heading:item.heading,
    onVnodeMounted:applyOptionTemplate,onVnodeUpdated:applyOptionTemplate,
  }, item.label)

  function setSuggestions(model) {
    if (!active) return
    if (model && model === dismissed) return
    if (!model?.open || !model.items?.length) {
      dismissed = undefined
      suggestions.value = null
      return
    }
    if (suggestions.value !== model) suggestions.value = model
    if (active.popup?.isConnected) model.presented?.()
  }

  function commit(chosen) {
    if (!chosen) return
    dismissed = suggestions.value
    suggestions.value = null
    chosen.activate?.()
  }

  function dismiss() {
    const current = suggestions.value
    if (!current) return
    dismissed = current
    suggestions.value = null
    current.dismiss?.()
  }

  function restorePopupAria(state) {
    if (!state?.originalAria) return
    for (const [name, value] of state.originalAria) {
      if (value == null) state.input.removeAttribute(name)
      else state.input.setAttribute(name,value)
    }
    state.originalAria = undefined
  }

  function updatePopupAria(state) {
    const popup = state.popup
    if (!popup?.isConnected || !popup.id || !suggestions.value) return
    state.originalAria ??= new Map(['aria-controls','aria-expanded','aria-activedescendant'].map(name=>[name,state.input.getAttribute(name)]))
    const list=popup.querySelector('.win-asb-results')
    if(list && list.getAttribute('role')!=='listbox'){
      popup.removeAttribute('role')
      list.id=popup.id+'-options'
      list.setAttribute('role','listbox')
    }
    state.input.setAttribute('aria-controls',list?.id || popup.id)
    state.input.setAttribute('aria-expanded','true')
    const option = popup.querySelector('.win-asb-item.is-highlighted')
    if (option?.id) state.input.setAttribute('aria-activedescendant',option.id)
    else state.input.removeAttribute('aria-activedescendant')
  }

  function reset() {
    if (!active) return
    const {host, input, app, listeners, hadImeAnchor} = active
    active.size.disconnect()
    active.events.abort()
    active.popupObserver?.disconnect()
    restorePopupAria(active)
    suggestions.value = null
    dismissed = undefined
    active = undefined
    popupTarget.value = null
    app.unmount()
    input.classList.toggle('is-ime-anchor',hadImeAnchor)
    for (const [key, value] of listeners) patchProp(input, key, value, null)
    if (input.parentNode === host && host.parentNode) move(host.parentNode, input, host)
    host.remove()
  }

  function move(parent, input, before) {
    if (parent.moveBefore && parent.isConnected && input.isConnected) {
      parent.moveBefore(input, before)
      return
    }
    const focus = document.activeElement === input
    const start = input.selectionStart, end = input.selectionEnd
    parent.insertBefore(input, before)
    if (focus) {
      input.focus({preventScroll:true})
      if (start != null) input.setSelectionRange(start, end)
    }
  }

  function sync(row) {
    const input = row?.querySelector('input#sb_form_q[name="q"],textarea#sb_form_q[name="q"]')
    if (active && (active.input !== input || input?.parentNode !== active.host || !active.host.isConnected)) reset()
    if (active) {
      if (active.mount.className !== makeClass()) active.mount.className = makeClass()
      refresh()
      return
    }
    if (!input || input.hasAttribute('slot') || input.disabled || input.readOnly ||
        !input.getClientRects().length || input.form?.querySelector('input[type=password]')) return
    const {host,shadow,mount} = makeScope()
    const projectImeAnchor = useSlottedImeAnchor(shadow)
    const hadImeAnchor = input.classList.contains('is-ime-anchor')
    host.setAttribute('data-wow-bing-query','')
    input.before(host)
    move(host, input, null)
    const slot = document.createElement('slot')
    const listeners = new Map()
    const value = ref(input.value)
    const events = new AbortController()
    let stockKeyDown
    let boxApi
    let pointerOutside=false
    window.addEventListener('pointerdown',event=>{
      const popup=active?.popup
      pointerOutside=!!popup && !event.composedPath().includes(popup) && event.target!==input
      queueMicrotask(()=>{pointerOutside=false})
    },{capture:true,signal:events.signal})
    // Moving focus from the input into its own footer is not an outside blur.
    for(const name of ['blur','focusout']) window.addEventListener(name,event=>{
      if(event.target===input && active?.movingToFooter)event.stopImmediatePropagation()
    },{capture:true,signal:events.signal})
    window.addEventListener('keydown',event=>{
      if (event.target !== input) return
      if (!popupKeys.has(event.key) || event.isComposing || event.keyCode === 229 || active?.composing) return
      const popup = active?.popup
      if (!popup?.isConnected || !suggestions.value || !stockKeyDown) return
      if(event.key==='Tab' && !event.shiftKey){
        const first=popup.querySelector('.wow-bing-asb-footer button:not(:disabled)')
        if(first){
          event.preventDefault()
          event.stopImmediatePropagation()
          active.movingToFooter=true
          try {first.focus({preventScroll:true})}
          finally {active.movingToFooter=false}
          return
        }
      }
      // An unselected Enter still follows Bing's ordinary form path.
      if (event.key === 'Enter' && !popup.querySelector('.win-asb-item.is-highlighted')) return
      stockKeyDown(event)
      if (event.defaultPrevented) event.stopImmediatePropagation()
    },{capture:true,signal:events.signal})
    // Only this AutoSuggestBox uses the adapter. Retain all native attributes (ARIA
    // links to suggestions, autocomplete, name etc). Vue owns its listeners.
    const renderer = createRenderer({
      ...nodeOps,
      querySelector: selector => selector === 'body' ? portal().mount : portal().shadow.querySelector(selector),
      createElement(tag, ns, is, props) {
        if ((tag === 'input' || tag === 'textarea') && String(props?.class).includes('win-textbox-field')) return input
        const node = nodeOps.createElement(tag, ns, is, props)
        if (tag === 'div' && String(props?.class).split(' ').includes('win-asb-popup')) {
          const state = active
          node.setAttribute('data-wow-bing-query-popup','')
          // The popup is teleported to the extension shadow root. Do not let
          // the retargeted pointerdown appear outside at document level.
          node.addEventListener('pointerdown',event=>event.stopPropagation())
          state.popupObserver?.disconnect()
          state.popup = node
          state.popupObserver = new MutationObserver(()=>updatePopupAria(state))
          state.popupObserver.observe(node,{subtree:true,childList:true,attributes:true,attributeFilter:['id','aria-selected']})
          queueMicrotask(()=>{
            updatePopupAria(state)
            if (active===state && state.popup?.isConnected) {
              popupTarget.value=state.popup
              suggestions.value?.presented?.()
            }
          })
        }
        if (tag === 'div' && String(props?.class).split(' ').some(name=>name==='win-textbox' || name==='win-auto-suggest-box')) {
          // The package's outside-click handler uses contains(). A slot's
          // assigned input belongs to the composed tree, outside the shadow DOM.
          node.contains = child => child === input || Node.prototype.contains.call(node,child)
        }
        return node
      },
      patchProp(el, key, old, next, ...args) {
        if (el === input) {
          if (key === 'class' && projectImeAnchor) {
            input.classList.toggle('is-ime-anchor',hadImeAnchor || String(next).split(/\s+/).includes('is-ime-anchor'))
            return
          }
          if (!/^on[A-Z]/.test(key)) return
          // Install the built-in handler only when the stock list owns the key.
          if (key === 'onKeydown') { stockKeyDown = next; return }
          if (key==='onBlur' && next) {
            const original=next
            next=event=>{if(!active?.movingToFooter && !active?.popup?.querySelector('.wow-bing-asb-footer')?.contains(event.relatedTarget)) original(event)}
            old=listeners.get(key) ?? old
          }
          listeners.set(key,next)
        }
        patchProp(el,key,old,next,...args)
      },
      setScopeId(el, id) { if (el !== input) nodeOps.setScopeId(el,id) },
      insert(el, parent, before) { nodeOps.insert(el === input ? slot : el, parent, before) },
      remove(el) {
        if (active?.popup === el) {
          active.popupObserver?.disconnect()
          restorePopupAria(active)
          active.popup = undefined
          if(popupTarget.value===el)popupTarget.value=null
        }
        nodeOps.remove(el === input ? slot : el)
      },
    })
    const app = renderer.createApp({
      render: () => [
        h(AutoSuggestBox, {
        ref:api=>{boxApi=api},
        Text:value.value, ItemsSource:(suggestions.value?.items ?? []).filter(item=>!isFooterAction(item)),
        ItemTemplate:optionTemplate, DisplayMemberPath:'label', TextMemberPath:'label',
        IsSuggestionListOpen:!!suggestions.value, UpdateTextOnSelect:false,
        // Bing still owns the adjacent submit button and the actual query text.
        'onUpdate:Text':text => { if (text === input.value) value.value = text },
        'onUpdate:IsSuggestionListOpen':open => {
          if(open || !suggestions.value)return
          const popup=active?.popup
          const footer=popup?.querySelector('.wow-bing-asb-footer')
          if(!pointerOutside && (active?.movingToFooter || footer?.contains(popup.getRootNode().activeElement)) && boxApi){
            boxApi.IsSuggestionListOpen=true
            return
          }
          dismiss()
        },
        onQuerySubmitted:(_, {ChosenSuggestion})=>commit(ChosenSuggestion),
        }),
        popupTarget.value && suggestions.value && h(Teleport,{to:popupTarget.value}, [
          h('div',{
            class:'wow-bing-asb-footer', role:'group',
            onPointerdown:event=>{if(event.pointerType!=='touch')event.preventDefault();event.stopPropagation()},
            onKeydown:event=>{
              const first=event.currentTarget.querySelector('button:not(:disabled)')
              if(event.key==='Escape' || event.key==='Tab' && event.shiftKey && event.target===first){
                event.preventDefault()
                event.stopPropagation()
                input.focus({preventScroll:true})
                if(event.key==='Escape')dismiss()
              }
            },
            onFocusout:event=>{
              if(event.relatedTarget!==input && !event.currentTarget.contains(event.relatedTarget))dismiss()
            },
          },suggestions.value.items.filter(isFooterAction).map(item=>h(Button,{
            key:item.kind, class:'wow-bing-asb-'+item.kind, Style:'SubtleButtonStyle', Content:item.label,
            onClick:()=>{if(document.activeElement!==input)input.focus({preventScroll:true});commit(item)},
          }))),
        ]),
      ],
    })
    // Keep one AutoSuggestBox frame around the text and all of Bing's actions. The
    // editable slot ends where the live flex layout starts the button strip.
    const size = new ResizeObserver(([entry]) => {
      if (entry) host.style.setProperty('--wow-query-width', Math.max(0,entry.contentRect.width-2)+'px')
    })
    size.observe(host)
    active = {host,mount,input,value,app,listeners,size,events,hadImeAnchor,composing:false}
    input.addEventListener('compositionstart',()=>{active.composing=true},{signal:events.signal})
    input.addEventListener('compositionend',()=>{active.composing=false},{signal:events.signal})
    registerWinUIComponents(app)
    app.provide(xamlThemeKey, theme).provide('winuiTheme', theme)
      .provide(i18nKey,createI18n(input.closest('[lang]')?.lang || document.documentElement.lang || navigator.language)).mount(mount)
    // Leave the original usable if a future package changes its field template.
    if (!slot.isConnected) reset()
    else if (document.activeElement === input) listeners.get('onFocus')?.(new FocusEvent('focus'))
  }
  function makeClass() { return 'wow-bridge-scope win-theme-scope theme-' + theme.value }
  function refresh() {
    // Bing may change the value directly, e.g. after selecting a suggestion.
    if (active && !active.composing && active.value.value !== active.input.value) active.value.value = active.input.value
  }
  return {sync,reset,refresh,setSuggestions}
}
