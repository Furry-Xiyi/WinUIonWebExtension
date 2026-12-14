import { h, shallowRef } from 'vue'
import { InfoBar, HyperlinkButton } from 'winuionweb'
import { isDashboardPage } from './github-dashboard.js'

const SOURCE='data-wow-github-info-original'
const HOST='data-wow-github-info'
const selector='#dashboard .copilotPreview-disabled,.flash.flash-full.flash-warn,main :is(.flash[role=alert],.flash[role=status],[data-component=Banner]),[role=main] :is(.flash[role=alert],.flash[role=status],[data-component=Banner])'
export const githubInfoCss='['+SOURCE+']{display:none!important}['+HOST+']{display:block;min-width:0;max-width:100%;margin-block:var(--wow-github-info-margin,0)}'
export const githubInfoShadowCss=':host(['+HOST+']) :is(.wow-bridge-scope,.win-infobar){width:100%;min-width:0;max-width:100%;box-sizing:border-box}'
const clean=s=>String(s??'').trim().replace(/\s+/g,' ')
function inspect(node){
  if(node.matches('#dashboard .copilotPreview-disabled')){
    if(!isDashboardPage()||node.querySelector('form,input,textarea,select,[contenteditable]'))return null
    const dismiss=node.querySelector('button.copilotPreview-disabled__dismiss')
    const notice=node.querySelector('.copilotPreview-disabled__left')||node.querySelector(':scope > span')
    const links=[...node.querySelectorAll('a[href]')].filter(x=>!x.closest('template'))
    const link=links[0]
    const title=clean(notice?.textContent)
    const detail=node.parentElement?.querySelector('.copilotPreview-disabled__message')||node.parentElement?.parentElement?.querySelector('.copilotPreview-disabled__message')
    const safeDetail=detail&&!detail.querySelector('a,button,form,input,textarea')?detail:null
    const message=clean(safeDetail?.textContent)||title
    if(!dismiss||!message||message.length>500||links.length>1||node.querySelectorAll('button').length!==1||
       (link&&(!/^https:$/.test(link.protocol)||link.origin!==location.origin||link.hasAttribute('download'))))return null
    return {title:safeDetail?title:'',message,severity:'Informational',dismiss,link,detail:safeDetail,action:clean(link?.textContent)}
  }
  // Preserve items with links, disclosure, authentication or actions until an
  // interaction-preserving template exists; only replace passive notices here.
  if(node.querySelector('a[href],form,button,input,select,textarea,[contenteditable],[tabindex]:not([tabindex="-1"])')||
    node.querySelector('img,picture,video,pre')||node.closest('[aria-busy=true]'))return null
  const titleNode=node.querySelector('[data-component="Banner.Title"],[class*="Banner-Title"],:scope > strong')
  const title=clean(titleNode?.textContent)
  const text=clean(node.innerText||node.textContent)
  const message=title&&text.startsWith(title)?text.slice(title.length).trim():text
  if(!message||message.length>800)return null
  const key=[node.getAttribute('data-variant'),node.getAttribute('data-severity'),node.getAttribute('class')].join(' ').toLowerCase()
  const severity=/danger|error/.test(key)?'Error':/warning|warn/.test(key)?'Warning':/success/.test(key)?'Success':'Informational'
  return {title,message,severity}
}
export function createGithubInfo({makeScope}){
  const current=shallowRef([])
  const entries=new Map()
  function remove(entry){
    entry.node.removeAttribute(SOURCE)
    entry.state.value.detail?.removeAttribute(SOURCE)
    entry.host.remove()
    entries.delete(entry.node)
  }
  function reset(){for(const entry of entries.values())remove(entry);current.value=[]}
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){if(entries.size)reset();return}
    for(const entry of entries.values()){
      const plan=entry.node.isConnected&&!entry.node.hidden&&inspect(entry.node)
      if(!plan||!entry.host.isConnected){remove(entry);continue}
      if(Object.keys(plan).some(key=>plan[key]!==entry.state.value[key])){
        if(plan.detail!==entry.state.value.detail){entry.state.value.detail?.removeAttribute(SOURCE);plan.detail?.setAttribute(SOURCE,'')}
        entry.state.value=plan
      }
    }
    for(const node of document.querySelectorAll(selector)){
      if(entries.has(node)||!node.getClientRects().length||node.closest('['+SOURCE+']'))continue
      const plan=inspect(node)
      if(!plan)continue
      const scope=makeScope('div')
      scope.host.setAttribute(HOST,'')
      scope.host.style.setProperty('--wow-github-info-margin',getComputedStyle(node).marginBlock)
      node.after(scope.host)
      node.setAttribute(SOURCE,'')
      plan.detail?.setAttribute(SOURCE,'')
      entries.set(node,{...scope,node,state:shallowRef(plan)})
    }
    const list=[...entries.values()]
    if(list.length!==current.value.length||list.some((x,i)=>x!==current.value[i]))current.value=list
  }
  function render(Teleport){
    return current.value.map(entry=>{
      const p=entry.state.value
      return h(Teleport,{key:entry.host,to:entry.mount},[h(InfoBar,{
        IsOpen:true,IsClosable:!!p.dismiss,Severity:p.severity,Title:p.title,Message:p.message,
        onCloseButtonClick:()=>{if(p.dismiss?.isConnected)p.dismiss.click()},
        ActionButton:p.link&&p.action?h(HyperlinkButton,{Content:p.action,NavigateUri:p.link.href,TargetName:p.link.target||'_self',
          onClick:(_sender,args)=>{const e=args?.OriginalEvent;if(e&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey&&e.button===0&&p.link.isConnected){args.Handled=true;p.link.click()}}}):null
      })])
    })
  }
  return {current,sync,reset,render}
}
