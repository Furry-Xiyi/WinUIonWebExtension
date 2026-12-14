const launchSelector=':is(#copilot-chat-header-button,[data-telemetry-action="global.header.open_copilot_chat"],a[href="/copilot"],a[href="https://github.com/copilot"])'
export const githubCopilotMenuTrigger='button:is([class*="CopilotMenu__"],[data-telemetry-action="global.copilot_menu.open_menu"],[data-telemetry-action="global.header.open_copilot_menu"])'
export function githubCopilotLaunch(trigger,region=trigger?.closest('[data-testid=top-nav-right]')){
  if(!trigger||!region)return null
  const menuBox=trigger.getBoundingClientRect()
  return [...region.querySelectorAll(launchSelector)].find(node=>{
    if(node===trigger||!node.matches('a[href],button')||node.disabled||node.getAttribute('aria-disabled')==='true')return false
    if(node instanceof HTMLAnchorElement&&(node.origin!==location.origin||node.pathname!=='/copilot'))return false
    const r=node.getBoundingClientRect()
    return r.width>0&&r.height>0&&Math.abs(r.top-menuBox.top)<=4&&Math.abs(r.right-menuBox.left)<=8
  })||[...region.querySelectorAll('#copilot-chat-header-button,[data-telemetry-action="global.header.open_copilot_chat"]')].find(node=>node!==trigger&&node.matches('a[href],button')&&!node.disabled&&node.getAttribute('aria-disabled')!=='true'&&node.getClientRects().length>0)||null
}


export function preloadGithubCopilot(){window.dispatchEvent(new Event('preload-copilot-chat',{cancelable:true}))}

export function currentCopilotLaunch(trigger){
  if(trigger.isConnected)return githubCopilotLaunch(trigger)
  // React can replace both halves of the split button on dismissal.
  for(const replacement of document.querySelectorAll('header [data-testid=top-nav-right] '+githubCopilotMenuTrigger)){
    const launch=githubCopilotLaunch(replacement)
    if(launch)return launch
  }
  return null
}
export function githubCopilotPanelVisible(){
  const panels=document.querySelectorAll('#copilot-chat-panel,#copilot-chat-docked-content,[data-testid="copilot-chat-panel"]')
  return [...panels].some(panel=>{
    if(panel.closest('[inert],[hidden],[aria-hidden=true]')||!panel.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}))return false
    const r=panel.getBoundingClientRect()
    return r.width>0&&r.height>0&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight&&!!panel.firstChild
  })
}
