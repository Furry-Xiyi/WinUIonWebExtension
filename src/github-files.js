import { h, shallowRef } from 'vue'
import { Border, FontIcon, HyperlinkButton, InfoBadge, StackPanel, TextBlock } from 'winuionweb'
import { isDashboardPage } from './github-dashboard.js'
import { originalDashboardIcon } from './github-dashboard-menu.js'

const HOST='data-wow-github-file'
const SOURCE='data-wow-github-file-source'
const ICON='data-wow-github-file-icon-source'
const column='table[aria-labelledby="folders-and-files"] .react-directory-filename-column'
const filename=column+' .react-directory-filename-cell a[href]'
const profileLink='.Layout-sidebar .h-card a:is([href$="?tab=followers"],[href$="?tab=following"],[href$="?tab=achievements"])'
const changelogLink='.feed-right-column .dashboard-changelog a[href]'
const dashboardLink='#dashboard .news :is(a[class*=ItemTitle__][href],[class^=List__] h2 a[href],[class^=List__] [class*=Header__] a[href])'
const repoRailLinks='[class*=sidebarSection__] a[href]'
const orgRailLinks=':is([role=main],main) .col-md-3 > .tmp-px-md-0 a[href]'
const links=repoRailLinks+','+orgRailLinks+','+filename+','+profileLink+','+changelogLink+','+dashboardLink
export const isGithubFileSource=el=>el.hasAttribute(SOURCE)
export const githubFileCss=`
[${SOURCE}],[${ICON}], table[aria-labelledby="folders-and-files"] .react-directory-filename-column > svg:has(+[${HOST}]) {display:none!important}
[${HOST}]{display:inline-block;max-width:100%;min-width:0;vertical-align:top}
[${HOST}=icon]{display:inline-grid;place-items:center;inline-size:16px;block-size:16px;flex:none}
`
export const githubFileShadowCss=`
:host([data-wow-github-sidebar-reference=topic][data-wow-github-file=link]) .win-hyperlink-button{margin:2px!important;border-radius:12px;padding:2px 8px!important;background:var(--SubtleFillColorSecondaryBrush)}
:host([data-wow-github-sidebar-reference=topic]) .win-hyperlink-button:hover{background:var(--SubtleFillColorTertiaryBrush)}
:host([data-wow-github-changelog-link]) .win-button-default-text{white-space:normal!important;overflow-wrap:anywhere;max-width:100%;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2}
:host([${HOST}=icon]) .wow-bridge-scope {display:flex;align-items:center;justify-content:center}
:host([${HOST}=icon]) .win-font-icon {margin:0}
:host([${HOST}=link]) .wow-bridge-scope {max-width:100%;min-width:0}
:host([${HOST}=link]) .win-hyperlink-button {max-width:100%;min-width:0!important;min-height:0!important;
  margin:0!important;padding:0!important;vertical-align:top}
:host([${HOST}=link]) .win-hyperlink-content-presenter {max-width:100%;min-width:0!important;min-height:0!important;
  padding:0!important;justify-content:start;line-height:var(--wow-github-file-line,20px)!important}
:host([${HOST}=link]) .win-button-default-text {display:block;max-width:100%;white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis;line-height:var(--wow-github-file-line,20px)!important}
`

function plan(anchor) {
  const href=new URL(anchor.href,location.href)
  const parts=href.pathname.split('/').filter(Boolean)
  if(anchor.matches(repoRailLinks+','+orgRailLinks)){
    const here=location.pathname.split('/').filter(Boolean)
    if(href.origin!==location.origin||href.username||href.password||anchor.hasAttribute('download')||
       anchor.matches('[aria-haspopup],[role=button],[data-method],[data-turbo-method]')||
       anchor.querySelector('form,input,button,img,relative-time,[role=button]'))return null
    const query=href.searchParams.get('q')||''
    const orgTopic=anchor.matches(orgRailLinks)&&here.length===1&&href.pathname==='/search'&&href.searchParams.get('type')==='repositories'&&
      /(?:^|\s)topic:[\w-]+(?:$|\s)/i.test(query)&&query.toLowerCase().split(/\s+/).includes('org:'+here[0].toLowerCase())
    const isTopic=(parts.length===2&&parts[0]==='topics'||orgTopic)&&anchor.matches('[data-component=TopicTag],.topic-tag-link')
    if(!isTopic&&anchor.matches(repoRailLinks)){
      if(here.length!==2||parts[0]!==here[0]||parts[1]!==here[1]||
         !/^\/(?:activity|stargazers|watchers|forks|releases(?:\/tag\/[^/]+)?|graphs\/contributors|packages(?:\/(?:container|nuget|npm|maven|rubygems)\/[^/]+)?)\/?$/.test('/'+parts.slice(2).join('/')))return null
    }else if(!isTopic&&(here.length!==1||!document.querySelector('nav.js-profile-tab-count-container a[href="/orgs/'+here[0]+'/people"]')||
             parts[0]!=='orgs'||parts[1]?.toLowerCase()!==here[0].toLowerCase()||!['people','repositories','packages','projects','sponsoring'].includes(parts[2])||parts.length!==3))return null
    const counter=anchor.querySelector('[data-component=CounterLabel]')
    const count=counter?.textContent.trim()
    const caption=anchor.cloneNode(true)
    for(const node of caption.querySelectorAll('[data-component=CounterLabel],.sr-only,[class*=VisuallyHidden],[aria-hidden=true]'))node.remove()
    const label=caption.textContent.replace(/\s+/g,' ').trim()
    return label&&label.length<160?{href:href.href,label,nativeIcon:null,folder:false,aria:anchor.getAttribute('aria-label')||label,target:anchor.target||'_self',kind:isTopic?'sidebar-topic':'sidebar-reference',count:count&&count.length<=12?count:null,
      useNativeIcon:!!anchor.querySelector('svg.octicon')}:null
  }
  if(anchor.matches(dashboardLink)){
    if(!isDashboardPage()||href.protocol!=='https:'||href.username||href.password||anchor.hasAttribute('download')||
       anchor.matches('[aria-haspopup],[data-method],[data-turbo-method]')||anchor.querySelector('button,img,form,input,svg,[role=button]'))return null
    const label=(anchor.querySelector('[class*=ItemTitleInner__]')?.textContent||anchor.textContent).replace(/\s+/g,' ').trim()
    return label&&{href:href.href,label,nativeIcon:null,folder:false,aria:anchor.getAttribute('aria-label')||label,target:anchor.target||'_self',kind:'dashboard-content'}
  }
  if(anchor.matches(changelogLink)){
    if(!isDashboardPage()||href.protocol!=='https:'||href.hostname!=='github.blog'||!/^\/changelog(?:\/|$)/.test(href.pathname)||
       href.username||href.password||anchor.hasAttribute('download')||anchor.querySelector('button,img,form,input,[role=button]'))return null
    const label=anchor.textContent.replace(/\s+/g,' ').trim()
    return label&&{href:href.href,label,nativeIcon:null,folder:false,aria:anchor.getAttribute('aria-label')||label,target:anchor.target||'_self',kind:'changelog'}
  }
  if(anchor.matches(profileLink)){
    const clean=location.pathname.replace(/\/$/,'')
    if(href.origin!==location.origin||parts.length!==1||href.pathname!==clean||href.hash||href.searchParams.size!==1||anchor.hasAttribute('download')||
       anchor.querySelector('img,a[href],button,form,input,[role=button]'))return null
    const label=anchor.textContent.replace(/\s+/g,' ').trim()
    return label&&{href:href.href,label,nativeIcon:null,folder:false,aria:anchor.getAttribute('aria-label')||label,target:anchor.target||'_self',profile:true,glyph:anchor.querySelector('svg')?'\uE716':''}
  }
  if(href.origin!==location.origin || !['blob','tree'].includes(parts[2]) || parts.length<4 ||
    href.username || href.password || anchor.hasAttribute('download') || anchor.children.length)return null
  const fileColumn=anchor.closest('.react-directory-filename-column')
  const nativeIcon=fileColumn?.querySelector(':scope > svg.octicon')
  const label=anchor.textContent.trim()
  return label && {href:href.href,label,nativeIcon,folder:parts[2]==='tree',aria:anchor.getAttribute('aria-label')||label,target:anchor.target||'_self'}
}

export function createGithubFiles({makeScope}) {
  const current=shallowRef([])
  const entries=new Map()
  function clear(entry) {
    entry.anchor.removeAttribute(SOURCE)
    entry.icon?.remove()
    entry.state.value.nativeIcon?.removeAttribute(ICON)
    const focus=entry.shadow.activeElement
    entry.host.remove()
    if(focus && entry.anchor.isConnected)entry.anchor.focus({preventScroll:true})
    entries.delete(entry.anchor)
  }
  function reset() {
    for(const entry of entries.values())clear(entry)
    current.value=[]
  }
  function sync(enabled) {
    if(!enabled || location.hostname!=='github.com'){if(entries.size)reset();return}
    for(const [anchor,entry] of entries) {
      const p=anchor.isConnected && anchor.matches(links) && plan(anchor)
      if(!p || !entry.host.isConnected || p.nativeIcon!==entry.state.value.nativeIcon){clear(entry);continue}
      if(Object.keys(p).some(key=>p[key]!==entry.state.value[key]))entry.state.value=p
    }
    for(const anchor of document.querySelectorAll(links)) {
      if(entries.has(anchor) || entries.size>=240)continue
      const p=plan(anchor)
      if(!p)continue
      const scope=makeScope('span')
      scope.host.setAttribute(HOST,'link')
      if(p.profile)scope.host.dataset.wowGithubProfileLink=''
      if(p.kind==='sidebar-reference'||p.kind==='sidebar-topic')scope.host.dataset.wowGithubSidebarReference=p.kind==='sidebar-topic'?'topic':'link'
      if(p.kind==='changelog'||p.kind==='dashboard-content')scope.host.dataset.wowGithubChangelogLink=''
      const style=getComputedStyle(anchor)
      scope.mount.style.setProperty('--wow-github-file-line',style.lineHeight)
      const font=parseFloat(style.fontSize)||14
      const focus=anchor===document.activeElement || !!anchor.nextElementSibling?.shadowRoot?.activeElement
      let icon, iconMount
      if(p.nativeIcon) {
        const visual=makeScope('span')
        icon=visual.host
        iconMount=visual.mount
        icon.setAttribute(HOST,'icon')
        icon.setAttribute('aria-hidden','true')
        p.nativeIcon.after(icon)
        p.nativeIcon.setAttribute(ICON,'')
      }
      anchor.after(scope.host)
      anchor.setAttribute(SOURCE,'')
      entries.set(anchor,{...scope,state:shallowRef(p),anchor,icon,iconMount,font,focus})
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length || next.some((entry,i)=>entry!==current.value[i]))current.value=next
  }
  function render(Teleport) {
    return current.value.flatMap(entry=>{
      const p=entry.state.value
      const sidebarIcon=p.useNativeIcon?originalDashboardIcon(entry.anchor):null
      const badge=p.count?(/^\d{1,3}$/.test(p.count)&&Number(p.count)>0?h(InfoBadge,{Value:Number(p.count),'aria-hidden':'true'}):
        h(Border,{CornerRadius:7,Padding:'5,1',Background:'{ThemeResource SubtleFillColorSecondaryBrush}','aria-hidden':'true'},
          {default:()=>h(TextBlock,{Text:p.count,FontSize:entry.font-1,TextWrapping:'NoWrap'})})):null
      return [
        h(Teleport,{key:entry.host,to:entry.mount},[h(HyperlinkButton,{
          Content:p.label,NavigateUri:p.href,TargetName:p.target,FontSize:entry.font,Padding:0,
          HorizontalContentAlignment:'Left',VerticalContentAlignment:'Center','aria-label':p.count?p.aria+' '+p.count:p.aria,
          ref:api=>{
            if(!api || !entry.focus)return
            entry.focus=false
            queueMicrotask(()=>entry.mount.querySelector('.win-hyperlink-button')?.focus({preventScroll:true}))
          },
          onClick:(_sender,args)=>{
            const event=args?.OriginalEvent
            if(!event || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button!==0 || !entry.anchor.isConnected)return
            args.Handled=true
            entry.anchor.click()
          }
        },p.glyph||sidebarIcon||badge?{default:()=>h(StackPanel,{Orientation:'Horizontal',Spacing:6,VerticalAlignment:'Center'},{default:()=>[sidebarIcon||(p.glyph?h(FontIcon,{Glyph:p.glyph,FontSize:entry.font,'aria-hidden':'true'}):null),h(TextBlock,{Text:p.label,FontSize:entry.font,TextWrapping:'NoWrap'}),badge]})}:undefined)]),
        entry.iconMount && h(Teleport,{key:entry.icon,to:entry.iconMount},[h(FontIcon,{
          Glyph:p.folder?'\uE8B7':'\uE8A5',FontSize:16,Foreground:'{ThemeResource TextFillColorSecondaryBrush}','aria-hidden':'true',
        })])
      ]
    })
  }
  return {current,sync,reset,render}
}
