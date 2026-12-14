import {createRenderer, h, nextTick, nodeOps, patchProp, shallowRef} from 'vue'
import {Button, FontIcon, PathIcon, PersonPicture, ProgressRing, ScrollViewer, StackPanel, TextBlock, TextBox, createI18n, i18nKey, registerWinUIComponents} from 'winuionweb'
import {xamlThemeKey} from 'winuionweb/runtime'

const host='[data-wow-github-search-dialog=search]'
const field=host+' [data-wow-quick-field]'
const source=host+' [slot=wow-search-body]'
const scope=':host('+host+') '
const clean=text=>(text||'').replace(/\s+/g,' ').trim()
const zh=()=>document.documentElement.lang?.startsWith('zh')

// Keep React's input, listbox, ids and delegated handlers together in the light
// DOM. The package TextBox projects the original editor into its field slot.
export const quickSearchCss=[
  '[data-wow-github-original-dialog=search]{position:fixed!important;inset:0!important;margin:auto!important;transform:none!important;box-sizing:border-box!important;width:min(580px,calc(100vw - 24px))!important;min-width:0!important;max-width:100%!important;height:fit-content!important;min-height:0!important;max-height:calc(100dvh - 16px)!important;padding:0!important;border:0!important}',
  source+'[data-wow-quick-editor],'+host+' [data-wow-quick-editor] :has([data-wow-quick-field]){display:contents!important;color:inherit!important;font:inherit!important}',
  host+' [data-wow-quick-editor] :not([data-wow-quick-field]):not(:has([data-wow-quick-field])){display:none!important}',
  source+'[data-wow-quick-options]{position:absolute!important;inset:0 auto auto 0!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)!important;pointer-events:none!important}',
  field+'{box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;height:38px!important;min-height:0!important;padding:0 40px 0 36px!important;margin:0!important;display:block!important;color:var(--textbox-foreground-focused,var(--TextControlForeground))!important;-webkit-text-fill-color:currentColor!important;background:transparent!important;border:none!important;outline:none!important;box-shadow:none!important;font:inherit!important;line-height:normal!important;opacity:1!important;caret-color:currentColor!important}',
  field+'::placeholder{color:var(--textbox-placeholder-foreground,var(--TextFillColorSecondaryBrush))!important;opacity:1!important}'
].join('')
export const quickSearchShadowCss=[
  scope+'.content-dialog-content-grid{padding:min(4vw,var(--ContentDialogPadding))!important}',
  scope+'.content-dialog{max-height:calc(100dvh - 16px)}',
  scope+'.content-dialog-content-scroll-viewer{max-height:none}',
  scope+'.wow-quick-field{position:relative;min-width:0}',
  scope+'.wow-quick-lens{position:absolute;inset-inline-start:11px;top:50%;transform:translateY(-50%);pointer-events:none}',
  scope+'.wow-quick-clear{position:absolute;inset-inline-end:4px;top:50%;transform:translateY(-50%)}',
  scope+'.wow-quick-results{max-height:min(46dvh,390px,max(40px,calc(100dvh - 256px)))!important;min-height:0}',
  scope+'.wow-quick-row{display:grid;align-items:center;grid-template-columns:20px minmax(0,1fr) auto;column-gap:10px;width:100%;min-width:0}',
  scope+'.wow-quick-row>*{min-width:0;text-align:start}',
  scope+'.wow-quick-clear .win-button-content-presenter{padding:0!important;min-width:0}',
  scope+'.wow-quick-clear .win-font-icon-glyph{min-width:16px;text-align:center}',
  scope+'.wow-quick-action .win-button-content-presenter{width:100%;justify-content:stretch}',
  scope+'.wow-quick-field .win-textbox{width:100%;min-width:0}'
].join('')

function attachTextBox(entry,mount,theme){
  const {input}=entry
  const slot=document.createElement('slot')
  slot.name='wow-search-body'
  const handlers=new Map()
  const previousImeStyle=input.style.getPropertyValue('-ms-ime-align')
  const renderer=createRenderer({
    ...nodeOps,
    createElement(tag,ns,is,props){
      if(tag==='input'&&String(props?.class).includes('win-textbox-field'))return input
      const el=nodeOps.createElement(tag,ns,is,props)
      // TextBox listens on document for outside focus/press. contains()
      // normally excludes the slotted field, even when it has focus.
      if(tag==='div'&&String(props?.class).split(' ').includes('win-textbox')){
        el.contains=node=>node===input||Node.prototype.contains.call(el,node)
      }
      return el
    },
    insert(node,parent,before){nodeOps.insert(node===input?slot:node,parent,before)},
    remove(node){nodeOps.remove(node===input?slot:node)},
    setScopeId(node,id){if(node!==input)nodeOps.setScopeId(node,id)},
    patchProp(node,key,old,value,...args){
      if(node===input){
        // No value writes, keyboard overrides or synthetic composition events.
        // GitHub owns selection, IME, arrow keys, Enter and navigation.
        if(!['onInput','onFocus','onBlur','onPointerenter','onPointerleave'].includes(key))return
        handlers.set(key,value)
      }
      patchProp(node,key,old,value,...args)
    }
  })
  const app=renderer.createApp({render:()=>h(TextBox,{
    Text:entry.query.value,PlaceholderText:input.placeholder,ShowDeleteButton:false,
    Height:40,Width:'100%',InputScope:'Search'
  })})
  registerWinUIComponents(app)
  app.provide(xamlThemeKey,theme).provide('winuiTheme',theme)
    .provide(i18nKey,createI18n(document.documentElement.lang||navigator.language))
  app.mount(mount)
  entry.refreshFocus=()=>{if(document.activeElement===input)handlers.get('onFocus')?.(new FocusEvent('focus'))}
  entry.detachEditor=()=>{
    app.unmount()
    input.style.setProperty('-ms-ime-align',previousImeStyle)
    for(const [key,handler] of handlers)patchProp(input,key,handler,null)
  }
}

function rowData(node){
  const label=node.querySelector('[data-component="ActionList.Item.Label"]')
  const name=clean(label?.querySelector('[class*="suggestionName"]')?.textContent||
    [...(label?.childNodes||[])].filter(n=>!n.matches?.('.sr-only,[aria-hidden=true]')).map(n=>n.textContent).join('')||
    node.getAttribute('aria-label')||node.textContent)
  const visual=node.querySelector('[data-component="ActionList.LeadingVisual"],[data-testid=suggestion-leading-visual]')
  const image=visual?.querySelector('img')?.src
  const path=[...(visual?.querySelectorAll('svg path')||[])].map(n=>n.getAttribute('d')).join(' ')
  const detail=clean(node.querySelector('[data-component="ActionList.TrailingVisual"]')?.textContent)
  const description=clean(node.querySelector('[data-component="ActionList.Item.Description"]')?.textContent)
  const group=node.closest('[role=group]')
  const heading=clean(group?.getAttribute('aria-label')||group?.previousElementSibling?.textContent)
  return {node,name,heading,image,path,detail,description,disabled:node.disabled||node.getAttribute('aria-disabled')==='true'}
}
function snapshot(entry){
  const {input,wrappers}=entry
  const list=document.getElementById(input.getAttribute('aria-controls'))
  const rows=list&&wrappers[1].contains(list)?[...list.querySelectorAll('[role=option]')].filter(n=>!n.closest('[hidden],[aria-hidden=true]')).map(rowData):[]
  const active=input.getAttribute('aria-activedescendant')
  const selected=rows.findIndex(({node})=>active?node.id===active:node.getAttribute('aria-selected')==='true'||node===document.activeElement)
  const busy=list?.getAttribute('aria-busy')==='true'||!!wrappers[0].querySelector('[aria-busy=true]')
  const status=!rows.length&&!busy?clean(wrappers[1].querySelector('[role=status],[data-testid*=empty]')?.textContent||list?.textContent):''
  return {rows,selected,busy,status}
}
export function prepareQuickSearch(entry){
  entry.query=shallowRef(entry.input.value)
  entry.results=shallowRef(snapshot(entry))
}
export function startQuickSearch(entry){
  const {input,wrappers}=entry
  input.setAttribute('data-wow-quick-field','')
  wrappers[0].setAttribute('data-wow-quick-editor','')
  wrappers[1].setAttribute('data-wow-quick-options','')
  const controller=new AbortController()
  const refresh=()=>{
    entry.query.value=input.value
    const previous=entry.results.value
    const next=snapshot(entry)
    entry.results.value=next
    if(next.selected<0&&previous.rows[0]?.node!==next.rows[0]?.node){
      const viewport=entry.mount.querySelector('.wow-quick-results > .win-scroll-viewer-viewport')
      if(viewport)viewport.scrollTop=0
    }
    if(next.selected>=0&&previous.rows[previous.selected]?.node!==next.rows[next.selected]?.node){
      void nextTick(()=>entry.mount.querySelector('[data-wow-quick-current]')?.scrollIntoView({block:'nearest',inline:'nearest'}))
    }
  }
  entry.quickObserver=new MutationObserver(refresh)
  for(const element of wrappers.slice(0,2))entry.quickObserver.observe(element,{
    subtree:true,childList:true,characterData:true,attributes:true,
    attributeFilter:['aria-selected','aria-activedescendant','aria-busy','aria-disabled','hidden','aria-hidden','value','src','href','disabled','aria-controls']
  })
  for(const type of ['input','change','focusin','compositionend'])entry.host.addEventListener(type,refresh,{signal:controller.signal})
  entry.stopQuick=()=>{
    controller.abort()
    entry.quickObserver.disconnect()
    entry.detachEditor?.()
    wrappers[0].removeAttribute('data-wow-quick-editor')
    wrappers[1].removeAttribute('data-wow-quick-options')
    input.removeAttribute('data-wow-quick-field')
  }
  refresh()
  entry.refreshFocus?.()
}

function clearSearch(entry){
  const {input,wrappers}=entry
  const clear=wrappers[0].querySelector('[data-component="TextInput.Action"] button,button[aria-label*="clear" i]')
  if(clear)clear.click()
  else{
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,'')
    input.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:'deleteContentBackward'}))
  }
  input.focus({preventScroll:true})
  entry.query.value=input.value
}
function icon(row){
  if(row.image)return h(PersonPicture,{ProfilePicture:row.image,DisplayName:row.name,Width:20,Height:20})
  if(row.path)return h(PathIcon,{Data:row.path,Width:16,Height:16})
  return h(FontIcon,{Glyph:'\uE721',FontSize:15})
}
function activate(entry,row,event){
  if(!row.node.isConnected||row.disabled)return
  entry.input.focus({preventScroll:true})
  if(event?.ctrlKey||event?.shiftKey||event?.metaKey||event?.altKey){
    row.node.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,ctrlKey:event.ctrlKey,shiftKey:event.shiftKey,altKey:event.altKey,metaKey:event.metaKey}))
  }else row.node.click()
}
function renderRows(entry){
  const {rows,selected,busy,status}=entry.results.value
  const children=[]
  let group
  rows.forEach((row,i)=>{
    if(group!==row.heading&&row.heading)children.push(h(TextBlock,{Text:row.heading,FontSize:12,FontWeight:'SemiBold',Margin:'10,10,0,4'}))
    group=row.heading
    const active=i===selected
    children.push(h(Button,{
      key:row.node.id||i,class:'wow-quick-action',Style:'SubtleButtonStyle',Width:'100%',MinHeight:38,
      HorizontalContentAlignment:'Stretch',IsEnabled:!row.disabled,IsTabStop:false,Padding:'10,6',
      'AutomationProperties.Name':row.name,'data-wow-quick-current':active?'':undefined,
      Background:active?'{ThemeResource SubtleFillColorSecondaryBrush}':undefined,
      onClick:()=>activate(entry,row,entry.pointer)
    },{default:()=>h('div',{class:'wow-quick-row'},[
      icon(row),
      h(StackPanel,{Orientation:'Vertical',MinWidth:0},{default:()=>[
        h(TextBlock,{Text:row.name,HorizontalTextAlignment:'Left',TextTrimming:'CharacterEllipsis',TextWrapping:'NoWrap'}),
        row.description&&h(TextBlock,{Text:row.description,HorizontalTextAlignment:'Left',FontSize:12,TextTrimming:'CharacterEllipsis'})
      ]}),
      row.detail&&h(TextBlock,{Text:row.detail,FontSize:12,Foreground:'{ThemeResource TextFillColorSecondaryBrush}'})
    ])}))
  })
  if(busy)children.push(h(ProgressRing,{IsActive:true,Width:20,Height:20,Margin:10}))
  if(status)children.push(h(TextBlock,{Text:status,TextWrapping:'Wrap',Margin:10}))
  return children
}
export function quickSearchBody(entry,theme){
  const {query}=entry
  return h(StackPanel,{Width:'100%',Orientation:'Vertical',Spacing:6,MinWidth:0},{default:()=>[
    h('div',{class:'wow-quick-field'},[
      h('div',{ref:mount=>{if(mount&&!entry.detachEditor)attachTextBox(entry,mount,theme)}}),
      h(FontIcon,{class:'wow-quick-lens',Glyph:'\uE721',FontSize:16}),
      query.value&&h(Button,{class:'wow-quick-clear',Style:'SubtleButtonStyle',Width:32,Height:32,Padding:0,
        'AutomationProperties.Name':zh()?'清除搜索':'Clear search',onClick:()=>clearSearch(entry)
      },{default:()=>h(FontIcon,{Glyph:'\uE711',FontSize:12})})
    ]),
    h(ScrollViewer,{class:'wow-quick-results',Width:'100%',MinHeight:0,VerticalScrollBarVisibility:'Auto',
      HorizontalScrollMode:'Disabled',HorizontalScrollBarVisibility:'Disabled',IsTabStop:false,
      onClickCapture:event=>{entry.pointer={ctrlKey:event.ctrlKey,shiftKey:event.shiftKey,metaKey:event.metaKey,altKey:event.altKey}}
    },{default:()=>h(StackPanel,{Orientation:'Vertical',Width:'100%',MinWidth:0,Padding:'0,0,12,0'},{default:()=>renderRows(entry)})})
  ]})
}
