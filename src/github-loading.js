import { h, shallowRef } from 'vue'
import { ProgressRing } from 'winuionweb'

const source='data-wow-github-spinner-source'
const frame='data-wow-github-loading-frame'
const selector='svg[data-component="Spinner"],[data-component="Spinner"] svg,[class*="Spinner__StyledSpinner"] svg,svg[class*="Spinner__StyledSpinner"],svg.octicon-spinner,svg.anim-rotate[data-view-component="true"],svg.anim-rotate:has(circle)'
const chrome='[aria-busy=true],[data-component=LoadingIndicator],include-fragment,.Box,.Box-row,[class*="LoadingContainer"],[class*="LoadingWrapper"]'
export const githubLoadingCss=[
  '['+source+']{display:none!important}',
  '['+frame+']{border-color:transparent!important;outline:none!important;box-shadow:none!important}',
  '[data-wow-github-progress-ring]{display:inline-block;vertical-align:middle;flex:none;line-height:0;pointer-events:none}'
].join('')

function loadingFrame(spinner){
  for(let node=spinner.parentElement,i=0;node&&i<5;i++,node=node.parentElement){
    if(node.matches('button,summary,a[href]'))return null
    if(!node.matches(chrome))continue
    if(node.querySelector('button,summary,a[href],input,img,[role=menuitem],h1,h2,h3,article'))return null
    const text=[...node.querySelectorAll('.sr-only,[class*="VisuallyHidden"]')].reduce((value,hidden)=>value.replace(hidden.textContent,''),node.textContent).trim()
    if(text&&!/^(loading|loading[.…]+|加载中[.…。]*|正在加载[.…。]*)$/i.test(text))return null
    return node
  }
  return null
}

export function createGithubLoading({makeScope}){
  const current=shallowRef([])
  const entries=new Map(), frames=new Set()
  function detach(entry){entry.spin.removeAttribute(source);entry.host.remove()}
  function reset(){
    for(const entry of entries.values())detach(entry)
    for(const node of frames)node.removeAttribute(frame)
    entries.clear();frames.clear();current.value=[]
  }
  function sync(){
    if(location.hostname!=='github.com')return
    let changed=false
    const nextFrames=new Set()
    for(const [spin,entry] of entries){
      if(!spin.isConnected||!entry.host.isConnected||!spin.matches(selector)||spin.closest('[hidden],[inert]')){
        detach(entry);entries.delete(spin);changed=true
      }else{
        const box=loadingFrame(spin);if(box)nextFrames.add(box)
      }
    }
    for(const spin of document.querySelectorAll(selector)){
      if(entries.has(spin)||spin.closest('[hidden],[inert],[data-wow-bridge-shell]')||getComputedStyle(spin).visibility!=='visible'||!spin.getClientRects().length)continue
      const style=getComputedStyle(spin)
      const size=Math.min(64,Math.max(12,parseFloat(style.width)||parseFloat(spin.getAttribute('width'))||24))
      const scope=makeScope('span')
      scope.host.setAttribute('data-wow-github-progress-ring','')
      scope.host.setAttribute('aria-hidden','true')
      scope.host.style.width=scope.host.style.height=size+'px'
      spin.after(scope.host)
      spin.setAttribute(source,'')
      entries.set(spin,{...scope,spin,size})
      const box=loadingFrame(spin);if(box)nextFrames.add(box)
      changed=true
    }
    for(const node of frames)if(!nextFrames.has(node)){node.removeAttribute(frame);frames.delete(node)}
    for(const node of nextFrames)if(!frames.has(node)){node.setAttribute(frame,'');frames.add(node)}
    if(changed)current.value=[...entries.values()]
  }
  function render(Teleport){return current.value.map(entry=>h(Teleport,{key:entry.host,to:entry.mount},[
    h(ProgressRing,{Width:entry.size,Height:entry.size,MinWidth:entry.size,MinHeight:entry.size,IsIndeterminate:true})
  ]))}
  return {current,sync,reset,render}
}
