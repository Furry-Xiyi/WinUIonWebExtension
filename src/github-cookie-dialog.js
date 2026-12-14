import {defineComponent, h, nextTick, shallowRef} from 'vue'
import {CheckBox, ContentDialog, Hyperlink, RadioButton, Run, ScrollViewer, TextBlock, ToggleSwitch} from 'winuionweb'

const source='data-wow-github-cookie-dialog-source'
const host='data-wow-github-cookie-dialog'
const clean=value=>String(value??'').replace(/\s+/g,' ').trim()
// ContentDialog measures XamlRoot for placement. A normal empty block at
// the end of GitHub's document has zero height and can be below the viewport.
// Only the package dialog's portal handles input, never this measuring root.
export const githubCookieDialogCss='['+source+']{visibility:hidden!important;pointer-events:none!important}['+host+']{display:block!important;position:fixed!important;inset:0!important;pointer-events:none!important}'
// Popup content is teleported into the shared overlay. Scope the package
// theme metrics to the dialog itself, not to the empty measuring host.
export const githubCookieDialogShadowCss=[
  '.content-dialog:has(.wow-github-cookie-body){border-width:var(--ContentDialogBorderWidth);border-radius:var(--OverlayCornerRadius);overflow:hidden}',
  '.content-dialog:has(.wow-github-cookie-body) .content-dialog-content-scroll-viewer > .win-scroll-viewer-viewport > .scroll-content{height:100%;min-height:0}',
  '.content-dialog:has(.wow-github-cookie-body) .content-dialog-body{min-height:0;height:100%;overflow:hidden}',
  '.content-dialog:has(.wow-github-cookie-body) .content-dialog-content-grid{height:100%;min-height:0;padding:min(5vw,var(--ContentDialogPadding))!important;border-width:var(--ContentDialogSeparatorThickness)}',
  '.content-dialog:has(.wow-github-cookie-body) .content-dialog-command-space{padding:min(3vw,var(--ContentDialogPadding))!important}',
  '.content-dialog:has(.wow-github-cookie-body) .content-dialog-button .win-button-default-text{white-space:normal;overflow-wrap:anywhere;text-align:center}',
  '@media(max-width:550px){.content-dialog:has(.wow-github-cookie-body) .content-dialog-button .win-button-content-presenter{padding-inline:3px!important}}'
].join('')
export const isGithubCookieDialogSource=el=>!!el.closest('['+source+']')
const visible=el=>el.isConnected&&el.getClientRects().length>0&&!el.closest('[hidden],[aria-hidden=true]')
const activeValue=el=>el.matches('input')?el.checked:el.getAttribute('aria-checked')==='true'
function controlLabel(el,panel){
  return clean(el.getAttribute('aria-label')||panel.querySelector(el.id?'label[for="'+CSS.escape(el.id)+'"]':'label[for=""]')?.textContent||el.closest('label')?.textContent||el.textContent)
}
function paragraph(node,key){
  // Preserve inline spacing and punctuation around policy links. GitHub's
  // original anchor remains responsible for its own target and navigation.
  const out=[],seen=new Set()
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
  for(let text=walker.nextNode();text;text=walker.nextNode()){
    if(text.parentElement.closest('[hidden],[aria-hidden=true]'))continue
    const a=text.parentElement.closest('a[href]')
    if(a&&node.contains(a)&&/^https?:$/.test(a.protocol)){
      if(seen.has(a))continue
      seen.add(a)
      out.push(h(Hyperlink,{NavigateUri:a.href,onClick:(_sender,args)=>{
        if(a.isConnected){args.Handled=true;a.click()}
      }},{default:()=>h(Run,{Text:clean(a.textContent)})}))
    }else out.push(h(Run,{Text:text.textContent.replace(/\s+/g,' ')}))
  }
  return h(TextBlock,{key,TextWrapping:'Wrap'},{default:()=>out})
}
function read(panel){
  const form=panel.querySelector('[role=document] form')
  const title=clean(panel.querySelector('h1')?.textContent)
  const documentPart=panel.querySelector('[role=document]')
  const close=panel.querySelector(':scope > button[aria-label]')
  const actions=documentPart&&[...documentPart.querySelectorAll('button')].filter(n=>!form?.contains(n)&&n.type==='button')
  if(!form||!title||!close||!actions?.length||actions.length>2)return
  const choice='input:is([type=checkbox],[type=radio]),[role=switch]'
  const groups=[...form.querySelectorAll('dt')].map(node=>({
    title:clean(node.querySelector('h2,h3')?.textContent||node.getAttribute('aria-label')),
    description:[...node.querySelectorAll('p')],
    choices:[...node.querySelectorAll(choice)].map(el=>({el,label:controlLabel(el,panel),selected:activeValue(el),disabled:el.disabled||el.getAttribute('aria-disabled')==='true'}))
  }))
  if(!groups.length||groups.length>12||groups.reduce((n,g)=>n+g.choices.length,0)!==form.querySelectorAll(choice).length)return
  return {title,close,actions,groups,intro:[...form.querySelectorAll(':scope > p')],signature:JSON.stringify([title,groups.map(g=>[g.title,g.choices.map(c=>[c.label,c.selected,c.disabled])]),actions.map(a=>[a.textContent,a.disabled,a.getAttribute('aria-disabled')])])}
}
export function createGithubCookieDialog({makeScope}){
  const current=shallowRef([])
  let native,root,observer,entry
  function remove(){
    if(!entry)return
    const e=entry
    entry=null
    current.value=[]
    e.api?.Hide()
    e.native.removeAttribute(source)
    e.host.remove()
  }
  function reset(){remove();observer?.disconnect();root?.removeEventListener('change',refresh,true);observer=null;root=null;native=null}
  function refresh(){
    if(!root||!native?.isConnected)return
    const panel=[...root.querySelectorAll('[role=dialog][aria-modal=true]')].find(n=>visible(n)&&n.querySelector('input[type=radio][name=Analytics]')&&n.querySelector('input[type=radio][name=Advertising],input[type=radio][name=SocialMedia]'))
    if(entry&&entry.panel!==panel)remove()
    const model=panel&&read(panel)
    if(!model){if(entry)remove();return}
    if(entry){
      const old=entry.model.value
      if(old.signature!==model.signature||old.close!==model.close||model.actions.some((a,i)=>a!==old.actions[i])||model.groups.some((g,i)=>g.choices.some((c,j)=>c.el!==old.groups[i]?.choices[j]?.el)))entry.model.value=model
      return
    }
    const scope=makeScope('div')
    scope.host.setAttribute(host,'')
    document.body.append(scope.host)
    entry={...scope,native,panel,model:shallowRef(model),api:null}
    native.setAttribute(source,'')
    current.value=[entry]
  }
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){reset();return}
    const el=document.querySelector('ghcc-consent')
    if(el!==native){reset();native=el}
    if(!el)return
    const nextRoot=el.shadowRoot||el
    if(root!==nextRoot){
      root?.removeEventListener('change',refresh,true)
      root=nextRoot
      observer?.disconnect()
      observer=new MutationObserver(refresh)
      observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true})
      root.addEventListener('change',refresh,true)
    }
    refresh()
  }
  const activate=(el,model)=>{
    if(entry?.model.value===model&&el?.isConnected&&!el.disabled&&el.getAttribute('aria-disabled')!=='true'){el.click();queueMicrotask(refresh)}
  }
  const Body=defineComponent({props:['entry'],setup(props){return ()=>{
      const e=props.entry
      const model=e.model.value
      const content=model.groups.map((g,i)=>h('section',{key:i,style:{display:'grid',gap:'4px'}},[
        h(TextBlock,{Text:g.title,FontWeight:'SemiBold',TextWrapping:'Wrap'}),
        ...g.description.map(paragraph),
        ...(g.choices.length?[h('div',{style:{display:'flex',gap:'16px',flexWrap:'wrap'},role:g.choices[0].el.type==='radio'?'radiogroup':'group','aria-label':g.title},g.choices.map(c=>{
          const update=value=>{if(value!==activeValue(c.el)&&(!c.el.matches('input[type=radio]')||value))activate(c.el,model)}
          const shared={key:c.el.id||c.label,IsEnabled:!c.disabled}
          if(c.el.matches('[role=switch]'))return h(ToggleSwitch,{...shared,Header:c.label,IsOn:c.selected,'onUpdate:IsOn':update})
          return h(c.el.type==='radio'?RadioButton:CheckBox,{...shared,Content:c.label,IsChecked:c.selected,GroupName:'wow-cookie-'+i,'onUpdate:IsChecked':update})
        }))]:[])
      ]))
      return h('div',{class:'wow-github-cookie-body',style:{display:'grid',gap:'12px',paddingInlineEnd:'14px',minWidth:0}},[...model.intro.map(paragraph),...content])
  }}})
  function render(Teleport){return current.value.map(e=>{
      const model=e.model.value
      const [save,reset]=model.actions
      // GitHub owns validation, dirty state, and dismissal after a save.
      // Reset must leave the dialog open. Never auto-submit on Enter.
      const invoke=action=>(_sender,args)=>{
        args.Cancel=true
        if(entry===e)activate(action,model)
      }
      return h(Teleport,{key:e.host,to:e.mount},[h(ContentDialog,{
        Title:model.title,DefaultButton:'None',
        PrimaryButtonText:controlLabel(save,e.panel),IsPrimaryButtonEnabled:!save.disabled&&save.getAttribute('aria-disabled')!=='true',
        SecondaryButtonText:reset&&controlLabel(reset,e.panel),IsSecondaryButtonEnabled:!!reset&&!reset.disabled&&reset.getAttribute('aria-disabled')!=='true',
        onPrimaryButtonClick:invoke(save),onSecondaryButtonClick:invoke(reset),
        CloseButtonText:controlLabel(model.close,e.panel),XamlRoot:e.host,
        onClosed:()=>{if(entry===e&&visible(e.panel))model.close.click();if(entry===e)remove()},
        ref:api=>{if(api&&!e.api){e.api=api;void nextTick(()=>{if(entry===e)void api.ShowAsync().catch(()=>remove())})}}
      },{default:()=>h(ScrollViewer,{
        // The package's ContentDialog disables scrolling on its template viewer.
        // Give only the preference body a vertical viewport, leaving commands fixed.
        class:'wow-github-cookie-scroll',Width:'100%',Height:'100%',MinHeight:0,
        VerticalScrollBarVisibility:'Auto',HorizontalScrollMode:'Disabled',HorizontalScrollBarVisibility:'Disabled',
        IsVerticalScrollChainingEnabled:false,IsTabStop:true
      },{default:()=>h(Body,{entry:e})})})])
    })
  }
  return {current,sync,reset,render}
}
