import { h, shallowRef } from 'vue'
import { PersonPicture } from 'winuionweb'
const profileAvatar='.Layout-sidebar .h-card a[href^="https://avatars.githubusercontent.com/"] > img'
const orgAvatars='[role=main] .col-md-3 a[data-hovercard-type=user] > img,main .col-md-3 a[data-hovercard-type=user] > img'
const selector=profileAvatar+','+orgAvatars+',:is([data-testid="sidebar-participants-section"],[data-testid="sidebar-assignees-section"],.discussion-sidebar-item,#partial-users-participants) a[data-hovercard-type="user"] > img'
const HOST='data-wow-github-avatar'
const SOURCE='data-wow-github-avatar-source'
export const githubAvatarCss='[data-wow-github-avatar-anchor]{position:relative}[data-wow-github-avatar-source]{opacity:0!important}[data-wow-github-avatar]{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none;display:block}'
export const githubAvatarShadowCss=':host([data-wow-github-avatar]) .wow-bridge-scope{width:100%;height:100%;pointer-events:none}'
function read(img){
  const a=img.parentElement
  const account=location.pathname.match(/^\/([a-z0-9][a-z0-9-]*)\/?$/i)?.[1]
  const profile=!!account&&img.matches(profileAvatar)
  if(img.matches(orgAvatars)&&(!account||!document.querySelector('nav.js-profile-tab-count-container a[href="/orgs/'+account+'/people"]')))return null
  const rect=img.getBoundingClientRect()
  if(!rect.width||!rect.height||Math.abs(rect.width-rect.height)>1||rect.width>(profile?320:42)||!img.alt||a.querySelectorAll('img').length!==1)return null
  const url=new URL(img.currentSrc||img.src,location.href)
  if(url.protocol!=='https:'||url.hostname!=='avatars.githubusercontent.com')return null
  return {url:url.href,name:img.alt,px:rect.width}
}
export function createGithubAvatar({makeScope}){
  const current=shallowRef([])
  const entries=new Map()
  function remove(entry){
    entry.img.removeAttribute(SOURCE)
    entry.a.removeAttribute('data-wow-github-avatar-anchor')
    entry.host.remove()
    entries.delete(entry.img)
  }
  function reset(){for(const e of entries.values())remove(e);current.value=[]}
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){if(entries.size)reset();return}
    for(const e of entries.values()){
      const p=e.img.isConnected&&e.img.matches(selector)&&read(e.img)
      if(!p||!e.host.isConnected||e.img.parentElement!==e.a){remove(e);continue}
      if(JSON.stringify(p)!==JSON.stringify(e.model.value))e.model.value=p
    }
    for(const img of document.querySelectorAll(selector)){
      if(entries.has(img))continue
      const p=read(img)
      if(!p)continue
      const a=img.parentElement
      const scope=makeScope('span')
      scope.host.setAttribute(HOST,'')
      scope.host.inert=true
      scope.host.setAttribute('aria-hidden','true')
      if(getComputedStyle(a).position==='static')a.setAttribute('data-wow-github-avatar-anchor','')
      img.after(scope.host)
      entries.set(img,{...scope,a,img,model:shallowRef(p)})
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length||next.some((e,i)=>e!==current.value[i]))current.value=next
  }
  function render(Teleport){
    return current.value.map(e=>{
      const p=e.model.value
      return h(Teleport,{key:e.host,to:e.mount},[h(PersonPicture,{
        DisplayName:p.name,ProfilePicture:p.url,Width:p.px,Height:p.px,
        ref:api=>{if(api&&e.host.isConnected&&!e.img.hasAttribute(SOURCE))e.img.setAttribute(SOURCE,'')}
      })])
    })
  }
  return {current,sync,reset,render}
}
