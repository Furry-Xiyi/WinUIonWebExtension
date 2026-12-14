import {h,shallowRef} from 'vue'
import {TextBlock} from 'winuionweb'
import {isDashboardPage} from './github-dashboard.js'
const source='data-wow-dashboard-title-source'
const host='data-wow-dashboard-title'
const timestamps='.feed-right-column .dashboard-changelog relative-time[datetime],#dashboard .news [class*=ItemDescription__] relative-time[datetime]'
const repoTitles='[class*=sidebarSection__] :is(h2,h3,[role=heading])'
const issueTitles='[data-testid^=sidebar-][data-testid$=-section] :is(h2,h3,[role=heading]),.discussion-sidebar-item .discussion-sidebar-heading:is(h2,h3,[role=heading])'
const orgTitles=':is([role=main],main) .col-md-3 > .tmp-px-md-0 :is(h2,h3,[role=heading])'
const searchTitles='[data-testid=desktop-filters] :is(h2,h3,[role=heading]),[data-testid=mobile-filters] :is(h2,h3,[role=heading])'
const sideTitles=[repoTitles,issueTitles,orgTitles,searchTitles].join(',')
const select='#dashboard .news h2,.feed-right-column .dashboard-changelog h2,nav[data-testid=dashboard-repositories] [data-component="NavList.GroupHeading"] > span:first-child,'+timestamps+','+sideTitles
export const dashboardTitleCss=`[${source}]{display:none!important}[data-wow-dashboard-title-source=time]{display:inline!important;position:absolute!important;opacity:0!important;pointer-events:none!important}[${host}]{display:inline-block;min-width:0;max-width:100%;vertical-align:baseline}`
export const dashboardTitleShadowCss=`:host([${host}]) .win-text-block{max-width:100%;overflow-wrap:anywhere}`
function sideKind(node){
  const p=location.pathname.split('/').filter(Boolean)
  if(node.matches(repoTitles)&&p.length===2)return 'repo'
  if(node.matches(issueTitles)&&p.length===4&&['pull','issues'].includes(p[2])&&/^\d+$/.test(p[3]))return 'issue'
  if(node.matches(searchTitles)&&location.pathname==='/search')return 'search'
  if(node.matches(orgTitles)&&p.length===1&&document.querySelector('nav.js-profile-tab-count-container a[href="/orgs/'+p[0]+'/people"]'))return 'org'
  return null
}
function inScope(node){return node.matches(sideTitles)?!!sideKind(node):isDashboardPage()}
function read(node){
  if(!inScope(node))return
  if(node.closest('.sr-only,.visually-hidden,[class*="VisuallyHidden"]')||(!node.hasAttribute(source)&&(node.getBoundingClientRect().width<3||node.getBoundingClientRect().height<3)))return
  if((node.hasAttribute(source)?node.parentElement:node)?.closest('[hidden],[inert],[aria-hidden=true]')||node.querySelector('a[href],button,input,svg,img,[role=button]'))return
  const datetime=node.localName==='relative-time'?node.getAttribute('datetime'):null
  const shadowText=datetime&&node.shadowRoot?.querySelector('span')?.textContent
  const title=(shadowText||node.textContent).trim().replace(/\s+/g,' ')
  if(!title||title.length>150)return
  const style=getComputedStyle(node)
  const level=/^h[1-6]$/.test(node.localName)?Number(node.localName[1]):node.getAttribute('role')==='heading'?Number(node.getAttribute('aria-level'))||2:null
  return {title,side:sideKind(node),datetime,timeLabel:datetime?node.getAttribute('title')||null:null,level,font:parseFloat(style.fontSize)||14,weight:style.fontWeight||'600'}
}
export function createDashboardTitle({makeScope}){
  const current=shallowRef([])
  const entries=new Map()
  function clear(e){
    e.watch?.disconnect()
    if(e.state.value.datetime){
      if(e.originalAria===null)e.node.removeAttribute('aria-hidden')
      else e.node.setAttribute('aria-hidden',e.originalAria)
    }
    e.node.removeAttribute(source);e.host.remove();entries.delete(e.node)
  }
  function reset(){for(const e of [...entries.values()])clear(e);current.value=[]}
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){if(entries.size)reset();return}
    for(const e of [...entries.values()]){
      const next=e.node.isConnected&&e.host.isConnected&&e.node.matches(select)&&read(e.node)
      if(!next){clear(e);continue}
      if(JSON.stringify(next)!==JSON.stringify(e.state.value))e.state.value=next
    }
    for(const node of document.querySelectorAll(select)){
      if(entries.has(node))continue
      const plan=read(node)
      if(!plan)continue
      const scope=makeScope(plan.level?'div':'span')
      scope.host.setAttribute(host,plan.side||'')
      if(plan.level){
        scope.host.style.display='block'
        scope.host.style.margin=getComputedStyle(node).margin
      }
      node.after(scope.host)
      const e={...scope,node,state:shallowRef(plan)}
      entries.set(node,e)
      if(plan.datetime){
        e.originalAria=node.getAttribute('aria-hidden')
        node.setAttribute('aria-hidden','true')
        e.watch=new MutationObserver(()=>{
          if(!node.isConnected)return
          const next=read(node)
          if(next&&JSON.stringify(next)!==JSON.stringify(e.state.value))e.state.value=next
        })
        e.watch.observe(node,{characterData:true,subtree:true,childList:true,attributes:true,attributeFilter:['datetime','title']})
        if(node.shadowRoot)e.watch.observe(node.shadowRoot,{characterData:true,subtree:true,childList:true})
      }
      node.setAttribute(source,plan.datetime?'time':'')
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length||next.some((x,i)=>x!==current.value[i]))current.value=next
  }
  function render(Teleport){
    return current.value.map(e=>{
      const p=e.state.value
      const block=h(TextBlock,{Text:p.title,FontSize:p.font,FontWeight:p.weight,TextWrapping:p.datetime?'NoWrap':'Wrap',
        ...(p.datetime?{Foreground:'{ThemeResource TextFillColorSecondaryBrush}'}:p.level?{role:'heading','aria-level':p.level}:{})})
      return h(Teleport,{key:e.host,to:e.mount},[p.datetime?h('time',{datetime:p.datetime,title:p.timeLabel||undefined},[block]):block])
    })
  }
  return {current,sync,reset,render}
}
