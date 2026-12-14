import {bindWinUITextHistory} from './text-context-menu.js'
import { h, shallowRef } from 'vue'
import { TextBox } from 'winuionweb'

const HOST='data-wow-github-querybox'
const RAIL_INPUT='data-wow-github-rail-query-input'
const SOURCE='data-wow-github-querybox-source'
const selector='.styled-input-container input[role="combobox"][aria-autocomplete="list"][aria-controls]'
const railScope='aside,[role=complementary],.Layout-sidebar,#dashboard nav,[data-wow-github-original-dialog="dashboard-repositories"],[data-wow-github-original-dialog="dashboard-drawer"]'
const railInput='input:is([type=search],[role=searchbox],[role=combobox],[type=text][name*=filter i],[type=text][placeholder*=search i],[type=text][placeholder*=搜索])'
const railWrapper='[data-component=TextInput],[data-component=TextInputWrapper],.FormControl-input-wrap,[class*="TextInputWrapper"],.input-group'
function isRailQuery(input){
  return input.matches(railInput)&&!!input.closest(railScope)&&!input.closest('[hidden],[inert],[aria-hidden=true]')&&
    !input.matches('[readonly],[type=password],[autocomplete*=cc-],[autocomplete=one-time-code]')&&
    !input.form?.querySelector('input[type=password],input[autocomplete*=cc-]')
}
export const isGithubQuerySource=input=>location.hostname==='github.com'&&input instanceof HTMLInputElement&&(input.matches(selector)||isRailQuery(input))
export const githubQueryCss=[
  '[data-wow-github-querybox-source]:not([data-wow-github-querybox-source=rail-anchor]){position:relative!important;isolation:isolate;border-color:transparent!important;outline-color:transparent!important;box-shadow:none!important}',
  '[data-wow-github-querybox-source=rail-frame]{background:transparent!important;border-color:transparent!important;outline:0!important;box-shadow:none!important}',
  'input[data-wow-github-rail-query-input],input[data-wow-github-rail-query-input]:focus{background:transparent!important;border-color:transparent!important;outline:0!important;box-shadow:none!important}',
  '[data-wow-github-querybox-source=rail-anchor]{position:relative!important;isolation:isolate}',
  '[data-wow-github-querybox][data-wow-rail-field=rail-frame]{inset:var(--rail-inset,0px);width:auto;height:auto}',
  '[data-wow-github-querybox][data-wow-rail-field=rail-anchor]{inset:auto;left:var(--rail-x,0px);top:var(--rail-y,0px);width:var(--rail-w,100%);height:var(--rail-h,100%)}',
  '[data-wow-github-querybox]{position:absolute;inset:-1px;z-index:-1;pointer-events:none;display:block;overflow:hidden}',
  '@media(forced-colors:active){[data-wow-github-querybox]{visibility:hidden!important}input[data-wow-github-rail-query-input],[data-wow-github-querybox-source]:not([data-wow-github-querybox-source=rail-anchor]){border-color:ButtonText!important}}'
].join('')
export const githubQueryShadowCss=[
  ':host([data-wow-github-querybox]) .wow-bridge-scope,:host([data-wow-github-querybox]) .win-textbox{height:100%;width:100%;min-width:0;min-height:0;margin:0;pointer-events:none}',
  ':host([data-wow-github-querybox]) .win-textbox{--TextControlThemeMinHeight:0px;--TextControlThemePadding:0px}',
  ':host([data-wow-github-querybox][data-wow-rail-field]) .win-textbox{--textbox-border-override:var(--ControlStrokeColorDefaultBrush);--textbox-border-thickness:1px}',
  ':host([data-wow-github-querybox][data-wow-rail-field]) .win-textbox .win-textbox-border{opacity:1}',
  ':host([data-wow-github-querybox][data-wow-attached-submit]) .win-textbox{border-start-end-radius:0!important;border-end-end-radius:0!important}',
  ':host([data-wow-github-querybox][data-wow-native-focus]) .win-textbox{box-shadow:inset 0 -2px 0 var(--AccentFillColorDefaultBrush,#60cdff)!important}'
].join('')
function findFrame(input){
  const frame=input.closest('.styled-input-container')?.parentElement
  if(!frame||!frame.offsetWidth||!frame.offsetHeight||!frame.className.includes('leftRounded__')||
    !frame.querySelector('.styled-input-content'))return null
  return frame
}

function locateInput(input){
  const decorated=input.matches(selector)?findFrame(input):null
  if(decorated)return {frame:decorated,kind:'combobox'}
  if(!isRailQuery(input)||!input.getClientRects().length||getComputedStyle(input).visibility!=='visible')return null
  const outer=input.closest(railWrapper)
  if(outer){
    const field=input.getBoundingClientRect(),box=outer.getBoundingClientRect()
    if(box.width>=field.width&&box.height>=field.height&&box.height<=field.height+24&&box.width<=field.width+90&&outer.querySelectorAll('input:not([type=hidden])').length===1)
      return {frame:outer,kind:'rail-frame'}
  }
  return input.parentElement?{frame:input.parentElement,kind:'rail-anchor'}:null
}
export function createGithubQuery({makeScope}){
  const current=shallowRef([])
  const entries=new Map()
  function remove(e){e.events.abort();e.resize?.disconnect();e.frame.removeAttribute(SOURCE);e.input.removeAttribute(RAIL_INPUT);e.host.remove();entries.delete(e.input)}
  function reset(){for(const e of entries.values())remove(e);current.value=[]}
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){if(entries.size)reset();return}
    for(const e of entries.values())if(!e.frame.isConnected||!e.input.isConnected||!e.host.isConnected||locateInput(e.input)?.frame!==e.frame)remove(e)
    for(const input of document.querySelectorAll(selector+','+railInput)){
      if(entries.has(input))continue
      const target=locateInput(input)
      if(!target)continue
      const {frame,kind}=target
      if([...entries.values()].some(entry=>entry.frame===frame))continue
      const scope=makeScope('div')
      scope.host.setAttribute(HOST,'')
      scope.host.inert=true
      scope.host.setAttribute('aria-hidden','true')
      scope.host.toggleAttribute('data-wow-attached-submit',kind==='combobox'&&frame.className.includes('hasSubmit__'))
      if(kind!=='combobox')scope.host.setAttribute('data-wow-rail-field',kind)
      frame.append(scope.host)
      const e={...scope,input,frame,kind,events:new AbortController()}
      const align=()=>{
        if(kind==='combobox')return
        if(kind==='rail-frame'){
          const css=getComputedStyle(frame)
          const inset=['borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth'].map(key=>-(parseFloat(css[key])||0)+'px').join(' ')
          scope.host.style.setProperty('--rail-inset',inset)
          return
        }
        const measurements=[input.offsetLeft,input.offsetTop,input.offsetWidth,input.offsetHeight]
        for(const [i,key] of ['x','y','w','h'].entries())scope.host.style.setProperty('--rail-'+key,measurements[i]+'px')
      }
      e.align=align
      if(kind!=='combobox'){
        e.resize=new ResizeObserver(align);e.resize.observe(frame);e.resize.observe(input);align()
      }
      const focus=()=>scope.host.toggleAttribute('data-wow-native-focus',input.matches(':focus'))
      for(const type of ['focusin','focusout'])frame.addEventListener(type,()=>queueMicrotask(focus),{signal:e.events.signal})
      focus()
      entries.set(input,e)
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length||next.some((e,i)=>e!==current.value[i]))current.value=next
  }
  function render(Teleport){
    return current.value.map(e=>h(Teleport,{key:e.host,to:e.mount},[h(TextBox,{ref:bindWinUITextHistory,
      Width:'100%',Height:'100%',MinHeight:0,Padding:0,IsReadOnly:true,IsTabStop:false,
      ref:api=>{if(api&&e.host.isConnected&&!e.frame.hasAttribute(SOURCE)){
        e.frame.setAttribute(SOURCE,e.kind)
        if(e.kind!=='combobox'){e.input.setAttribute(RAIL_INPUT,'');e.align()}
      }}
    })]))
  }
  return {current,sync,reset,render}
}
