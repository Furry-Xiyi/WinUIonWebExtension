const demoCatalog = document.querySelector('#demo-catalog')
if (demoCatalog) {
  document.querySelector('#catalog-search-form').addEventListener('submit',event=>{
    event.preventDefault()
    const query=new FormData(event.currentTarget).get('q')?.trim()
    document.querySelector('#catalog-search-result').textContent=query?'搜索：'+query:'请输入搜索内容'
  })
  const splitArrow=document.querySelector('#catalog-split-arrow')
  const splitMenu=document.querySelector('#catalog-split-menu')
  const splitPreview=document.querySelector('#catalog-split-preview')
  const splitResult=document.querySelector('#catalog-split-result')
  const showSplit=open=>{
    splitMenu.hidden=!open
    splitArrow.setAttribute('aria-expanded',String(open))
    if(open)splitPreview.focus()
    else splitArrow.focus()
  }
  document.querySelector('#catalog-split-main').addEventListener('click',()=>{splitResult.textContent='已运行报告'})
  splitArrow.addEventListener('click',()=>showSplit(splitMenu.hidden))
  splitArrow.addEventListener('keydown',event=>{if(event.key==='ArrowDown'){event.preventDefault();showSplit(true)}})
  splitMenu.addEventListener('keydown',event=>{if(event.key==='Escape'){event.preventDefault();showSplit(false)}})
  splitPreview.addEventListener('click',()=>{splitResult.textContent='已预览报告';showSplit(false)})
  const summary=document.querySelector('#catalog-split-summary')
  const densities=['compact','detailed'].map(key=>document.querySelector('#catalog-split-'+key))
  summary.addEventListener('click',()=>summary.setAttribute('aria-checked',String(summary.getAttribute('aria-checked')!=='true')))
  for(const density of densities) density.addEventListener('click',()=>{
    for(const row of densities) row.setAttribute('aria-checked',String(row===density))
  })
  const form = document.querySelector('#catalog-form-actions')
  const actionResult = document.querySelector('#catalog-action-result')
  const field = document.querySelector('#catalog-reset-value')
  form.addEventListener('submit', event => {
    event.preventDefault()
    const data = new FormData(form)
    const action = event.submitter?.type === 'image' ? '图片提交' : '提交测试'
    actionResult.textContent = action + '：' + (data.get('message') || '空字段') + '；隐藏字段：' + data.get('sample-token')
  })
  form.addEventListener('reset', () => {
    requestAnimationFrame(() => { actionResult.textContent = '已恢复：' + field.value })
  })
  document.querySelector('#catalog-button').addEventListener('click', () => {
    actionResult.textContent = '普通按钮已触发。'
  })
  document.querySelector('#catalog-dialog-open').addEventListener('click', () => {
    document.querySelector('#catalog-dialog').showModal()
  })
  document.querySelector('#catalog-indeterminate').indeterminate = true
  const left = document.querySelector('#catalog-add-left')
  const right = document.querySelector('#catalog-add-right')
  const sum = document.querySelector('#catalog-output')
  const updateSum = () => { sum.value = Number.isFinite(left.valueAsNumber+right.valueAsNumber)
    ? String(left.valueAsNumber+right.valueAsNumber) : '请输入两个数字' }
  left.addEventListener('input', updateSum)
  right.addEventListener('input', updateSum)
  updateSum()

  function makeDemoAudio() {
    const rate = 8000, length = rate * 3
    const buffer = new ArrayBuffer(44 + length * 2)
    const data = new DataView(buffer)
    const write = (offset, text) => { for (const [i,char] of Array.from(text).entries()) data.setUint8(offset+i,char.charCodeAt(0)) }
    write(0,'RIFF');data.setUint32(4,36+length*2,true);write(8,'WAVE');write(12,'fmt ')
    data.setUint32(16,16,true);data.setUint16(20,1,true);data.setUint16(22,1,true)
    data.setUint32(24,rate,true);data.setUint32(28,rate*2,true);data.setUint16(32,2,true);data.setUint16(34,16,true)
    write(36,'data');data.setUint32(40,length*2,true)
    for (let i=0;i<length;i++) {
      const envelope=Math.min(i/400,(length-i)/600,1)
      data.setInt16(44+i*2,Math.round(Math.sin(i/rate*Math.PI*2*440)*650*envelope),true)
    }
    return URL.createObjectURL(new Blob([buffer],{type:'audio/wav'}))
  }
  const audioUrl = makeDemoAudio()
  document.querySelector('#catalog-audio').src = audioUrl
  window.addEventListener('pagehide', event => { if (!event.persisted) URL.revokeObjectURL(audioUrl) })
  document.querySelector('#catalog-video').src = 'data:video/webm;base64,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'

  const statuses = [...demoCatalog.querySelectorAll('[data-catalog-status]')].map(badge => ({
    badge, source: document.getElementById(badge.dataset.catalogStatus)
  }))
  function markCoverage() {
    const enabled=!!document.querySelector('[data-wow-bridge-overlay]')
    for (const {badge,source} of statuses) {
      const replaced=source?.matches('[data-wow-bridge-native],[data-wow-bridge-scroll]') || source?.querySelector('[data-wow-site-menu-trigger]') || document.querySelector('[data-wow-demo-proxy-for='+CSS.escape(source?.id||'-')+']')
      const kind=enabled ? replaced ? 'replaced' : 'native' : 'original'
      if (badge.dataset.coverage===kind) continue
      badge.dataset.coverage=kind
      badge.textContent=source?.type==='hidden'?'无可见界面':kind==='replaced'?'已替换':kind==='native'?'保留原版':'原版'
    }
  }
  let pending=0
  new MutationObserver(() => {
    if (pending) return
    pending=requestAnimationFrame(() => { pending=0;markCoverage() })
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-wow-bridge-native','data-wow-bridge-scroll']})
  markCoverage()
}
