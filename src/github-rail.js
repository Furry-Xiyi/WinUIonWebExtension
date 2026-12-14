import { h, shallowRef } from 'vue'
import { Border, FontIcon, InfoBadge, StackPanel } from 'winuionweb'
import { isDashboardPage } from './github-dashboard.js'

const MARK='data-wow-github-rail-card'
const HOST='data-wow-github-rail-surface'
const repoSection='[class*="sidebarSection__"]'
const issueSection=':is([id^="sidebar-"][id$="-section"],[data-testid^="sidebar-"][data-testid$="-section"],.discussion-sidebar-item)'
const dashboardRail=':is(aside,[role=complementary],#feed-right-sidebar,.feed-right-sidebar,.feed-right-column,[data-testid="dashboard-right-sidebar"])'
const sidebarRegion=':is(.Layout-sidebar,.Layout-sidebar-left,.Layout-sidebar-right,[data-component="PageLayout.Pane"],aside,[role=complementary])'
const sharedRailCards=sidebarRegion+' :is([data-component=Card],.Box,section[aria-labelledby]):has(> :is(.Box-header,h2,h3,h4,[data-component=Heading]))'
const profileSection='.Layout-sidebar .h-card :is(.js-profile-editable-area,.js-profile-editable-replace > .border-top)'
const orgSection='[role=main] .col-md-3 > .tmp-px-md-0 > div,main .col-md-3 > .tmp-px-md-0 > div'
const exploreSection='main .container-xl .Box:has(> .Box-header .Box-title)'
const activityRow='#dashboard .news [class^=List__] :is(ul[class*=Items__],ul[class*=list__]) > li[class*=Item__]'
const activityGraphic=activityRow+' :is([class*=ItemLeadingVisual__],[class*=commentIcon__])'
const GRAPHIC='data-wow-github-activity-graphic'
const ICON='data-wow-github-activity-icon'
const selector=[
  activityRow,
  profileSection,orgSection,exploreSection,sharedRailCards,
  repoSection,
  '.feed-right-column .dashboard-changelog',
  '#dashboard .news [class^=List__]',
  issueSection,
  `${dashboardRail} :is(section,[data-component=Card],.Box)`,
].join(',')

export const githubRailCss=`
[${MARK}]{isolation:isolate;background:transparent!important;border-color:transparent!important}
[${MARK}="static"]{position:relative}
[${HOST}]{position:absolute!important;inset:0;z-index:-1;pointer-events:none!important;display:block!important;margin:0!important;padding:0!important}
`
export const githubRailShadowCss=`:host([${HOST}]) .wow-bridge-scope{height:100%;width:100%;pointer-events:none}`

const graphicCss=[
  '[data-wow-github-activity-graphic]{position:relative!important;min-width:22px;min-height:20px}',
  '[data-wow-github-activity-graphic] > :not([data-wow-github-activity-icon]){visibility:hidden!important}',
  '[data-wow-github-activity-graphic=status]{margin-inline-end:4px}',
  '[data-wow-github-activity-icon]{position:absolute;inset:0;display:inline-flex;align-items:center;justify-content:center;flex:none;min-width:20px;min-height:20px;pointer-events:none}',
  '#dashboard .news [class^=List__]:has(> [data-wow-github-rail-surface=dashboard-center]) [class*=Header__]{padding:4px 10px!important;column-gap:8px!important;min-height:36px}',
  '#dashboard .news [class^=List__] > [class*=container__]{background:transparent!important;border-color:transparent!important;border-radius:4px!important}',
  '#dashboard .news [class^=List__] :is(ul[class*=Items__],ul[class*=list__],li[class*=Item__],[class*=contents__]){border-color:transparent!important;box-shadow:none!important;background:transparent!important;outline:none!important}',
  '#dashboard .news [class^=List__] :is(ul[class*=Items__],ul[class*=list__]){border:0!important;padding:0 6px 6px!important}',
  '#dashboard .news [class^=List__] li[class*=Item__]{border:0!important;margin:0 0 3px!important;padding:0!important}',
  '#dashboard .news [class^=List__] li[class*=Item__] [class*=contents__]{padding:5px 8px!important;column-gap:6px!important;row-gap:2px!important;min-height:0!important}',
  '#dashboard .news [class^=List__] [class*=ItemDescription__]{min-width:0;overflow-wrap:anywhere}'
].join('')
export const githubActivityGraphicCss=graphicCss

function mode(node) {
  if(node.closest('header,footer,dialog,[role=dialog],[role=menu],[popover],[hidden],[aria-hidden=true]'))return null
  if(node.matches(repoSection) && /^\/[^/]+\/[^/]+\/?$/.test(location.pathname))return 'repository'
  if(node.matches(issueSection) && /^\/[^/]+\/[^/]+\/(?:issues|pull)\/\d+\/?$/.test(location.pathname))return 'issue'
  const account=location.pathname.match(/^\/([a-z0-9][a-z0-9-]*)\/?$/i)?.[1]
  if(account&&node.matches(profileSection)&&node.querySelector('p,ul,a[href],h2,h3,[itemprop]'))return 'profile'
  if(account&&node.matches(orgSection)&&document.querySelector('nav.js-profile-tab-count-container a[href="/orgs/'+account+'/people"]')&&
     node.querySelector('a[href],h2,h3,[role=heading]'))return 'organization'
  if(location.pathname==='/explore'&&node.matches(exploreSection)&&node.closest(':is(.col-md-3,.col-md-4,.col-md-5,aside)'))return 'explore'
  if(node.matches(sharedRailCards)&&!node.closest('form')&&!node.querySelector(':scope > nav, form, iframe, input[type=password], [contenteditable]'))return 'shared-sidebar'
  if(isDashboardPage()&&node.matches(activityRow))return 'dashboard-row'
  if(isDashboardPage()&&node.matches('#dashboard .news [class^=List__]'))return 'dashboard-center'
  if(!isDashboardPage() || !node.closest(dashboardRail) ||
     node.closest('#dashboard-repos-container,.js-repos-container,.dashboard-repos') ||
     node.parentElement?.closest('section,[data-component=Card],.Box')?.closest(dashboardRail))return null
  return node.querySelector('h2,h3,h4,[role=heading]')?'dashboard':null
}

export function createGithubRail({makeScope}) {
  const current=shallowRef([])
  const entries=new Map(),graphics=new Map(),visibleGraphics=shallowRef([])
  function clearGraphic(entry){entry.node.removeAttribute(GRAPHIC);entry.host.remove();graphics.delete(entry.node)}
  function readGraphic(node){
    const svg=node.querySelector('svg.octicon')
    if(!svg||node.querySelector('a,button,input'))return null
    const glyph=[...svg.classList].find(x=>x.startsWith('octicon-'))?.slice(8)
    if(glyph==='comment'){
      const value=node.querySelector('span')?.textContent.trim()
      return value&&/^\d{1,4}$/.test(value)?{comment:Number(value)}:null
    }
    const type={'issue-opened':'\uE946','issue-closed':'\uE73E','git-pull-request':'\uE8AD','git-merge':'\uE8AD','git-pull-request-closed':'\uE8BB'}[glyph]
    if(!type)return null
    return {type,stroke:getComputedStyle(svg).color}
  }
  function syncGraphics(){
    for(const e of graphics.values()){
      const next=e.node.isConnected&&e.host.isConnected&&isDashboardPage()&&readGraphic(e.node)
      if(!next){clearGraphic(e);continue}
      if(JSON.stringify(next)!==JSON.stringify(e.state.value))e.state.value=next
    }
    if(isDashboardPage())for(const node of document.querySelectorAll(activityGraphic)){
      if(graphics.has(node))continue
      const plan=readGraphic(node)
      if(!plan)continue
      const scope=makeScope('span');scope.host.setAttribute(ICON,plan.type?'status':'comments');scope.host.setAttribute('aria-hidden','true')
      node.append(scope.host);node.setAttribute(GRAPHIC,plan.type?'status':'comments');graphics.set(node,{...scope,node,state:shallowRef(plan)})
    }
    const next=[...graphics.values()]
    if(next.length!==visibleGraphics.value.length||next.some((e,i)=>e!==visibleGraphics.value[i]))visibleGraphics.value=next
  }
  function clear(entry){
    entry.node.removeAttribute(MARK)
    entry.host.remove()
    entries.delete(entry.node)
  }
  function reset(){for(const entry of entries.values())clear(entry);for(const entry of graphics.values())clearGraphic(entry);current.value=[];visibleGraphics.value=[]}
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){if(entries.size)reset();return}
    syncGraphics()
    for(const entry of entries.values()){
      if(!entry.node.isConnected||!entry.host.isConnected||!entry.node.matches(selector)||!mode(entry.node))clear(entry)
    }
    for(const node of document.querySelectorAll(selector)){
      if(entries.has(node)||entries.size>=70||(!node.matches(activityRow)&&node.closest('['+MARK+']')))continue
      const kind=mode(node)
      const rect=node.getBoundingClientRect()
      if(!kind||rect.width<100||rect.height<32)continue
      const scope=makeScope('div')
      scope.host.setAttribute(HOST,kind)
      scope.host.setAttribute('aria-hidden','true')
      const marker=getComputedStyle(node).position==='static'?'static':'positioned'
      node.prepend(scope.host)
      entries.set(node,{...scope,node,marker,kind})
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length||next.some((x,i)=>x!==current.value[i]))current.value=next
  }
  function render(Teleport){
    return [...current.value.map(entry=>h(Teleport,{key:entry.host,to:entry.mount},[h(Border,{
      Width:'100%',Height:'100%',CornerRadius:['dashboard-row','dashboard-center'].includes(entry.kind)?4:8,BorderThickness:entry.kind.startsWith('dashboard-')?0:1,
      Background:'{ThemeResource CardBackgroundFillColorDefaultBrush}',
      BorderBrush:'{ThemeResource CardStrokeColorDefaultBrush}',IsHitTestVisible:false,
      ref:api=>{if(api&&entry.host.isConnected&&!entry.node.hasAttribute(MARK))entry.node.setAttribute(MARK,entry.marker)}
    })])),...visibleGraphics.value.map(e=>{const p=e.state.value;return h(Teleport,{key:e.host,to:e.mount},[
      p.type?h(FontIcon,{Glyph:p.type,FontSize:16,Foreground:p.stroke}):h(StackPanel,{Orientation:'Horizontal',Spacing:6,VerticalAlignment:'Center'},
        {default:()=>[h(FontIcon,{Glyph:'\uE8BD',FontSize:16}),h(InfoBadge,{Value:p.comment})]})
    ])})]
  }
  return {current,sync,reset,render}
}
