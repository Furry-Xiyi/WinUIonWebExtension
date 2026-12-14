import { createRenderer, h, nodeOps, patchProp } from 'vue'
import { AutoSuggestBox, TextBox, createI18n, i18nKey, registerWinUIComponents } from 'winuionweb'
import { xamlThemeKey } from 'winuionweb/runtime'
import { nativeFieldInsets, nativeSiteTextField } from './site-controls.js'

const source='input:not([type=hidden]),textarea,div[contenteditable],span[contenteditable],p[contenteditable]'
const attr='data-wow-field-root'
const rowAttr='data-wow-field-row'
const editorAttr='data-wow-field-editor'
const roots=new WeakSet()
const decorations='button,[role=button][tabindex],svg,img[alt=""],[aria-hidden=true]'
const region='[aria-live][aria-atomic],[role=status],[role=alert]'
const blocked='[hidden],[inert],[aria-hidden=true],[contenteditable],[role=grid],[role=tree],[role=menu],[role=listbox],.win-theme-scope,[data-xaml-root],.ProseMirror,[data-lexical-editor],[data-slate-editor]'
const privateField='input[type=password],input[autocomplete*=password],input[autocomplete~=username],input[autocomplete~=one-time-code],input[autocomplete^=cc-]'
const isSearch=input=>input.type==='search'||input.getAttribute('role')==='searchbox'||
  input.getAttribute('role')==='combobox'||input.matches('[enterkeyhint=search],[inputmode=search]')

const richHost='[data-slate-editor],[data-lexical-editor],.ProseMirror,.tiptap,.ck-editor,.ql-editor,.tox,.CodeMirror,.cm-editor,.monaco-editor'
function editableField(node){
  if(!(node instanceof HTMLElement)||!node.matches('div[contenteditable],span[contenteditable],p[contenteditable]')||
      !node.isContentEditable||node.closest(richHost)||node.parentElement?.isContentEditable||node.assignedSlot||
      node.matches('[aria-readonly=true],[aria-disabled=true],[aria-haspopup],[aria-expanded],[aria-controls],[aria-owns],[aria-autocomplete]:not([aria-autocomplete=none])'))return false
  const role=node.getAttribute('role')
  if(role&&role!=='textbox')return false
  // Without a role, require a deliberate author keyboard entry point and
  // initially simple content. Native editing stays in this same DOM node.
  return role==='textbox'||node.getAttribute('contenteditable')==='plaintext-only'||
    (node.matches('[tabindex="0"],[accesskey]')&&[...node.children].every(child=>child.localName==='br'))
}
const supportedField=node=>nativeSiteTextField(node)||editableField(node)
function hasText(node) {
  return [...node.childNodes].some(child=>child.nodeType===Node.TEXT_NODE && child.data.trim())
}
function ornament(node,depth=0) {
  if (node.matches(decorations)) return true
  if (depth>=3) return false
  if (node.matches('slot')) {
    const assigned=node.assignedElements({flatten:true})
    return !hasText(node)&&assigned.length<=4&&[...node.children,...assigned].every(child=>ornament(child,depth+1))
  }
  if (node.localName.includes('-')) {
    const tree=node.shadowRoot
    // A labeled or explicitly button-like Web Component is allowed as a
    // projected peer, not reimplemented. It cannot contain another editor.
    return !node.querySelector(source)&&!tree?.querySelector(source)&&(
      node.hasAttribute('aria-label')||node.hasAttribute('icon-only')||
      !!tree?.querySelector('button,[role=button],svg'))
  }
  return node.matches('span,i,div')&&!hasText(node)&&node.children.length>=1&&node.children.length<=4&&
    [...node.children].every(child=>ornament(child,depth+1))
}
const command='button,input[type=button],input[type=submit],a[href],[role=button],[role=checkbox],[role=switch],[tabindex="0"]'
const separateArea='[role=listbox],[role=menu],[role=dialog],[role=navigation],nav,article,section,h1,h2,h3'
function rendered(node) {
  const r=node.getBoundingClientRect(),css=getComputedStyle(node)
  return r.width>2&&r.height>2&&css.display!=='none'&&css.visibility==='visible'
}
function framePseudo(node,pseudo) {
  const css=getComputedStyle(node,pseudo), box=node.getBoundingClientRect()
  if(!['""',"''"].includes(css.content)||css.position!=='absolute'||box.width<40||box.height<14)return false
  const span=parseFloat(css.width)>=box.width*.85&&parseFloat(css.height)>=box.height*.72
  const inset=['top','right','bottom','left'].every(side=>Number.isFinite(parseFloat(css[side]))&&Math.abs(parseFloat(css[side]))<7)
  return (span||inset)&&(parseFloat(css.borderTopWidth)>0||css.borderImageSource!=='none'||css.boxShadow!=='none'||css.backgroundImage!=='none')
}
function framed(node) {
  const css=getComputedStyle(node)
  return (['Top','Right','Bottom','Left'].filter(side=>parseFloat(css['border'+side+'Width'])>0&&
    css['border'+side+'Style']!=='none').length>=3)||
    css.borderImageSource!=='none'||css.boxShadow!=='none'||
    !!parseFloat(css.borderTopLeftRadius)&&css.backgroundImage!=='none'||
    framePseudo(node,'::before')||framePseudo(node,'::after')
}
function fittedFrame(inside,outside) {
  const a=inside.getBoundingClientRect(),b=outside.getBoundingClientRect()
  return b.width>=a.width-3&&b.width<=a.width+56&&b.height>=a.height-3&&b.height<=a.height+32&&
    b.left<=a.left+4&&b.right+4>=a.right&&b.top<=a.top+4&&b.bottom+4>=a.bottom
}
function stackChoice(editor) {
  if(editor.localName!=='textarea'&&!editor.isContentEditable&&!isSearch(editor))return null
  const base=editor.getBoundingClientRect()
  if(base.width<120||base.height<15)return null
  let surface
  for(let node=editor.parentElement,depth=0;node?.matches('div')&&depth<4;node=node.parentElement,depth++){
    if(node.shadowRoot&&!roots.has(node)||node.querySelector(separateArea))break
    const fields=[...node.querySelectorAll(source)].filter(e=>e===editor||supportedField(e)&&rendered(e))
    if(fields.length!==1||fields[0]!==editor)break
    const box=node.getBoundingClientRect()
    if(box.height>Math.max(225,base.height+110)||box.width>base.width+115||box.width<base.width-4)continue
    const actions=[...node.querySelectorAll(command)].filter(e=>e!==editor&&!editor.contains(e)&&rendered(e))
    if(!actions.length||actions.length>10)continue
    const bottom=actions.filter(action=>{
      const r=action.getBoundingClientRect()
      return r.top>=base.bottom-6&&r.bottom<=box.bottom+2&&r.left>=box.left-3&&r.right<=box.right+3
    })
    if(bottom.length!==actions.length)continue
    if(box.height<base.height+16)continue
    surface=node
    break
  }
  if(!surface)return null
  let host=surface
  const shell=surface.parentElement
  if (shell?.matches('div')&&shell.children.length<=5&&framed(shell)&&typeof HTMLSlotElement.prototype.assign==='function'&&
      (!shell.shadowRoot||roots.has(shell)&&shell.shadowRoot.slotAssignment==='manual')){
    const r=shell.getBoundingClientRect(), b=surface.getBoundingClientRect()
    if(r.width>=b.width-2&&r.width<=b.width+32&&r.height>=b.height-2&&r.height<=b.height+18&&
      [...shell.children].every(child=>child===surface||!rendered(child)||child.matches(region)))host=shell
  }
  return {host,row:editor.parentElement,surface,stacked:true,manual:host!==surface,layout:[]}
}
function choice(input) {
  const stack=stackChoice(input)
  if(stack)return stack
  const row=input.parentElement
  const singleCustom=!!row?.localName.includes('-')&&
    row.children.length===1&&isSearch(input)&&!!row.closest('form[role=search],search')
  const solo=!!row?.matches('div')&&row.children.length===1&&(input.isContentEditable||framed(row)||row.parentElement?.matches('div')&&row.parentElement.children.length===1&&framed(row.parentElement))
  if ((!row?.matches('div')&&!singleCustom) || hasText(row) ||
      row.querySelectorAll(source).length!==1 || !singleCustom&&!solo&&row.children.length<2 || row.children.length>11 ||
      [...row.children].some(child=>child!==input&&!ornament(child))) return null
  const pos=input.getBoundingClientRect(), rowBox=row.getBoundingClientRect(), css=getComputedStyle(row)
  if (pos.width<40 || pos.height<16 || rowBox.width < pos.width-2 ||
      rowBox.height<pos.height-2 || rowBox.height>pos.height+24 ||
      !singleCustom&&!solo&&!row.matches('[part~=base]')&&!['flex','inline-flex','grid','inline-grid'].includes(css.display)&&css.position==='static') return null
  const parent=row.parentElement
  const root=parent?.matches('div')&&!hasText(parent)&&parent.children.length<=4&&
    [...parent.children].every(child=>child===row||child.matches(region))&&
    (parent.children.length>1||framed(parent)&&fittedFrame(row,parent))?parent:row
  if (root.shadowRoot&&!roots.has(root)) return null
  if(root===row&&!row.matches('[part~=base]')&&!['flex','inline-flex'].includes(css.display)&&[...row.children].some(node=>node!==input&&getComputedStyle(node).position!=='absolute')) return null
  const rects=[...row.children].map(node=>node.getBoundingClientRect()).filter(b=>b.width>0&&b.height>0)
  const start=Math.min(...rects.map(b=>b.left)), end=Math.max(...rects.map(b=>b.right))
  if(end-start>pos.width+170)return null
  const startGap=css.direction==='rtl'?rowBox.right-end:start-rowBox.left
  const endGap=css.direction==='rtl'?start-rowBox.left:rowBox.right-end
  const compact=root===row&&startGap<=6&&endGap>=8?end-start:null
  return {host:root,row,compact,layout:['display','alignItems','justifyContent','gap','rowGap','columnGap','flexDirection','flexWrap'].map(name=>[name,css[name]])}
}

export function isSiteFieldRootOwned(el) {return !!el.closest('['+attr+']')}

export const siteFieldRootCss=`
[${attr}],[${rowAttr}],[data-wow-field-native-frame]{background:transparent!important;border-color:transparent!important;border-image:none!important;outline-color:transparent!important;box-shadow:none!important}
[${rowAttr}]{min-block-size:var(--wow-field-row-size,0px)}
[${editorAttr}]{background:transparent!important;border-color:transparent!important;outline-color:transparent!important;
  box-shadow:none!important;min-inline-size:0!important;min-block-size:var(--wow-field-editor-size,0px);color:var(--TextControlForeground,var(--TextFillColorPrimaryBrush,CanvasText))!important}
[${editorAttr}]::placeholder{color:var(--TextControlPlaceholderForeground,var(--TextFillColorSecondaryBrush,GrayText))!important;opacity:1}
[data-wow-field-native-before]::before,[data-wow-field-native-after]::after{border-color:transparent!important;border-image:none!important;box-shadow:none!important;outline-color:transparent!important;background:none!important}
[data-wow-field-inset-left]{padding-left:var(--wow-field-reserved-left)!important}
[data-wow-field-inset-right]{padding-right:var(--wow-field-reserved-right)!important}
`
export const siteFieldRootShadowCss=`
:host([${attr}]) :is(.wow-bridge-scope,.win-auto-suggest-box,.win-asb-anchor,.win-textbox,.win-textbox-border,.win-textbox-content,.win-textbox-content-element,.win-scroll-viewer-viewport,.scroll-content){
 min-width:0;min-height:0;box-sizing:border-box;margin:0
}
:host([${attr}]) :is(.wow-bridge-scope,.win-auto-suggest-box,.win-asb-anchor,.win-textbox){width:100%}
:host([${attr}]) .win-textbox{--TextControlThemeMinHeight:0px}
:host([${attr}]) .win-textbox-border{overflow:visible;border-width:0!important;box-shadow:inset 0 0 0 1px var(--ControlStrokeColorDefaultBrush)}
:host([${attr}]) .win-textbox-focus-border{inset:0}
:host([${attr}]) .win-scroll-viewer-viewport{overflow:visible!important}
:host([${attr}]) slot{display:contents}
`
export function createSiteFieldRoots({makeScope,theme,portal}) {
  const entries=new Map()
  const watched=new Map()
  let lastScan=0, pending=0, watchTimer=0,currentExclude=()=>false
  const stylesheet=new CSSStyleSheet()
  stylesheet.replaceSync(siteFieldRootCss)

  function composedPrivate(input) {
    for(let node=input.isContentEditable?input.parentElement:input;node instanceof HTMLElement;node=node.getRootNode()?.host){
      if(node.closest(blocked)||node.closest('form')?.querySelector(privateField))return true
    }
    return false
  }
  function findOpenTrees() {
    const result=[document]
    for(let i=0;i<result.length && result.length<96;i++){
      const root=result[i]
      const walk=document.createTreeWalker(root,NodeFilter.SHOW_ELEMENT,{
        acceptNode(node){
          return node.hasAttribute('data-wow-bridge-shell')||roots.has(node)||
            node.matches('iframe,[inert],[data-xaml-root],.win-theme-scope')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT
        }
      })
      for(let n=0,node;n<9000&&result.length<96&&(node=walk.nextNode());n++){
        if(node.localName.includes('-')&&node.shadowRoot&&!roots.has(node)&&!composedPrivate(node))result.push(node.shadowRoot)
      }
    }
    return result
  }
  function watchOpenTrees() {
    const current=new Set(findOpenTrees().slice(1))
    for(const [root,observer] of watched)if(!current.has(root)){
      observer.disconnect()
      root.adoptedStyleSheets=root.adoptedStyleSheets.filter(sheet=>sheet!==stylesheet)
      watched.delete(root)
    }
    for(const root of current)if(!watched.has(root)){
      const observer=new MutationObserver(()=>{
        if(!pending)pending=window.requestAnimationFrame(()=>{pending=0;sync(currentExclude)})
      })
      observer.observe(root,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled','readonly','class','style','hidden','aria-hidden','aria-expanded']})
      watched.set(root,observer)
    }
  }
  const listeners=new Set(['onFocus','onBlur','onPointerenter','onPointerleave'])
  function remove(entry) {
    const {input,host,row,surface,shadow,app,handlers,size,events,frames}=entry
    entries.delete(input)
    size?.disconnect()
    events?.abort()
    surface?.removeAttribute('data-wow-field-surface')
    for(const frame of frames)for(const key of ['frame','before','after'])frame.removeAttribute('data-wow-field-native-'+key)
    app.unmount()
    handlers.forEach((fn,key)=>patchProp(input,key,fn,null))
    input.removeAttribute(editorAttr)
    input.removeAttribute('data-wow-field-inset-left')
    input.removeAttribute('data-wow-field-inset-right')
    row.removeAttribute(rowAttr)
    host.removeAttribute(attr)
    // Restore the original light DOM and selectors, without moving site nodes.
    shadow.adoptedStyleSheets=[]
    const restored=document.createElement('slot')
    shadow.replaceChildren(restored)
    if(shadow.slotAssignment==='manual')restored.assign(...[...host.childNodes].filter(n=>[1,3].includes(n.nodeType)))
  }
  function themeEntry(entry) {
    const className='wow-bridge-scope win-theme-scope theme-'+theme.value
    if(entry.mount.className!==className) entry.mount.className=className
  }
  function mountField(input,{host,row,compact,layout,surface,stacked,manual}) {
    const rowHeight=row.getBoundingClientRect().height,inputHeight=input.getBoundingClientRect().height
    const frames=new Set([host,row])
    for(let node=input.parentElement;node&&node!==host&&host.contains(node);node=node.parentElement){
      if (framed(node)&&fittedFrame(input,node))frames.add(node)
    }
    const outer=host.parentElement
    if(outer?.matches('div')&&outer.children.length===1&&!hasText(outer)&&
      framed(outer)&&fittedFrame(host,outer))frames.add(outer)
    const pseudoFrames=[...frames].map(frame=>[frame,framePseudo(frame,'::before'),framePseudo(frame,'::after')])
    const containing=input.getRootNode()
    let scope
    try{scope=makeScope(host,manual?{slotAssignment:'manual'}:undefined)}catch{return}
    const {shadow,mount}=scope
    if(containing instanceof ShadowRoot&&!containing.adoptedStyleSheets.includes(stylesheet))
      containing.adoptedStyleSheets=[...containing.adoptedStyleSheets,stylesheet]
    roots.add(host)
    for(const [frame,before,after] of pseudoFrames){
      frame.setAttribute('data-wow-field-native-frame','')
      if(before)frame.setAttribute('data-wow-field-native-before','')
      if(after)frame.setAttribute('data-wow-field-native-after','')
    }
    mount.style.setProperty('--wow-field-row-size',rowHeight+'px')
    mount.style.setProperty('--wow-field-editor-size',inputHeight+'px')
    if(compact)mount.style.maxInlineSize=compact+'px'
    host.setAttribute(attr,'')
    if(stacked)(surface??host).setAttribute('data-wow-field-surface','')
    row.setAttribute(rowAttr,'')
    input.setAttribute(editorAttr,'')
    const slot=document.createElement('slot')
    const spare=manual?document.createElement('slot'):null
    if(host===row && ['flex','inline-flex'].includes(layout[0][1])){
      for(const [name,value] of layout)slot.style[name]=value
      slot.style.inlineSize='100%'
    }
    const handlers=new Map()
    const renderer=createRenderer({
      ...nodeOps,
      querySelector:selector=>selector==='body'?portal().mount:portal().shadow.querySelector(selector),
      createElement(tag,ns,is,props){
        if ((tag===input.localName||input.isContentEditable&&tag==='textarea')&&String(props?.class).includes('win-textbox-field')) return input
        return nodeOps.createElement(tag,ns,is,props)
      },
      patchProp(el,key,old,next,...rest){
        if(el===input){
          // The site retains form, selection, keyboard, IME, input and ARIA.
          if(!listeners.has(key))return
          old=handlers.get(key)??old
          handlers.set(key,next)
        }
        patchProp(el,key,old,next,...rest)
      },
      setScopeId(el,id){if(el!==input)nodeOps.setScopeId(el,id)},
      insert(el,parent,before){nodeOps.insert(el===input?slot:el,parent,before)},
      remove(el){nodeOps.remove(el===input?slot:el)},
    })
    const app=renderer.createApp({
      render:()=>isSearch(input)?h(AutoSuggestBox,{
        Text:input.value,ItemsSource:[],IsSuggestionListOpen:false,UpdateTextOnSelect:false,
      }):h(TextBox,{Text:input.value??input.textContent,AcceptsReturn:input.localName==='textarea'||input.isContentEditable,
        TextWrapping:input.localName==='textarea'||input.isContentEditable?'Wrap':'NoWrap',ShowDeleteButton:false}),
    })
    const events=new AbortController()
    const entry={host,row,surface,shadow,mount,input,app,handlers,events,frames}
    entries.set(input,entry)
    registerWinUIComponents(app)
    app.provide(xamlThemeKey,theme).provide('winuiTheme',theme)
      .provide(i18nKey,createI18n(document.documentElement.lang||navigator.language)).mount(mount)
    if(!slot.isConnected){remove(entry);return}
    if(spare){
      shadow.append(spare)
      let children=[]
      entry.project=()=>{
        const next=[...host.childNodes].filter(n=>[1,3].includes(n.nodeType)&&n!==surface)
        if(next.length===children.length&&next.every((child,i)=>child===children[i])&&slot.assignedNodes().includes(surface))return
        slot.assign(surface)
        spare.assign(...next)
        children=next
      }
      entry.project()
    }
    if(stacked){
      host.addEventListener('pointerdown',event=>{
        if(event.defaultPrevented||event.button!==0||input.disabled||input.readOnly)return
        const path=event.composedPath()
        if(!path.includes(surface)&&!path.some(node=>node instanceof Element&&node.classList.contains('win-textbox-border')))return
        if(path.some(node=>node instanceof Element&&(node===input||node.matches(command+',label,select,textarea,[role=option]')||
          node.localName.includes('-')&&node!==host&&node!==surface)))return
        input.focus({preventScroll:true})
      },{signal:events.signal})
    }
    entry.align=()=>{
      if(!input.isConnected||!host.isConnected)return
      input.removeAttribute('data-wow-field-inset-left')
      input.removeAttribute('data-wow-field-inset-right')
      mount.style.removeProperty('--wow-field-reserved-left')
      mount.style.removeProperty('--wow-field-reserved-right')
      const css=getComputedStyle(input), left=parseFloat(css.paddingLeft)||0, right=parseFloat(css.paddingRight)||0
      const inset=nativeFieldInsets(input,css)
      if(inset[3]>left){mount.style.setProperty('--wow-field-reserved-left',inset[3]+'px');input.setAttribute('data-wow-field-inset-left','')}
      if(inset[1]>right){mount.style.setProperty('--wow-field-reserved-right',inset[1]+'px');input.setAttribute('data-wow-field-inset-right','')}
    }
    entry.size=new ResizeObserver(entry.align)
    entry.size.observe(row)
    entry.align()
    if(input.getRootNode().activeElement===input)handlers.get('onFocus')?.(new FocusEvent('focus'))
  }
  function sync(exclude) {
    currentExclude=exclude
    if(!watchTimer)watchTimer=window.setInterval(()=>{if(!document.hidden)sync(currentExclude)},2500)
    if(performance.now()-lastScan>300||!lastScan){lastScan=performance.now();watchOpenTrees()}
    for(const [input,entry] of entries) {
      if(!input.isConnected||!entry.host.isConnected||input.parentElement!==entry.row||
        (!input.isContentEditable&&!nativeSiteTextField(input))||input.disabled||input.readOnly||input.matches(privateField)||
        composedPrivate(input)||input.form?.querySelector(privateField)) remove(entry)
      else {themeEntry(entry);entry.project?.();entry.align?.()}
    }
    const scopes=[document,...watched.keys()]
    for(const scope of scopes)for(const input of scope.querySelectorAll(source)){
      if(entries.size>=32)break
      if(entries.has(input)||!supportedField(input)||input.disabled||input.readOnly||input.list||composedPrivate(input)||
        input.matches(privateField+', [data-wow-bridge-native],[tabindex="-1"]')||input.form?.querySelector(privateField)||
        input.assignedSlot||exclude(input)||!input.checkVisibility({checkVisibilityCSS:true,checkOpacity:true}))continue
      const role=input.getAttribute('role')
      if(role&&!['textbox','searchbox','combobox'].includes(role))continue
      const plan=choice(input)
      if(plan)mountField(input,plan)
    }
  }
  function reset(){
    window.cancelAnimationFrame(pending);pending=0
    window.clearInterval(watchTimer);watchTimer=0
    lastScan=0
    for(const entry of entries.values())remove(entry)
    for(const [root,observer] of watched){
      observer.disconnect()
      root.adoptedStyleSheets=root.adoptedStyleSheets.filter(sheet=>sheet!==stylesheet)
    }
    watched.clear()
  }
  function refreshTheme(){for(const entry of entries.values())themeEntry(entry)}
  return {sync,reset,refreshTheme,count:()=>entries.size}
}