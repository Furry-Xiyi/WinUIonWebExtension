const OWNED = 'data-wow-bing-suggestions-owned'
const OPTION = '.sa_sg[role=option],.sa_sgr[role=option]'
const HISTORY = '#sa_hist a[href],#sa_history a[href],a[href*="/profile/history"],a[href*="/searchhistory"]'
const REPORT = '#sb_fdb,.sa_fd'
const clean = text => String(text ?? '').replace(/\s+/g,' ').trim()

export const bingSuggestionsCss = `
[${OWNED}]{opacity:0!important;pointer-events:none!important}
[${OWNED}] *{pointer-events:none!important}
`

function bingSearchUrl(value) {
  if (!value) return null
  try {
    const url = new URL(value, location.href)
    return url.protocol==='https:' && !url.username && !url.password &&
      ['bing.com','www.bing.com','cn.bing.com'].includes(url.hostname) &&
      /^\/(?:search|(?:images|videos|news|dict|academic)\/search)\/?$/i.test(url.pathname) ? url.href : null
  } catch {return null}
}

export function createBingSuggestions({setSuggestions}) {
  let active, frame=0
  function reveal(state) {
    state.root.removeAttribute(OWNED)
    if (!state.originalInert) state.root.inert=false
  }
  function schedule() {
    if (!active || frame) return
    frame=requestAnimationFrame(()=>{frame=0; read()})
  }
  function reset() {
    if (frame) cancelAnimationFrame(frame)
    frame=0
    if (!active) return
    active.events.abort()
    active.observer.disconnect()
    active.resize.disconnect()
    reveal(active)
    active=null
    setSuggestions(null)
  }
  function read() {
    if (!active) return
    const {root,field}=active
    const pane=root.querySelector(':scope > .sa_as')
    const visible=pane?.checkVisibility({visibilityProperty:true}) && pane.getClientRects().length>0
    const options=visible ? [...pane.querySelectorAll(OPTION)].filter(node=>node.checkVisibility({visibilityProperty:true}))
      .map(node=>{
        const label=clean(node.querySelector('.sa_tm,.sa_tm_rs')?.textContent || node.getAttribute('query') ||
          node.textContent || node.getAttribute('aria-label'))
        const url=bingSearchUrl(node.getAttribute('url') || node.getAttribute('href'))
        return {node,label,url,kind:node.matches('.sa_sgr')?'related':'suggestion'}
      }).filter(x=>x.label) : []
    if (!options.length) {
      reveal(active)
      active.signature=''
      active.dismissed=''
      if (active.open) setSuggestions(null)
      active.open=false
      return
    }
    const history=root.querySelector(HISTORY)
    const report=root.querySelector(REPORT) || document.querySelector('#sb_footer #sb_feedback, #b_footer a[href="#feedback"]')
    const signature=JSON.stringify([options.map(x=>[x.label,x.url,x.kind]),!!history,!!report])
    // The original panel keeps loading Bing data, but must not receive
    // pointer input while the library's popup is in charge.
    const state=active
    if (signature===active.dismissed || signature===active.signature) return
    active.signature=signature
    active.open=true
    const isChinese=/^zh\b/i.test(document.documentElement.lang || navigator.language)
    const historyLabel=isChinese?'管理搜索历史记录':'Manage search history'
    const reportLabel=isChinese?'报告问题':'Report an issue'
    const main=options.filter(item=>item.kind==='suggestion')
    const related=options.filter(item=>item.kind==='related')
    const heading=isChinese?'相关搜索':'Related searches'
    const items=[...main,...related].map(({node,label,url,kind},index)=>({label,kind,heading,
      row:kind==='related'?index-main.length+2:index+1,narrowRow:index+1,
      activate() {
        if(active!==state)return
        state.dismissed=state.signature
        if(url) location.assign(url)
        else if(node.isConnected)node.click()
        else [...root.querySelectorAll(OPTION)].find(el=>clean(el.getAttribute('query')||el.querySelector('.sa_tm,.sa_tm_rs')?.textContent||el.textContent)===label)?.click()
      }}))
    items.push({
      label:historyLabel,kind:'history',activate(){
        if(active!==state)return
        state.dismissed=state.signature
        const target=root.querySelector(HISTORY)
        if(target)target.click()
        else window.open('https://www.bing.com/profile/history', '_blank', 'noopener')
      },
    })
    if(report) items.push({label:reportLabel,kind:'report',activate(){
      if(active===state) {state.dismissed=state.signature;(root.querySelector(REPORT) || report)?.click()}
    }})
    setSuggestions({open:true,items,presented(){
      if(active===state && state.dismissed!==signature) {
        root.setAttribute(OWNED,'')
        root.inert=true
      }
    },dismiss(){
      if(active===state) {state.dismissed=state.signature;state.open=false}
    }})
  }
  function sync(field) {
    const root=field?.form?.querySelector('#sw_as')
    if (active && (active.root!==root || active.field!==field)) reset()
    if (!root || !field) return
    if (active) {schedule();return}
    const events=new AbortController()
    const observer=new MutationObserver(schedule)
    const resize=new ResizeObserver(schedule)
    active={root,field,events,observer,resize,originalInert:root.inert,signature:'',dismissed:'',open:false}
    observer.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,
      attributeFilter:['class','style','hidden','aria-hidden','aria-label','url','query']})
    resize.observe(root)
    const reopen=()=>{if(active && (!active.open || active.dismissed)){active.dismissed='';active.signature='';schedule()}}
    field.addEventListener('pointerdown',reopen,{signal:events.signal})
    field.addEventListener('focus',event=>{
      if(!event.relatedTarget?.closest?.('[data-wow-bridge-overlay],.wow-bing-asb-footer'))reopen()
    },{signal:events.signal})
    field.addEventListener('input',schedule,{signal:events.signal})
    // After native dismissal, typing may reopen the very same set of items.
    field.addEventListener('beforeinput',()=>{if(active?.dismissed)reopen()},{signal:events.signal})
    read()
  }
  return {sync,reset}
}
