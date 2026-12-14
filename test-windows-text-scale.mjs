import assert from 'node:assert/strict'
import fs from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE ?? 'playwright')
const dir = path.resolve(process.env.WOW_DIST ?? 'dist')
const manifest = JSON.parse(await fs.readFile(path.join(dir, 'manifest.json'), 'utf8'))
const profile = await fs.mkdtemp(path.join(os.tmpdir(), 'wow-text-scale-'))
const browser = await chromium.launchPersistentContext(profile, { channel:'msedge', viewport:null, headless:false,
  args: ['--window-position=-12000,-12000', '--disable-extensions-except='+dir, '--load-extension='+dir] })
try {
  const page = browser.pages()[0]
  await page.goto('edge://extensions/')
  const ext = await page.evaluate(name=>new Promise(resolve=>{
    chrome.developerPrivate.getExtensionsInfo({includeDisabled:false,includeTerminated:false}, list=>resolve(list.find(x=>x.name===name)))
  }),manifest.name)
  assert.equal(ext?.version,manifest.version)
  const extPage=await browser.newPage()
  await extPage.goto('chrome-extension://'+ext.id+'/popup.html')
  const set=(key,value)=>extPage.evaluate(({key,value})=>chrome.storage.local.set({[key]:value}),{key,value})
  const pageId = await extPage.evaluate(async()=> (await chrome.tabs.query({ currentWindow:true }))[0].id)
  const zoom = factor => extPage.evaluate(({pageId,factor})=>chrome.tabs.setZoom(pageId,factor),{pageId,factor})
  const marker='meta[data-wow-extension-text-scale]'
  const measure=()=>page.evaluate(()=>({dpr:devicePixelRatio,manual:visualViewport.scale,preferred:getComputedStyle(document.documentElement).getPropertyValue('--wow-preferred-text-scale').trim()}))
  for(const url of ['https://github.com/microsoft/PowerToys','https://www.bing.com/search?q=WinUI']){
    await page.goto(url,{waitUntil:'domcontentloaded'})
    const origin=new URL(page.url()).origin
    assert.ok(origin.includes('bing.com')||origin==='https://github.com',origin)
    const before=await measure()
    assert.equal(await page.locator(marker).count(),0)
    await set('wow-text-scale:'+origin,true)
    await page.locator(marker).waitFor({state:'attached'})
    await page.waitForFunction(dpr=>devicePixelRatio < dpr, before.dpr)
    const after=await measure()
    assert.ok(Math.abs(before.dpr / after.dpr - 1.10) < .025)
    assert.equal(before.manual,after.manual)
    assert.ok(Number(after.preferred)>1,JSON.stringify(after))
    await zoom(1.2)
    await page.waitForFunction(dpr=>Math.abs(devicePixelRatio/dpr-1.2)<.01,after.dpr)
    await zoom(1)
    await page.waitForFunction(dpr=>devicePixelRatio===dpr,after.dpr)
    await page.reload({waitUntil:'domcontentloaded'})
    await page.locator(marker).waitFor({state:'attached'})
    await page.waitForFunction(dpr=>devicePixelRatio===dpr,after.dpr)
    await set('wow-disabled:'+origin,true)
    await page.locator(marker).waitFor({state:'detached'})
    await page.waitForFunction(dpr=>devicePixelRatio===dpr,before.dpr)
    await set('wow-disabled:'+origin,false)
    await page.locator(marker).waitFor({state:'attached'})
    await page.evaluate(()=>{
      const meta=document.createElement('meta')
      meta.name='text-scale';meta.content='legacy';meta.id='test-site-meta'
      document.head.append(meta)
    })
    await page.locator(marker).waitFor({state:'detached'})
    assert.equal(await page.locator('#test-site-meta').getAttribute('content'),'legacy')
    console.log('PASS',origin,before,after)
  }
  await page.goto('https://example.com/',{waitUntil:'domcontentloaded'})
  await set('wow-text-scale:https://example.com',true)
  assert.equal(await page.locator(marker).count(),0)
} finally { await browser.close() }
