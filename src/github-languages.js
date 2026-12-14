import { h, shallowRef } from 'vue'
import { Rectangle, StackPanel } from 'winuionweb'

const ORIGINAL='data-wow-github-languages-original'
const HOST='data-wow-github-languages'
const selector='[class*="sidebarSection__"] [data-component="ProgressBar"][data-progress-display="block"]'
export const githubLanguagesCss='[data-wow-github-languages-original]{display:none!important}[data-wow-github-languages]{display:block;width:100%;min-width:0}'
export const githubLanguagesShadowCss=':host([data-wow-github-languages]) .wow-github-language-strip{width:100%;min-width:0;overflow:hidden;border-radius:4px}'
export const isGithubLanguageSource=el=>location.hostname==='github.com'&&!!el.closest(selector)
function read(source){
  const rows=[]
  for(const node of source.querySelectorAll(':scope > [data-component="ProgressBar.Item"][role=progressbar]')){
    const text=node.getAttribute('aria-label')?.trim()
    const local=node.style.getPropertyValue('--progress-width')
    const value=parseFloat(local)
    const color=node.style.backgroundColor||getComputedStyle(node).backgroundColor
    if(!text||!local.trim().endsWith('%')||!Number.isFinite(value)||value<0||value>100||!CSS.supports('color',color))return null
    rows.push({text,value,color})
  }
  const sum=rows.reduce((acc,row)=>acc+row.value,0)
  return rows.length>=2&&rows.length<=20&&sum>97&&sum<103?{rows,sum}:null
}
export function createGithubLanguages({makeScope}){
  const current=shallowRef([])
  const entries=new Map()
  function remove(entry){entry.node.removeAttribute(ORIGINAL);entry.host.remove();entries.delete(entry.node)}
  function reset(){for(const x of entries.values())remove(x);current.value=[]}
  function sync(enabled){
    if(!enabled||location.hostname!=='github.com'){if(entries.size)reset();return}
    for(const e of entries.values()){
      const next=e.node.isConnected&&read(e.node)
      if(!next||!e.host.isConnected){remove(e);continue}
      if(JSON.stringify(e.model.value)!==JSON.stringify(next))e.model.value=next
    }
    for(const node of document.querySelectorAll(selector)){
      if(entries.has(node)||!node.offsetWidth)continue
      const plan=read(node)
      if(!plan)continue
      const scope=makeScope('div')
      scope.host.setAttribute(HOST,'')
      node.after(scope.host)
      entries.set(node,{...scope,node,model:shallowRef(plan)})
    }
    const next=[...entries.values()]
    if(next.length!==current.value.length||next.some((x,i)=>x!==current.value[i]))current.value=next
  }
  function render(Teleport){return current.value.map(x=>{
    const m=x.model.value
    const label=m.rows.map(row=>row.text).join(', ')
    return h(Teleport,{key:x.host,to:x.mount},[h(StackPanel,{
      Orientation:'Horizontal',Width:'100%',Height:8,Spacing:0,role:'img','aria-label':label,class:'wow-github-language-strip',
      ref:api=>{if(api&&x.host.isConnected&&!x.node.hasAttribute(ORIGINAL))x.node.setAttribute(ORIGINAL,'')}
    },{default:()=>m.rows.map(row=>h(Rectangle,{key:row.text,Width:(row.value/m.sum*100)+'%',Height:8,Fill:row.color,'aria-hidden':'true',title:row.text}))})])
  })}
  return {current,sync,reset,render}
}
