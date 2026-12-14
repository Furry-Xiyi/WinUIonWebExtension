// Dashboard markup differs between GitHub Home, Feed and organization Home.
// A logged-in route and an actual sidebar landmark must agree before adapting.
const region = ':is(aside,[role=complementary],.dashboard-sidebar,#dashboard-repos-container)'
const repoModule = ':is(#dashboard-repos-container,.js-repos-container,.dashboard-repos)'
export const dashboardRepositoryList='nav[data-testid=dashboard-repositories] ul:has(>li>a[data-testid=dynamic-side-panel-items-item])'
export const dashboardHomeList='.feed-left-sidebar .dashboard-sidebar nav > nav-list > ul:has(>li>a[href$="/dashboard"]):has(>li>a[href$="/feed"])'
const drawerShell=':is(dialog[open],[role=dialog])'
const drawerItems=':is(ul,[role=list],[data-component=ActionList]):has(>li a[href="/issues"]):has(>li a[href="/pulls"])'
const dashboardDrawerList=drawerShell+' '+drawerItems
const directDashboardDrawerList=':is(dialog[open],[role=dialog][data-component=Dialog]) :is(nav,ul):has(>li>a[href="/issues"]):has(>li>a[href="/pulls"])'
export const dashboardNavigation = [
  dashboardDrawerList,directDashboardDrawerList,
  dashboardRepositoryList,dashboardHomeList,
  `${repoModule} ul:has(>li>a[href],>li>div>a[href])`,
  `${region} nav:is([aria-label],[aria-labelledby]):has(a[href])`,
].join(',')

export function sharedGithubHeader(){
  if(location.hostname!=='github.com'||!document.body?.classList.contains('logged-in'))return null
  return [...document.querySelectorAll('header')].find(h=>['left','center','right'].every(side=>h.querySelector('[data-testid="top-nav-'+side+'"]')))||null
}

export function isDashboardPage() {
  return !!document.body?.classList.contains('logged-in') &&
      /^\/(?:dashboard(?:-feed)?\/?|feed\/?|orgs\/[^/]+\/dashboard\/?|)$/.test(location.pathname)
}

export function dashboardKind(list) {
  if(list.matches(dashboardDrawerList+','+directDashboardDrawerList)&&document.querySelector('header [data-testid=top-nav-left] button[aria-haspopup=dialog]')&&
    list.closest('dialog,[role=dialog]')?.getClientRects().length&&sharedGithubHeader())return 'dashboard-drawer'
  if (!isDashboardPage()) return null
  if (list.closest('header,footer,[role=dialog],[role=menu],[popover]')) return null
  if(list.matches(dashboardHomeList))return 'dashboard-home'
  if(list.matches(dashboardRepositoryList))return 'dashboard-repository-list'
  if(list.matches('ul') && list.closest(repoModule)) return 'dashboard-repos'
  const sidebar = list.parentElement?.closest(region)
  return sidebar && list.matches('nav') ? 'dashboard-shortcuts' : null
}

export function dashboardLinkIsEligible(anchor, href, kind) {
  if (href.origin !== location.origin || href.username || href.password ||
      anchor.hasAttribute('download') ||
      anchor.matches('[role=button],[aria-haspopup]:not([aria-haspopup=false]),[aria-expanded],[aria-controls],[data-method],[data-turbo-method]') ||
      anchor.querySelector('button,input,select,textarea,form,[role=button],[contenteditable]')) return false
  if(kind==='dashboard-drawer')return !href.hash && /^\/(?:dashboard|feed|issues|pulls|repos|repositories|notifications|explore|trending|stars|projects|discussions|marketplace|codespaces|copilot)?\/?$/.test(href.pathname)
  const path = href.pathname.replace(/\/$/, '')
  if ((kind === 'dashboard-repos'||kind==='dashboard-repository-list')) {
    return /^\/[a-z\d][a-z\d-]*\/[\w.-]+$/i.test(path) &&
      !/^\/(?:account|apps|dashboard|enterprises|features|login|logout|marketplace|new|notifications|orgs|search|settings|site|topics|users)\//i.test(path) &&
      !href.search && !href.hash
  }
  return (kind==='dashboard-home'?/^\/(?:dashboard|feed)\/?$/.test(href.pathname):false) || /^\/(?:dashboard|feed|explore|trending|issues|pulls|notifications|repositories|stars|projects)(?:\/)?$/.test(href.pathname) ||
    /^\/orgs\/[^/]+\/(?:dashboard|repositories|projects|teams|people)\/?$/.test(href.pathname)
}

export function dashboardImage(anchor) {
  const image=anchor.querySelector('img')
  if (!image) return ''
  let source
  try { source = new URL(image.currentSrc || image.getAttribute('src'), location.href) } catch { return '' }
  if (source.protocol!=='https:' || source.username || source.password ||
      !['avatars.githubusercontent.com','github.com'].includes(source.hostname) || !image.getAttribute('src')) return ''
  return source.href
}
