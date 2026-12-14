import { h, nextTick, shallowRef } from 'vue'
import { createI18n, MenuFlyout } from 'winuionweb'
import { MenuFlyoutItem } from 'winuionweb/runtime'

const editors='textarea,input:not([type]),input[type=text],input[type=search],input[type=tel],input[type=url]'
const privateFields='input[type=password],input[autocomplete*="password"],input[autocomplete^="cc-"],input[autocomplete="one-time-code"]'
const glyphs={cut:'\uE8C6',copy:'\uE8C8',paste:'\uE77F',undo:'\uE7A7',redo:'\uE7A6',selectAll:'\uE8B3'}

function fieldOf(event) {
  const field=event.composedPath().find(el=>el instanceof HTMLElement && el.matches(editors))
  if (!field || field.disabled || field.matches(privateFields) || field.closest('[inert],dialog[open][data-sensitive]') ||
      field.form?.querySelector(privateFields) || field.selectionStart==null || field.selectionEnd==null) return null
  return field
}
function area(field) {
  return {field,start:field.selectionStart,end:field.selectionEnd,dir:field.selectionDirection,value:field.value}
}
function restore({field,start,end,dir,value}) {
  if (!field.isConnected || field.disabled || field.value!==value) return false
  field.focus({preventScroll:true})
  field.setSelectionRange(start,end,dir)
  return true
}
function exec(name,text=null) {
  try { return document.execCommand(name,false,text) } catch { return false }
}
function apply(snapshot,value,inputType) {
  const {field,start,end}=snapshot
  if (field.readOnly || !restore(snapshot))return
  if (inputType==='insertFromPaste' && field.maxLength>=0) {
    value=value.slice(0,Math.max(0,field.maxLength-(field.value.length-end+start)))
  }
  if (inputType==='insertFromPaste' && !value)return
  if (exec(inputType==='deleteByCut'?'delete':'insertText',value))return
  const before=new InputEvent('beforeinput',{bubbles:true,composed:true,cancelable:true,inputType,data:value})
  if(!field.dispatchEvent(before))return
  field.setRangeText(value,start,end,'end')
  field.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType,data:value}))
}

export function createTextContextMenu() {
  const flyout=shallowRef(null)
  const items=shallowRef([])
  let request=0,active=null,selection=null,activation=null
  const remember=event=>{activation=event}
  function reset() {
    ++request
    active=null
    selection=null
    activation=null
    items.value=[]
    flyout.value?.Hide(false)
  }
  function onPointerDown(event) {
    if(event.button!==2 || event.shiftKey)return
    const field=fieldOf(event)
    if(!field)return
    selection=area(field)
    if(selection.end>selection.start)event.preventDefault()
  }
  function show(event) {
    if(event.shiftKey || !event.isTrusted || !event.cancelable || !flyout.value)return
    const field=fieldOf(event)
    if(!field)return
    event.preventDefault()
    event.stopPropagation()
    const id=++request
    const recent=selection?.field===field && selection.value===field.value ? selection : null
    selection=null
    const snapshot=recent || area(field)
    restore(snapshot)
    active=snapshot
    const lang=field.closest('[lang]')?.lang || document.documentElement.lang || navigator.language
    const {t}=createI18n(lang)
    const editable=!field.readOnly, selected=snapshot.start!==snapshot.end
    const commands=[]
    if(editable && selected)commands.push('cut')
    if(selected)commands.push('copy')
    if(editable)commands.push('paste','undo','redo')
    if(field.value)commands.push('selectAll')
    items.value=commands.map(command=>({command,text:t('text.'+(command==='selectAll'?'select-all':command))}))
    const rect=field.getBoundingClientRect()
    const withPoint=event.button===2||event.clientX||event.clientY
    const point=withPoint?{X:event.clientX,Y:event.clientY}:{X:rect.left,Y:rect.bottom}
    // The menu lives in a shadow root, but the original editor remains the focus target.
    nextTick(()=>{if(id===request && field.isConnected && items.value.length) void flyout.value?.ShowAt(field,{ContextPoint:point})})
  }
  async function run(command) {
    const snapshot=active
    if (!snapshot || !restore(snapshot))return
    const selected=snapshot.value.slice(snapshot.start,snapshot.end)
    if (command==='selectAll') {snapshot.field.select();return}
    if (command==='undo'||command==='redo') {if(!snapshot.field.readOnly)exec(command);return}
    if (command==='copy'||command==='cut') {
      if(!selected || (command==='cut' && snapshot.field.readOnly))return
      if (exec(command))return
      try {
        await navigator.clipboard.writeText(selected)
        if(command==='cut')apply(snapshot,'','deleteByCut')
      } catch { /* Preserve the text if the browser denies clipboard access. */ }
      return
    }
    if(command==='paste' && !snapshot.field.readOnly) {
      try {apply(snapshot,await navigator.clipboard.readText(),'insertFromPaste')}
      catch {if(restore(snapshot))exec('paste')}
    }
  }
  function render() {
    return h(MenuFlyout,{ref:flyout},{default:()=>items.value.map(({command,text})=>h(MenuFlyoutItem,{
      // MenuFlyoutItem treats a string as a Symbol enum name. The Glyph
      // object selects its FontIcon path and uses the package's Fluent font.
      key:command,Text:text,Icon:{Glyph:glyphs[command]},onClick(sender){
        const event=activation
        activation=null
        if(event?.isTrusted && event.eventPhase!==Event.NONE && event.composedPath().includes(sender.Element))void run(command)
      },
    }))})
  }
  return {show,onPointerDown,remember,reset,render}
}
