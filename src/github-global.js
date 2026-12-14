import { h, nextTick, shallowRef } from 'vue'
import { Expander, Flyout, FontIcon, HyperlinkButton } from 'winuionweb'

const HOST='data-wow-github-global-flyout'
const SOURCE='data-wow-github-global-menu-native'
const TRIGGER='button[data-telemetry-action="global.marketing_navigation.toggle_dropdown"][aria-controls]'
const clean=s=>String(s??'').trim().replace(/\s+/g,' ')
export const githubGlobalCss='['+SOURCE+']{display:none!important}[data-wow-github-mobile-original]{display:none!important}[data-wow-github-mobile-drawer]{display:block;width:100%;min-width:0}'
const icons={stack:'\uE7B8',copilot:'\uE945',workflow:'\uE768',shield:'\uE72E',book:'\uE82D',people:'\uE716',
  code:'\uE943','code-square':'\uE943','file-code':'\uE943',package:'\uE7B8',browser:'\uE774',organization:'\uE821',
  search:'\uE721','globe':'\uE774','issue-opened':'\uE946','git-pull-request':'\uE8AD',lock:'\uE72E',star:'\uE734'}
function link(anchor){
  const label=clean(anchor.querySelector('[class*="LinkText__"]')?.textContent||anchor.textContent)
  if(!label||anchor.protocol!=='https:'||anchor.hasAttribute('download'))return null
  const subtitle=clean(anchor.querySelector('[class*="Subtitle__"]')?.textContent)
  const octicon=[...(anchor.querySelector('svg.octicon')?.classList||[])].find(c=>c.startsWith('octicon-'))?.slice(8)
  const images=[...anchor.querySelectorAll('[class*="Thumbnail__"] img[src]')].flatMap(e=>{
    try{
      const url=new URL(e.src)
      return url.protocol==='https:'&&url.hostname==='github.githubassets.com'?[{url:url.href,dark:e.className.includes('DarkImage')}]:[]
    }catch{return []}
  })
  return {anchor,label,subtitle,images,glyph:icons[octicon]}
}
function collect(button){
  const panel=document.getElementById(button.getAttribute('aria-controls'))
  if(!panel?.matches('[class*="Dropdown__"]')||panel.parentElement!==button.parentElement)return null
  const outer=panel.querySelector('ul[class*="Groups__"]')
  if(!outer||panel.querySelector('form,input,textarea,button,[role=menuitemcheckbox]'))return null
  const groups=[]
  const seen=new Set()
  for(const group of outer.querySelectorAll(':scope > li')){
    const rows=[]
    for(const a of group.querySelectorAll('a[href]')){
      const record=link(a)
      if(!record)return null
      rows.push(record);seen.add(a)
    }
    if(rows.length)groups.push({label:clean(group.querySelector('[class*="GroupTitle__"]')?.textContent),rows})
  }
  const extra=[]
  for(const a of panel.querySelectorAll('a[href]')){
    if(seen.has(a))continue
    const record=link(a)
    if(!record)return null
    extra.push(record)
  }
  if(extra.length)groups.push({label:'',rows:extra})
  if(!groups.length||groups.length>10||groups.reduce((sum,group)=>sum+group.rows.length,0)>70)return null
  return {button,panel,groups}
}

export function createGithubGlobal({makeScope}){
  const scope=makeScope('div')
  scope.host.setAttribute(HOST,'')
  const content=document.createElement('div')
  content.dataset.wowGithubGlobalContent=''
  const current=shallowRef(null)
  let controller=null,flyout=null,recent=null
  function finish(){
    const entry=current.value
    if(!entry)return
    current.value=null
    entry.panel.removeAttribute(SOURCE)
    if(entry.previous===null)entry.button.removeAttribute('aria-expanded')
    else entry.button.setAttribute('aria-expanded',entry.previous)
    recent={btn:entry.button,time:performance.now()}
  }
  function hide(){if(flyout?.IsOpen)flyout.Hide();else finish()}
  function handle(e){
    if(innerWidth<900||!flyout||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
    const keyboard=e.type==='keydown'
    if(keyboard&&e.key==='Escape'&&current.value){
      e.preventDefault();e.stopImmediatePropagation();hide();return
    }
    if(keyboard?(e.repeat||!['Enter',' ','ArrowDown'].includes(e.key)):e.button!==0)return
    const btn=e.composedPath().find(n=>n instanceof Element&&n.matches(TRIGGER))
    if(!btn)return
    if(current.value?.button===btn||(!keyboard&&recent?.btn===btn&&performance.now()-recent.time<170)){
      e.preventDefault();e.stopImmediatePropagation();hide();return
    }
    const state=collect(btn)
    if(!state||current.value||btn.getAttribute('aria-expanded')==='true')return
    e.preventDefault();e.stopImmediatePropagation()
    const entry={...state,previous:btn.getAttribute('aria-expanded')}
    current.value=entry
    state.panel.setAttribute(SOURCE,'')
    btn.setAttribute('aria-expanded','true')
    void nextTick(()=>{
      if(current.value===entry&&btn.isConnected)flyout.ShowAt(btn)
      else if(current.value===entry)finish()
    })
  }
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){if(controller)reset();return}
    if(!scope.host.isConnected)document.body.append(scope.host)
    if(!controller){
      controller=new AbortController()
      for(const event of ['click','keydown'])document.addEventListener(event,handle,{capture:true,signal:controller.signal})
      window.addEventListener('resize',()=>{if(innerWidth<900)hide()},{signal:controller.signal})
    }
    if(current.value&&!current.value.button.isConnected)hide()
  }
  function reset(){controller?.abort();controller=null;hide();finish();scope.host.remove()}
  function render(Teleport){
    const state=current.value
    const grid=renderGroups(state?.groups)
    return [
      h(Teleport,{to:scope.mount},[h(Flyout,{
        Content:content,Placement:'BottomEdgeAlignedLeft',ref:api=>{flyout=api},onClosed:finish,
        LightDismissOverlayMode:'Off',FlyoutPresenterStyle:{Padding:12,CornerRadius:8,MaxWidth:innerWidth-22}
      })]),
      h(Teleport,{to:content},[grid])
    ]
  }
  return {...scope,sync,reset,render}
}
const mobileTrigger='button[data-telemetry-action="global.marketing_header.toggle_menu"]'
export const isGithubMobileSource=el=>!!el.closest('[data-wow-github-mobile-original]')
function renderGroups(groups){
  return h('div',{class:'wow-github-menu-groups'},groups?.map((group,index)=>h('section',{key:index,class:'wow-github-menu-section'},[
      group.label?h('div',{class:'wow-github-menu-title'},group.label):null,
      ...group.rows.map(row=>h(HyperlinkButton,{
        key:row.anchor.href+row.label,Padding:6,NavigateUri:row.anchor.href,TargetName:row.anchor.target||'_self',
        HorizontalContentAlignment:'Stretch',Foreground:'{ThemeResource TextFillColorPrimaryBrush}',
        onClick:(_sender,args)=>{
          const event=args?.OriginalEvent
          if(!event||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0||!row.anchor.isConnected)return
          args.Handled=true
          row.anchor.click()
        }
      },{default:()=>h('span',{class:'wow-github-menu-linkbody'},[
        ...row.images.map(im=>h('img',{
          class:'wow-github-menu-image '+(im.dark?'wow-github-menu-image-dark':'wow-github-menu-image-light'),
          key:im.url,src:im.url,alt:'',loading:'lazy'
        })),
        h('span',{class:'wow-github-menu-linktitle'},[
          row.glyph?h(FontIcon,{Glyph:row.glyph,FontSize:15,'aria-hidden':'true'}):null,
          h('span',row.label)
        ]),
        row.subtitle?h('span',{class:'wow-github-menu-linksubtitle'},row.subtitle):null
      ])}))
    ]))??[])
}
export function createGithubMobile({makeScope}){
  const current=shallowRef([])
  let entry=null
  function reset(){
    if(!entry)return
    const e=entry;entry=null;e.observer.disconnect();e.list.removeAttribute("data-wow-github-mobile-original");e.host.remove();current.value=[]
  }
  function sync(enabled){
    if(!enabled||location.hostname!=="github.com"||innerWidth>=900){reset();return}
    const opener=document.querySelector(mobileTrigger)
    if(opener?.getAttribute("aria-expanded")!=="true"){reset();return}
    const list=[...document.querySelectorAll('nav[aria-label="Global"] > ul')].find(x=>x.querySelector(TRIGGER))
    if(!list){reset();return}
    function model(){
      const result=[]
      for(const li of list.children){
        const btn=li.querySelector(TRIGGER)
        if(btn){const info=collect(btn);if(!info)return null;result.push({...info,label:clean(btn.firstChild?.textContent||btn.textContent),open:btn.getAttribute("aria-expanded")==="true"});continue}
        const a=li.querySelector(":scope > a[href],:scope > div > a[href]")
        const info=a&&link(a)
        if(!info||li.querySelector("button"))return null
        result.push({anchor:a,label:info.label,groups:[{label:"",rows:[info]}]})
      }
      return result.length?result:null
    }
    if(entry?.list===list){entry.refresh();return}
    reset();const items=model();if(!items||!list.offsetWidth)return
    const scope=makeScope("div");scope.host.setAttribute("data-wow-github-mobile-drawer","");list.after(scope.host)
    const e={...scope,list,items:shallowRef(items),sig:""}
    e.refresh=()=>{if(entry!==e)return;const next=model();if(!next){reset();return};const sig=JSON.stringify(next.map(x=>[x.label,x.open,x.groups.map(g=>g.rows.map(y=>y.anchor.href))]));if(e.sig!==sig){e.sig=sig;e.items.value=next}}
    e.observer=new MutationObserver(e.refresh);e.observer.observe(list,{subtree:true,childList:true,attributes:true,attributeFilter:["aria-expanded","href"]})
    list.setAttribute("data-wow-github-mobile-original","");entry=e;current.value=[e];e.refresh()
  }
  function render(Teleport){return current.value.map(e=>h(Teleport,{key:e.host,to:e.mount},e.items.value.map(item=>item.button?h(Expander,{key:item.label,Header:item.label,Width:"100%",IsExpanded:item.open,Padding:4,
    "onUpdate:IsExpanded":value=>{if(item.button.isConnected&&(item.button.getAttribute("aria-expanded")==="true")!==value){item.button.click();queueMicrotask(e.refresh)}}
  },{default:()=>renderGroups(item.groups)}):renderGroups(item.groups))))}
  return {current,sync,reset,render}
}
export const githubGlobalShadowCss=[
  '.wow-github-menu-groups{display:flex;flex-wrap:wrap;gap:12px;max-width:calc(100vw - 55px);max-height:min(70vh,650px);overflow:auto}',
  '.wow-github-menu-section{display:flex;flex:0 1 205px;flex-direction:column;gap:3px;min-width:158px;max-width:228px}',
  '.wow-github-menu-groups .win-hyperlink-button{width:100%;box-sizing:border-box;white-space:normal;text-align:start;text-decoration:none}',
  '.wow-github-menu-title{padding:5px 7px;font-size:12px;font-weight:600;opacity:.72}',
  '.wow-github-menu-linkbody{display:flex;flex-direction:column;width:100%;min-width:0;gap:4px}',
  '.wow-github-menu-linktitle{display:flex;align-items:center;gap:6px;min-width:0;font-weight:600;white-space:normal}',
  '.wow-github-menu-linksubtitle{font-size:12px;line-height:1.35;opacity:.77;white-space:normal}',
  '.wow-github-menu-image{display:block;width:100%;height:auto;max-height:86px;object-fit:cover;border-radius:4px}',
  ':host([data-wow-github-mobile-drawer]) .wow-github-menu-groups{display:block;max-width:100%;max-height:none;overflow:visible}',
  ':host([data-wow-github-mobile-drawer]) .wow-github-menu-section{max-width:100%;min-width:0}',
  '.theme-dark .wow-github-menu-image-light,.theme-light .wow-github-menu-image-dark{display:none}'
].join('')
