import { h, shallowRef } from 'vue'
import { Expander, FontIcon, NavigationView, PersonPicture, Button } from 'winuionweb'
import { dashboardImage, dashboardKind, dashboardLinkIsEligible, dashboardNavigation } from './github-dashboard.js'

const SOURCE='data-wow-github-nav-source'
const HOST='data-wow-github-nav'
const MARKET_SOURCE='data-wow-github-marketplace-source'
const repoLinks='a[data-tab-item][href]'
const readmeLinks='a[data-telemetry-action^="repo.overview.view_"][href]'
const orgNavigation='nav.js-profile-tab-count-container.UnderlineNav'
const workflowNavigation='nav:has(a[href*="/actions/workflows/"])'
const insightNavigation='nav[data-component="Sidebar.Main"]:has(a[href$="/pulse"])'
const discussionNavigation='nav.NavigationList:has(a[href*="/discussions/categories/"])'
const managementNavigation='nav[data-component="Sidebar.Main"]:has([data-component="Sidebar.DisclosurePanel"] a[href$="/actions/caches"])'
const orgViewsNavigation='nav[data-component="Sidebar.Main"]:has(a[href="?q="])'
const searchNavigation=':is([data-testid="desktop-filters"],[data-testid="mobile-filters"]) [data-testid="kind-group"] > ul'
const searchFacetNavigation=':is([data-testid="desktop-filters"],[data-testid="mobile-filters"]) [data-component="ActionList.Group"]:has(>ul >li>a[href*="language%3A"]),:is([data-testid="desktop-filters"],[data-testid="mobile-filters"]) [data-component="ActionList.Group"]:has(>ul >li>a[href*="&state="])'
const facetLists=searchFacetNavigation.split(',').map(x=>x+' > ul').join(',')
const releaseSections='nav[data-component="Sidebar.Main"] > [data-component="Sidebar.Section"]:has(a[href$="/tags"])'
const releaseOutline='nav[data-component="Sidebar.Main"] [class^="Items__"]:has(a[href^="#release-"])'
const issueLists='nav[data-component="NavList"]:has(a[data-component="NavList.Item"][href*="/issues"])'
const securityNavigation='nav[aria-labelledby] > nav-list:has(a[href$="/security/advisories"])'
const orgProjectsNavigation='nav.NavigationList:has(a[href*="/projects?query="])'
const advisoryNavigation='ul.filter-list[data-pjax]:has(>li>a[href^="/advisories?query="])'
const marketplaceGroups='nav[data-component="Sidebar.Main"] [class^="Items__"]:has(a[href^="/marketplace?type="])'
const sharedSidebar=':is(.Layout-sidebar,.Layout-sidebar-left,.Layout-sidebar-right,[data-component="PageLayout.Pane"],aside,[role=complementary]) :is(nav[data-component="NavList"],nav[data-component="Sidebar.Main"],nav[aria-label],nav[aria-labelledby])'
const specializedNavigation='nav:has('+repoLinks+'),nav:has('+readmeLinks+'),'+orgNavigation+','+workflowNavigation+','+insightNavigation+','+discussionNavigation+','+managementNavigation+','+orgViewsNavigation+','+searchNavigation+','+facetLists+','+releaseSections+','+releaseOutline+','+issueLists+','+securityNavigation+','+orgProjectsNavigation+','+advisoryNavigation+','+marketplaceGroups+','+dashboardNavigation
const navigation=sharedSidebar+','+specializedNavigation
const isSearchNav=kind=>kind==='search-kinds'||kind==='search-facets'
const isDashboardNav=kind=>kind.startsWith('dashboard-')
const isPartialNav=kind=>isSearchNav(kind)||kind==='dashboard-repository-list'
const isLeft=kind=>kind==='shared-sidebar'||isDashboardNav(kind)||kind==='workflows'||kind==='insight'||kind==='discussion'||kind==='management'||kind==='organization-views'||isSearchNav(kind)||kind==='issue-pages'||kind==='release-pages'||kind==='release-outline'||kind==='security-sidebar'||kind==='org-projects'||kind==='advisory-filters'||kind==='marketplace-group'
const symbols={
  code:'\uE943', issues:'\uE946', 'pull-requests':'\uE8AD', actions:'\uE768',
  projects:'\uE80A', wiki:'\uE82D', security:'\uEA18', 'security-and-quality':'\uEA18',
  insights:'\uE9D9', settings:'\uE713', discussions:'\uE8BD',
  overview:'\uE77B', repositories:'\uE8B7', packages:'\uE7B8', stars:'\uE734', people:'\uE716', sponsoring:'\uEB51',
  'all-workflows':'\uE7C4',
  'security/policy':'\uEA18','security/advisories':'\uE7BA',
  view_readme:'\uE82D', view_license:'\uE8A5', view_contributing:'\uE8A5',
}
export const isGitHubNavSource=el=>!!el.closest('['+SOURCE+'],['+MARKET_SOURCE+']')
export const githubNavCss=`
[${SOURCE}]{position:absolute!important;inline-size:100%!important;visibility:hidden!important;pointer-events:none!important}
[${SOURCE}] *{visibility:hidden!important;pointer-events:none!important}
[${SOURCE}^=dashboard-]{inline-size:0!important;block-size:0!important;overflow:clip!important;margin:0!important;padding:0!important}
[data-wow-search-kind-original],[${MARKET_SOURCE}]{display:none!important}
[${HOST}]{display:block;box-sizing:border-box;width:100%;max-width:100%;min-width:0;min-height:48px}
`
export const githubNavShadowCss=`
:host([${HOST}=dashboard-home]) .wow-dashboard-pin .win-button-content-presenter{padding:0!important;max-width:none!important;max-height:none!important;justify-content:center}
:host([${HOST}=dashboard-home]) .wow-bridge-scope{position:relative}
:host([${HOST}=dashboard-home]) .win-nav-item{height:36px!important;box-sizing:border-box;padding-inline-end:42px}
:host([${HOST}=dashboard-home]) .wow-dashboard-pin{position:absolute!important;inset-inline-end:4px;top:calc(var(--wow-pin-index) * 40px + 5px);inline-size:30px!important;block-size:30px!important;min-width:0!important;min-height:0!important;z-index:1}
:host([${HOST}]) .win-nav-shell {width:100%;min-width:0;max-width:100%}
:host([${HOST}]) .win-nav-content {display:none}
:host(:is([data-wow-github-nav-pane],[${HOST}=workflows],[${HOST}=insight],[${HOST}=discussion],[${HOST}=management],[${HOST}=organization-views],[${HOST}=search-kinds],[${HOST}=search-facets],[${HOST}=issue-pages],[${HOST}=release-pages],[${HOST}=release-outline],[${HOST}=security-sidebar],[${HOST}=org-projects],[${HOST}=advisory-filters],[${HOST}=marketplace-group],[${HOST}=dashboard-repos],[${HOST}=dashboard-shortcuts],[${HOST}=dashboard-home],[${HOST}=dashboard-repository-list],[${HOST}=dashboard-drawer])) :is(.win-nav-shell,.win-nav-left-panel,.win-nav-left-scrollable) {
  width:100%;height:auto;max-height:none;min-height:0;min-width:0;margin:0;padding:0;overflow:visible
}
:host(:is([data-wow-github-nav-pane],[${HOST}=workflows],[${HOST}=insight],[${HOST}=discussion],[${HOST}=management],[${HOST}=organization-views],[${HOST}=search-kinds],[${HOST}=search-facets],[${HOST}=issue-pages],[${HOST}=release-pages],[${HOST}=release-outline],[${HOST}=dashboard-repos],[${HOST}=dashboard-shortcuts],[${HOST}=dashboard-home],[${HOST}=dashboard-repository-list],[${HOST}=dashboard-drawer])) .win-nav-left-panel {flex:1 1 100%;background:transparent}
:host(:is([data-wow-github-nav-pane],[${HOST}=workflows],[${HOST}=insight],[${HOST}=discussion],[${HOST}=management],[${HOST}=organization-views],[${HOST}=search-kinds],[${HOST}=search-facets],[${HOST}=issue-pages],[${HOST}=release-pages],[${HOST}=release-outline],[${HOST}=dashboard-repos],[${HOST}=dashboard-shortcuts],[${HOST}=dashboard-home],[${HOST}=dashboard-repository-list],[${HOST}=dashboard-drawer])) .win-nav-item {padding-block:2px;min-height:32px;height:auto}
:host(:is([data-wow-github-nav-pane],[${HOST}=workflows],[${HOST}=insight],[${HOST}=discussion],[${HOST}=management],[${HOST}=organization-views],[${HOST}=search-kinds],[${HOST}=search-facets],[${HOST}=issue-pages],[${HOST}=release-pages],[${HOST}=release-outline],[${HOST}=dashboard-repos],[${HOST}=dashboard-shortcuts],[${HOST}=dashboard-home],[${HOST}=dashboard-repository-list],[${HOST}=dashboard-drawer])) .win-nav-item .label {white-space:normal!important;overflow-wrap:anywhere}
:host(:is([data-wow-github-nav-pane],[${HOST}=workflows],[${HOST}=insight],[${HOST}=discussion],[${HOST}=management],[${HOST}=organization-views],[${HOST}=search-kinds],[${HOST}=search-facets],[${HOST}=issue-pages],[${HOST}=release-pages],[${HOST}=release-outline],[${HOST}=dashboard-repos],[${HOST}=dashboard-shortcuts],[${HOST}=dashboard-home],[${HOST}=dashboard-repository-list],[${HOST}=dashboard-drawer])) .win-nav-left-scrollable :is(.win-scroll-view,.win-scroll-presenter) {height:auto;max-height:none;overflow:visible}
`

function collect(nav) {
  const workflowBase=location.pathname.match(/^\/[^/]+\/[^/]+\/actions(?=\/|$)/)?.[0]
  const isWorkflow=!!workflowBase&&nav.matches(workflowNavigation)&&!!nav.getAttribute('aria-label')&&nav.querySelector('a[href="'+workflowBase+'"]')
  if(isWorkflow&&(nav.querySelector('button,[role=button],form')||nav.querySelectorAll('a[href]').length>28))return null
  const repoBase=location.pathname.match(/^\/[^/]+\/[^/]+/)?.[0]
  const insight=!!repoBase&&nav.matches(insightNavigation)&&!!nav.querySelector('a[href="'+repoBase+'/pulse"]')
  if(insight&&nav.querySelector('button,[role=button],form'))return null
  const discussion=!!repoBase&&location.pathname.startsWith(repoBase+'/discussions')&&nav.matches(discussionNavigation)&&!!nav.getAttribute('aria-label')&&!!nav.querySelector('a[href="'+repoBase+'/discussions"]')
  if(discussion&&nav.querySelector('button,[role=button],form'))return null
  const management=!!workflowBase&&nav.matches(managementNavigation)&&!!nav.querySelector('a[href="'+workflowBase+'/caches"]')
  let toggle=management?nav.querySelector('button[id^="disclosure-trigger-"][aria-expanded]'):null
  if(management&&(!toggle||nav.querySelectorAll('button,form,[role=button]').length!==1))return null
  const orgViews=/^\/orgs\/[^/]+\/repositories\/?$/.test(location.pathname)&&nav.matches(orgViewsNavigation)&&!!nav.getAttribute('aria-label')
  if(orgViews&&nav.querySelector('button,[role=button],form'))return null
  const searchKinds=location.pathname==='/search'&&nav.matches(searchNavigation)
  const searchFacets=location.pathname==='/search'&&nav.matches(facetLists)
  if((searchKinds||searchFacets)&&nav.querySelector('form,input,textarea,select'))return null
  const releases=!!repoBase&&/^\/(?:releases|tags)(?:\/|$)/.test(location.pathname.slice(repoBase.length))&&nav.matches(releaseSections)
  const outline=!!repoBase&&location.pathname===repoBase+'/releases'&&nav.matches(releaseOutline)
  const issuePages=!!repoBase&&/^\/(?:issues|projects|labels|milestones)(?:\/|$)/.test(location.pathname.slice(repoBase.length))&&nav.matches(issueLists)
  if((releases||outline||issuePages)&&nav.querySelector('button,[role=button],form'))return null
  const securitySide=!!repoBase&&/^\/security(?:\/|$)/.test(location.pathname.slice(repoBase.length))&&nav.matches(securityNavigation)
  const orgProjects=/^\/orgs\/[^/]+\/projects\/?$/.test(location.pathname)&&nav.matches(orgProjectsNavigation)
  if((securitySide||orgProjects)&&nav.querySelector('button,[role=button],form'))return null
  const advisory=location.pathname==='/advisories'&&nav.matches(advisoryNavigation)
  if(advisory&&nav.querySelector('button,[role=button],form'))return null
  const marketplace=location.pathname==='/marketplace'&&nav.matches(marketplaceGroups)
  const marketPanel=marketplace?nav.closest('[data-component="Sidebar.DisclosurePanel"]'):null
  const marketHeader=marketPanel?.previousElementSibling
  if(marketplace){
    if(nav.querySelector('button,[role=button],form')||!marketHeader?.matches('[class^=GroupHeader__]')||marketHeader.querySelectorAll('button').length!==1)return null
    toggle=marketHeader.querySelector('button[aria-expanded]')
    if(!toggle)return null
  }
  const dashboard=nav.matches(dashboardNavigation)?dashboardKind(nav):null
  if(dashboard){
    if(nav.querySelector('input,select,form,[role=menu],[contenteditable]'))return null
    const actions=[...nav.querySelectorAll('button,[role=button]')]
    if(actions.some(node=>dashboard==='dashboard-repository-list'?!node.matches('button[data-testid=dynamic-side-panel-items-show-more]'):
      dashboard==='dashboard-home'?!node.matches('button[id^=dashboard-homepage-pin-][form=dashboard-homepage-pin-form]'):true))return null
  }
  const first=nav.querySelector(repoLinks)
  const profile=first?.dataset.tabItem==='overview'&&nav.classList.contains('js-sidenav-container-pjax')
  const shared=!dashboard&&!marketplace&&!advisory&&!securitySide&&!orgProjects&&!releases&&!outline&&!issuePages&&!searchFacets&&!searchKinds&&!orgViews&&!management&&!discussion&&!insight&&!isWorkflow&&!first&&!nav.matches(orgNavigation)&&nav.matches(sharedSidebar)&&!nav.closest('header,footer,dialog,[role=dialog],[role=menu],[popover]')&&!nav.querySelector('nav,button,input,select,textarea,form,summary,[role=button],[aria-haspopup]:not([aria-haspopup=false]),[contenteditable]')
  if(!shared&&!nav.matches(specializedNavigation))return null
  const kind=shared?'shared-sidebar':dashboard|| (marketplace?'marketplace-group':advisory?'advisory-filters':securitySide?'security-sidebar':orgProjects?'org-projects':releases?'release-pages':outline?'release-outline':issuePages?'issue-pages':searchFacets?'search-facets':searchKinds?'search-kinds':orgViews?'organization-views':management?'management':discussion?'discussion':insight?'insight':isWorkflow?'workflows':nav.matches(orgNavigation)?'organization':profile?'profile':first?'repository':'files')
  const links=[...nav.querySelectorAll(kind==='organization'||isLeft(kind)?'a[href]':kind==='files'?readmeLinks:repoLinks)]
  const account=location.pathname.split('/').filter(Boolean)[0]?.toLowerCase()
  const group=location.pathname.startsWith('/orgs/')?location.pathname.split('/')[2]?.toLowerCase():account
  const rows=[]
  for (const anchor of links) {
    const href=new URL(anchor.href,location.href)
    if(shared&&(!anchor.getAttribute('href')||anchor.getAttribute('href').startsWith('#')||anchor.target&&anchor.target!=='_self'||anchor.closest('[hidden],.d-none,[aria-hidden=true]:not(['+SOURCE+'])')))return null
    if (href.origin!==location.origin || href.username || href.password || anchor.hasAttribute('download')){if(shared)return null;continue}
    if(kind==='workflows'&&href.pathname!==workflowBase&&!href.pathname.startsWith(workflowBase+'/workflows/'))return null
    if(kind==='insight'&&(!href.pathname.startsWith(repoBase+'/')||!/^\/(?:insights|pulse|community|graphs|network|forks)(?:\/|$)/.test(href.pathname.slice(repoBase.length))))return null
    if(kind==='discussion'&&href.pathname!==repoBase+'/discussions'&&!href.pathname.startsWith(repoBase+'/discussions/categories/'))return null
    if(dashboard&&!dashboardLinkIsEligible(anchor,href,kind))return null
    if(dashboard&&anchor.closest('[hidden],.d-none'))continue
    const segments=href.pathname.split('/').filter(Boolean)
    const directAccount=kind==='organization'?group:account
    const primary=segments.length===1&&segments[0].toLowerCase()===directAccount
    const orgTab=kind==='organization'&&segments.length===3&&segments[0]==='orgs'&&segments[1].toLowerCase()===group
    if(kind==='organization'&&!primary&&!orgTab)continue
    if(kind==='profile'&&!primary)continue
    if((kind==='repository'||kind==='files')&&segments.length<2)continue
    if(kind==='management'&&href.pathname!==workflowBase+'/caches'&&!href.pathname.startsWith(repoBase+'/blob/'))return null
    if(kind==='organization-views'&&(href.pathname!==location.pathname||!href.searchParams.has('q')||href.hash))return null
    if(kind==='search-kinds'&&(href.pathname!=='/search'||!href.searchParams.get('type')||!anchor.dataset.testid?.startsWith('nav-item-')))return null
    if(kind==='search-facets'&&(href.pathname!=='/search'||!href.searchParams.get('type')||(!href.searchParams.has('state')&&!href.searchParams.get('q')?.includes('language:'))))return null
    if(kind==='release-pages'&&![repoBase+'/releases',repoBase+'/tags'].includes(href.pathname))return null
    if(kind==='release-outline'&&(href.pathname!==location.pathname||!href.hash.startsWith('#release-')))return null
    if(kind==='issue-pages'&&(!href.pathname.startsWith(repoBase+'/')||!/^\/(?:issues|projects|labels|milestones)(?:\/|$)/.test(href.pathname.slice(repoBase.length))))return null
    if(kind==='security-sidebar'&&(!href.pathname.startsWith(repoBase+'/security')||!/^\/security(?:\/(?:policy|advisories))?\/?$/.test(href.pathname.slice(repoBase.length))))return null
    if(kind==='org-projects'&&(href.pathname!==location.pathname||!href.searchParams.has('query')))return null
    if(kind==='advisory-filters'&&(href.pathname!=='/advisories'||!href.searchParams.has('query')))return null
    if(kind==='marketplace-group'&&(href.pathname!=='/marketplace'||!href.searchParams.has('type')))return null
    const tag=shared?href.pathname+href.search+href.hash:dashboard?href.pathname+href.search+href.hash:kind==='marketplace-group'?href.search:kind==='advisory-filters'?href.search:kind==='security-sidebar'?href.pathname.slice(repoBase.length+1):kind==='org-projects'?href.search:kind==='release-outline'?href.hash:kind==='release-pages'?href.pathname.slice(repoBase.length+1):kind==='issue-pages'?href.pathname+href.search:kind==='search-facets'?href.search:kind==='search-kinds'?href.searchParams.get('type'):kind==='organization-views'?'query:'+href.searchParams.get('q'):kind==='management'?href.pathname.slice(repoBase.length+1):kind==='discussion'?href.pathname.slice(repoBase.length+1):kind==='insight'?href.pathname.slice(repoBase.length+1):kind==='workflows'?(href.pathname===workflowBase?'all-workflows':href.pathname.slice(workflowBase.length+1)):
      kind==='organization'?(primary?'overview':segments[2]):anchor.dataset.tabItem||anchor.dataset.telemetryAction?.split('.').at(-1)
    const caption=anchor.querySelector((securitySide||dashboard==='dashboard-home')?'.ActionListItem-label':'[data-component="ActionList.Item.Label"],[data-component="text"],.js-underlinenav-item-label') || anchor
    const counter=securitySide||shared?anchor.querySelector('.Counter,[data-component=CounterLabel]')?.textContent.trim():null
    const text=(securitySide||shared)&&counter&&caption!==anchor?caption.cloneNode(true):caption
    if(text!==caption)for(const badge of text.querySelectorAll('.Counter,[data-component=CounterLabel]'))badge.remove()
    const label=text.textContent.replace(/\s+/g,' ').trim()
    if((searchKinds||searchFacets)&&!anchor.closest('li[data-component="ActionList.Item"]'))return null
    const list=securitySide?anchor.closest('ul[role=list],ul[aria-labelledby]'):null
    const section=shared?anchor.closest('[data-component="Sidebar.Section"],[data-component="NavList.Group"],[role=group]'):null
    const sectionHeading=section?.querySelector(':scope > :is(h2,h3,h4,[data-component="NavList.GroupHeading"],[data-component="Sidebar.Heading"])')?.textContent.trim()
    const heading=(sectionHeading|| (list&&nav.contains(list)?document.getElementById(list.getAttribute('aria-labelledby')||'')?.textContent||list.parentElement.querySelector(':scope > h3.ActionList-sectionDivider-title')?.textContent:''))?.trim()||''
    const count=counter&&/^\d+$/.test(counter)&&caption!==anchor?Number(counter):null
    if(tag && label && !rows.some(row=>row.tag===tag))rows.push({anchor,tag,label,href:href.href,image:dashboard?dashboardImage(anchor):'',heading,count,
      pin:dashboard==='dashboard-home'?anchor.closest('li')?.querySelector('button[id^=dashboard-homepage-pin-]'):null,
      selected:(kind==='dashboard-drawer'&&((location.pathname==='/'&&['/','/dashboard'].includes(href.pathname))||location.pathname===href.pathname))||(kind==='marketplace-group'&&['type','category'].every(key=>href.searchParams.get(key)===new URLSearchParams(location.search).get(key)))||(kind==='release-outline'&&!!location.hash&&href.hash===location.hash)||(kind==='search-facets'&&href.search===location.search)||(kind==='search-kinds'&&href.searchParams.get('type')===new URLSearchParams(location.search).get('type'))||['page','true','location'].includes(anchor.getAttribute('aria-current'))||anchor.getAttribute('aria-selected')==='true'||anchor.classList.contains('selected')||(shared&&href.pathname===location.pathname&&href.search===location.search&&href.hash===location.hash)})
  }
  if(rows.length<(advisory||dashboard?1:2) || rows.length>(marketplace?100:advisory?40:dashboard?40:16))return null
  const selected=(kind==='release-outline'&&rows.find(row=>row.tag===location.hash)||rows.find(row=>row.selected))?.tag || null
  const items=[]
  let currentHeading=''
  for(const row of rows){
    if(row.heading&&row.heading!==currentHeading){
      items.push({Type:'NavigationViewItemSeparator',Tag:'separator:'+row.heading},
        {Type:'NavigationViewItemHeader',Tag:'header:'+row.heading,Content:row.heading})
      currentHeading=row.heading
    }
    items.push({Tag:'github:'+row.tag,Content:row.label,
    Icon:(kind==='dashboard-home'||kind==='dashboard-drawer')?h(FontIcon,{Glyph:({'/feed':'\uE8A1','/issues':'\uE946','/pulls':'\uE8AD','/repos':'\uE8B7','/repositories':'\uE8B7','/notifications':'\uE715','/explore':'\uE774','/stars':'\uE734'})[row.tag.split('?')[0]]||'\uE80F',FontSize:16,'aria-hidden':'true'}):row.image ? h(PersonPicture,{ProfilePicture:row.image,Width:16,Height:16,'aria-hidden':'true'}) : symbols[row.tag] ? h(FontIcon,{Glyph:symbols[row.tag],FontSize:16,'aria-hidden':'true'}) : undefined,
    InfoBadge:row.count===null?undefined:{Value:row.count},
    'AutomationProperties.Name':row.count===null?row.label:row.label+' '+row.count,SelectsOnInvoked:row.tag===selected})
  }
  return {kind,rows,items,toggle,marketPanel,marketHeader,expanded:toggle?.getAttribute('aria-expanded')==='true',selected,
    label:(kind==='dashboard-home'?nav.closest('nav[aria-label]')?.getAttribute('aria-label'):null) || (kind==='dashboard-repository-list'?nav.parentElement.querySelector('[data-component="NavList.GroupHeading"] > span')?.textContent.trim():null) || (marketplace&&toggle?.textContent.trim()) || nav.getAttribute('aria-label') || document.getElementById(nav.closest('[aria-labelledby]')?.getAttribute('aria-labelledby')||'')?.textContent.trim() || (kind==='dashboard-repos'?(nav.parentElement?.querySelector('h1,h2,h3')?.textContent.trim()||null):null) || (kind==='shared-sidebar'?'Sidebar':kind==='marketplace-group'?'Marketplace categories':kind==='advisory-filters'?'Advisory filters':kind==='release-outline'?'Releases on this page':kind==='release-pages'?'Releases and tags':kind==='repository'?'Repository':'Repository files')}
}

export function createGithubNav({makeScope}) {
  const current=shallowRef([])
  const entries=new Map()
  function clear(entry) {
    const {nav,host,shadow,oldAria}=entry
    const {marketHeader,marketPanel}=entry.state.value
    marketHeader?.removeAttribute(MARKET_SOURCE)
    marketPanel?.removeAttribute(MARKET_SOURCE)
    entry.observer.disconnect()
    const focus=shadow.activeElement
    nav.removeAttribute(SOURCE)
    for(const r of nav.querySelectorAll('[data-wow-search-kind-original]'))r.removeAttribute('data-wow-search-kind-original')
    if(oldAria===null)nav.removeAttribute('aria-hidden')
    else nav.setAttribute('aria-hidden',oldAria)
    nav.inert=entry.originalInert
    host.remove()
    if(focus&&marketHeader?.isConnected)entry.state.value.toggle?.focus({preventScroll:true})
    else if(focus && nav.isConnected)(entry.state.value.rows.find(row=>row.selected)?.anchor||entry.state.value.rows[0]?.anchor)?.focus({preventScroll:true})
    entries.delete(nav)
  }
  function reset() {
    for(const entry of entries.values())clear(entry)
    current.value=[]
  }
  function sync(enabled) {
    if(!enabled || location.hostname!=='github.com'){if(entries.size)reset();return}
    for(const [nav,entry] of entries) {
      if(!nav.isConnected || !entry.host.isConnected || !nav.matches(navigation))clear(entry)
    }
    for(const nav of document.querySelectorAll(navigation)) {
      const plan=collect(nav)
      const prior=entries.get(nav)
      if(!plan){if(prior)clear(prior);continue}
      if(prior){
        const old=prior.state.value
        if(old.expanded!==plan.expanded||old.toggle!==plan.toggle||old.selected!==plan.selected || old.label!==plan.label || old.rows.length!==plan.rows.length ||
          plan.rows.some((row,i)=>['anchor','tag','label','href','image','heading','count','pin'].some(key=>row[key]!==old.rows[i]?.[key])))prior.state.value=plan
        continue
      }
      if(!(plan.marketHeader||nav).getClientRects().length)continue
      const scope=makeScope('div')
      scope.host.setAttribute(HOST,plan.kind)
      if(isLeft(plan.kind))scope.host.setAttribute('data-wow-github-nav-pane','')


      const oldAria=nav.getAttribute('aria-hidden')
      const originalInert=nav.inert
      if(plan.marketPanel)plan.marketPanel.after(scope.host)
      else if(isPartialNav(plan.kind))nav.before(scope.host)
      else nav.after(scope.host)
      const entry={...scope,nav,state:shallowRef(plan),oldAria,originalInert}
      const annotate=()=>{
        const state=entry.state.value
        scope.mount.querySelector(isLeft(state.kind)?'.win-nav-left-panel':'nav.win-nav-top-bar')?.setAttribute('aria-label',state.label)
        if(isPartialNav(state.kind)&&scope.mount.querySelector('.win-nav-item[data-navigation-value]')){
          const rows=new Set(state.rows.map(row=>row.anchor.closest('li[data-component="ActionList.Item"]')).filter(Boolean))
          for(const old of nav.querySelectorAll('[data-wow-search-kind-original]'))if(!rows.has(old))old.removeAttribute('data-wow-search-kind-original')
          for(const row of rows)if(!row.hasAttribute('data-wow-search-kind-original')&&!row.querySelector('button'))row.setAttribute('data-wow-search-kind-original','')
        }
        for(const node of scope.mount.querySelectorAll('.win-nav-item[data-navigation-value]')) {
          const label=node.querySelector('.label')?.textContent.trim()
          const row=state.rows.find(item=>item.label===label)
          if(row?.tag===state.selected && row)node.setAttribute('aria-current',state.kind==='release-outline'?'location':'page')
          else node.removeAttribute('aria-current')
        }
      }
      entry.observer=new MutationObserver(annotate)
      entry.observer.observe(scope.mount,{subtree:true,childList:true,characterData:true})
      entry.annotate=annotate
      entries.set(nav,entry)
      const newTab=event=>{
        if(event.type==='click' && !event.ctrlKey && !event.metaKey && !event.shiftKey)return
        if(event.type==='auxclick' && event.button!==1)return
        const target=event.composedPath().find(node=>node instanceof Element && node.matches('.win-nav-item[data-navigation-value]'))
        const label=target?.querySelector('.label')?.textContent.trim()
        const row=entry.state.value.rows.find(item=>item.label===label)
        if(!row?.anchor.isConnected || entry.state.value.kind==='files')return
        event.preventDefault()
        event.stopImmediatePropagation()
        window.open(row.href,'_blank','noopener')
      }
      if(plan.kind==='dashboard-drawer')scope.host.addEventListener('keydown',event=>{
        if(event.key!=='Escape'||event.defaultPrevented)return
        const panel=entry.nav.closest('dialog[open],[role=dialog]')
        const closer=panel?.querySelector('button[data-component="Dialog.CloseButton"],button[data-close-dialog-id],button.Overlay-closeButton')
        if(!closer && !(panel instanceof HTMLDialogElement))return
        event.preventDefault()
        event.stopImmediatePropagation()
        if(closer)closer.click()
        else if(panel.dispatchEvent(new Event('cancel',{cancelable:true})))panel.close()
      },true)
      scope.host.addEventListener('click',newTab,true)
      scope.host.addEventListener('auxclick',newTab,true)
      scope.host.addEventListener('click',event=>{
        // Let real controls handle their action inside the shadow tree. Do not
        // send their retargeted click through GitHub a second time.
        event.stopPropagation()
      })
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length || next.some((entry,i)=>entry!==current.value[i]))current.value=next
  }
  function render(Teleport) {
    return current.value.map(entry=>{
      const plan=entry.state.value
      const content=()=>h(NavigationView,{
        PaneDisplayMode:isLeft(plan.kind)?'Left':'Top',IsPaneOpen:true,SelectedItem:plan.selected ? 'github:'+plan.selected : null,MenuItems:plan.items,IsSettingsVisible:false,
        IsBackButtonVisible:'Collapsed',IsPaneToggleButtonVisible:false,AlwaysShowHeader:false,
        ref:api=>{
          if(!api)return
          queueMicrotask(()=>{
            entry.annotate()
            if(isPartialNav(plan.kind)||entry.nav.hasAttribute(SOURCE))return
            if(!entry.host.isConnected || !entry.mount.querySelector('[data-navigation-value]'))return
            const active=document.activeElement
            const row=plan.rows.find(x=>x.anchor===active)
            entry.nav.inert=true
            entry.nav.setAttribute('aria-hidden','true')
            entry.nav.setAttribute(SOURCE,isDashboardNav(plan.kind)?plan.kind:'')
            if(row)[...entry.mount.querySelectorAll('[data-navigation-value]')].find(el=>el.textContent.includes(row.label))?.focus({preventScroll:true})
          })
        },
        onItemInvoked:(_sender,payload)=>{
          const args=payload??_sender
          const row=entry.state.value.rows.find(item=>'github:'+item.tag===args?.InvokedItemContainer?.Tag)
          if(!row?.anchor.isConnected)return
          row.anchor.click()
        }
      })
      const pins=plan.kind==='dashboard-home'?plan.rows.filter(row=>row.pin).map((row,i)=>h(Button,{
        key:row.tag, class:'wow-dashboard-pin', style:{'--wow-pin-index':i},Style:'SubtleButtonStyle',
        ToolTip:row.pin.getAttribute('aria-label')||row.pin.getAttribute('title')||undefined,
        'aria-label':row.pin.getAttribute('aria-label')||row.pin.getAttribute('title')||row.label,
        IsEnabled:!row.pin.disabled, onClick:()=>{if(row.pin.isConnected)row.pin.click()}
      },{default:()=>h(FontIcon,{Glyph:row.pin.querySelector('.octicon-pin-fill')?'\uE77A':'\uE718',FontSize:14,'aria-hidden':'true'})})):[]
      return h(Teleport,{key:entry.host,to:entry.mount},[plan.toggle?h(Expander,{
        Header:plan.label,IsExpanded:plan.expanded,Width:'100%',Padding:0,
        ref:api=>{if(api)queueMicrotask(()=>{
          const header=entry.mount.querySelector('.win-expander-header')
          if(!header||!entry.host.isConnected||entry.nav.hasAttribute(SOURCE))return
          const wasFocused=entry.nav.contains(document.activeElement)||plan.toggle===document.activeElement
          plan.marketHeader?.setAttribute(MARKET_SOURCE,'')
          plan.marketPanel?.setAttribute(MARKET_SOURCE,'')
          entry.nav.inert=true
          entry.nav.setAttribute('aria-hidden','true')
          entry.nav.setAttribute(SOURCE,isDashboardNav(plan.kind)?plan.kind:'')
          if(wasFocused)header.focus({preventScroll:true})
        })},
        'onUpdate:IsExpanded':open=>{
          const source=entry.state.value.toggle
          if(source?.isConnected&&(source.getAttribute('aria-expanded')==='true')!==open)source.click()
        },
      },{default:content}):content(),...pins])
    })
  }
  return {current,sync,reset,render}
}
