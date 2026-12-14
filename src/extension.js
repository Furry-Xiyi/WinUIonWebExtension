import { createDemoContent, renderDemoHeader } from './demo-content.js'
import { createSiteTextScale, supportsSiteTextScale } from './site-text-scale.js'
import {
  Teleport, createApp, createRenderer, h, nextTick, nodeOps, patchProp,
  onMounted, ref, shallowRef,
} from 'vue'
import {
  AutoSuggestBox, Button, CalendarDatePicker, CheckBox, ColorPicker, ComboBox, ContentDialog, DatePicker, DropDownButton, Expander, Flyout, FontIcon, HyperlinkButton, ListBox, MediaPlayerElement, NumberBox, PasswordBox, RichEditBox, TimePicker,
  ProgressBar, RadioButton, ScrollBar, Slider, StackPanel, TextBlock, TextBox, ToggleButton, ToggleSwitch, ToolTip, ToolTipService,
  createI18n, i18nKey, registerWinUIComponents,
} from 'winuionweb'
import { xamlThemeKey } from 'winuionweb/runtime'
import { bingSearchActionSelector, bingSearchAction, bingMediaFilter, renderBingSearchAction, bingSearchActionShadowCss } from './bing-search-actions.js'
import { createBingSurfaces, bingSurfaceCss, bingSurfaceShadowCss } from './bing-surfaces.js'
import { bingButtonStyle } from './bing-button-style.js'
import { createBingSuggestions, bingSuggestionsCss } from './bing-suggestions.js'
import summaryCopyCss from './bing-summary-copy.css?inline'
import summaryCopyShadowCss from './bing-summary-copy-shadow.css?inline'
import { createBingQuery } from './bing-query.js'
import { createSiteFieldRoots, isSiteFieldRootOwned, siteFieldRootCss, siteFieldRootShadowCss } from './site-field-root.js'
import { summaryControlSelector, bingSummaryKind, renderBingSummary, bingSummaryShadowCss } from './bing-summary.js'
import { overviewRoot, overviewSelector, overviewInfoSelector, overviewShowAllSelector, bingOverviewKind, renderBingOverview, submitOverviewField, overviewComposerParts, createBingOverviewDecorations, bingOverviewShadowCss, bingOverviewCss } from './bing-overview.js'
import bingPortraitCss from './bing-portrait.css?inline'
import { bingFooterCss, bingFooterShadowCss } from './bing-footer.js'
import { bindWinUITextHistory, createTextContextMenu } from './text-context-menu.js'
import { createPageMenu } from './context-menu.js'
import { readMoreSelector, isBingReadMore, placeBingReadMore, renderBingReadMore, readMoreCss, readMoreShadowCss } from './bing-readmore.js'
import { isBingFlowSource } from './bing-flow.js'
import { createBingInlineNews, isInlineNewsSource, inlineNewsCss, inlineNewsShadowCss } from './bing-inline-news.js'
import { createGithubCookieDialog, githubCookieDialogCss, githubCookieDialogShadowCss, isGithubCookieDialogSource } from './github-cookie-dialog.js'
import { createGithubFooter, githubFooterCss, githubFooterShadowCss, isGithubFooterSource } from './github-footer.js'
import { createGithubLoading, githubLoadingCss } from './github-loading.js'
import { createGithubGlobal, createGithubMobile, isGithubMobileSource, githubGlobalCss, githubGlobalShadowCss } from './github-global.js'
import { createGithubAvatar, githubAvatarCss, githubAvatarShadowCss } from './github-avatar.js'
import { createGithubType } from './github-type.js'
import { createGithubQuery, isGithubQuerySource, githubQueryCss, githubQueryShadowCss } from './github-query.js'
import { createGithubLanguages, isGithubLanguageSource, githubLanguagesCss, githubLanguagesShadowCss } from './github-languages.js'
import { createGithubInfo, githubInfoCss, githubInfoShadowCss } from './github-info.js'
import { createGithubSearch, githubSearchCss, githubSearchShadowCss } from './github-search.js'
import { createSiteHeader, isSiteHeaderSource, siteHeaderCss, siteHeaderShadowCss } from './site-header.js'
import { createLearnMenu, learnMenuCss } from './learn-menu.js'
import { createLearn, learnCss, learnShadowCss } from './ms-learn.js'
import { createGithubToolbar, isGithubToolbarSource, githubToolbarCss, githubToolbarShadowCss } from './github-toolbar.js'
import { createGithubFiles, isGithubFileSource, githubFileCss, githubFileShadowCss } from './github-files.js'
import { createGithubTree, isGithubTreeSource, githubTreeCss, githubTreeShadowCss } from './github-tree.js'
import { createGithubRail, githubRailCss, githubRailShadowCss, githubActivityGraphicCss } from './github-rail.js'
import { createDashboardTitle, dashboardTitleCss, dashboardTitleShadowCss } from './github-dashboard-title.js'
import { createDashboardSplit, dashboardSplitCss, dashboardSplitShadowCss, isDashboardSplitSource } from './github-dashboard-split.js'
import { createDashboardMenu, dashboardMenuCss, dashboardMenuShadowCss } from './github-dashboard-menu.js'
import { createGithubNav, isGitHubNavSource, githubNavCss, githubNavShadowCss } from './github-nav.js'
import { createBingPaa, isBingPaaSource, bingPaaCss, bingPaaShadowCss } from './bing-paa.js'
import { createBingRelated, isBingRelatedSource, bingRelatedCss, bingRelatedShadowCss } from './bing-related.js'
import { isNewsHeadline, newsIcon, newsScope, newsControlSelector, newsMetaSelector, isNewsMeta, newsCss, newsShadowCss } from './bing-news.js'
import { connectSystemAccentColorHost, createBrowserSystemAccentColorHostAdapter } from 'winuionweb/system-accent-color'
import { extraSiteControls, siteTextCandidates, nativeSiteTextField, nativeFieldInsets, isSiteCommandAnchor, semanticControl, keepSiteWidget, siteFits, siteTheme, submitByEnter, siteShadowCss, measureSiteCaption, prepareSiteCaption, siteCaptionOffset, siteButtonAppearance, siteMenuLink, styledButtonLink, plainSiteEditor, simpleSiteIcon, observeSiteIcon } from './site-controls.js'
import packageCss from 'winuionweb/style.css?inline'
import { createBingPager, bingPagerCss } from './bing-pager.js'
import { createBingSelector, isBingScopeSource, bingScopeCss, bingScopeShadowCss } from './bing-selector.js'
import { watchNativeWinUI } from './site-native-winui.js'
import { createSiteMenuTrigger, isSiteMenuTriggerSource, isSiteSplitMember, siteMenuTriggerCss, siteMenuTriggerShadowCss } from './site-menu-trigger.js'

const KEY = '__wowNativeControlReplacer_01'
const MARK = 'data-wow-bridge-native'
const MEASURE = 'data-wow-bridge-measure'
const SHELL = 'data-wow-bridge-shell'
const supportedSelector = 'button,input,textarea,select,progress,meter,a[href],#sw_clx[role=button],.rd_card_sm > a.rd_card_sm_exp,'+newsControlSelector+','+newsMetaSelector+','+readMoreSelector+','+summaryControlSelector+','+bingSearchActionSelector+','+overviewSelector
const mappings = [
  ['button / input submit, reset', 'Button'],
  ['a[href] (文字链接 / text links)', 'HyperlinkButton'],
  ['input text, search, tel, url / textarea', 'TextBox'],
  ['input checkbox / role=switch', 'CheckBox / ToggleSwitch'],
  ['input radio', 'RadioButton'],
  ['input number / range', 'NumberBox / Slider'],
  ['select (单选 / single)', 'ComboBox'],
  ['input date', 'CalendarDatePicker'],
  ['progress / meter', 'ProgressBar'],
  ['role=button / switch / progressbar', 'Button / ToggleSwitch / ProgressBar'],
  ['aria-pressed', 'ToggleButton'],
  ['页面和可滚动容器 / scrolling areas', 'ScrollBar'],
]
const zh = (navigator.languages?.[0] || navigator.language || 'en').toLowerCase().startsWith('zh')
const themePreference = matchMedia('(prefers-color-scheme: dark)')
const compactWidth = matchMedia('(max-width: 760px)')
const touchInput = matchMedia('(hover: none) and (pointer: coarse)')
const isCompactViewport = () => compactWidth.matches || touchInput.matches
const viewportLayout = () => isCompactViewport() ? 'mobile' : 'desktop'
const writeViewportLayout = () => { document.documentElement.dataset.wowViewportLayout=viewportLayout() }
function viewportChanged() {
  writeViewportLayout()
  queueLayout()
}
const theme = ref(themePreference.matches ? 'dark' : 'light')
const requested = () => theme.value === 'dark' ? 'Dark' : 'Light'
const className = () => 'win-theme-scope theme-' + theme.value
const agentsStyles = new CSSStyleSheet()
// The extension has no OS accent host. Ask the package for its own fallback
// and derive all brushes once, without installing a page-level host or timer.
function fallbackTheme() {
  const adapter = createBrowserSystemAccentColorHostAdapter(window)
  const palette=adapter.Read()
  const probe = document.createElement('div')
  const disconnect = connectSystemAccentColorHost({Read:()=>palette,Subscribe:()=>()=>{}},probe)
  const declarations = probe.style.cssText
  disconnect()
  return declarations
}
agentsStyles.replaceSync(packageCss)
// Package :root rules cannot match inside a shadow tree. Adopt the package's
// motion tokens without replacing component transitions or theming the host page.
const motionProperties=['--faster-duration','--fast-duration','--normal-duration','--fast-out-slow-in']
const packageRootTokens=names=>names.map(name=>{
  const value=[...agentsStyles.cssRules].find(rule=>rule.selectorText?.split(',').some(selector=>selector.trim()===':root') && rule.style?.getPropertyValue(name))?.style.getPropertyValue(name)
  return value ? name+':'+value+';' : ''
}).join('')
const motionTokens=packageRootTokens(motionProperties)
const controlCornerTokens=packageRootTokens(['--ControlCornerRadius','--OverlayCornerRadius'])
// ContentDialog's geometry lives on :root in the npm stylesheet. Copy
// only those metrics into the two GitHub dialogs, leaving colors and the
// command grid to the package.
const dialogTokens=packageRootTokens(['--ContentDialogBorderWidth','--OverlayCornerRadius','--ContentDialogPadding','--ContentDialogSeparatorThickness'])
const shellStyles = new CSSStyleSheet()
shellStyles.replaceSync('.wow-bridge-scope{--winui-font-Caption-size:calc(12px * var(--wow-preferred-text-scale,1));--winui-font-Caption-line:calc(16px * var(--wow-preferred-text-scale,1));--winui-font-Body-size:calc(14px * var(--wow-preferred-text-scale,1));--winui-font-Body-line:calc(20px * var(--wow-preferred-text-scale,1));--winui-font-BodyStrong-size:var(--winui-font-Body-size);--winui-font-BodyStrong-line:var(--winui-font-Body-line)}' +
  ':host{font-family:"Segoe UI",system-ui,sans-serif;box-sizing:border-box}' +
  '.wow-bridge-scope .win-textbox-delete-glyph{font-family:"WinUIOnWeb Fluent Icons"}' +
  '.wow-bridge-scope{display:block;box-sizing:border-box;'+fallbackTheme()+motionTokens+controlCornerTokens+dialogTokens+'}' +
  '@media(prefers-reduced-motion:reduce){.wow-bridge-scope{--faster-duration:0s;--fast-duration:0s;--normal-duration:0s}}' +
  '.wow-bridge-scope>:is(.win-textbox,.win-combo-box,.win-number-box,.win-slider-root,.win-calendar-date-picker,.win-progress-bar){width:100%;min-width:0;max-width:100%}' +
  '.wow-bridge-scope .win-calendar-date-picker .picker-background{border-radius:var(--picker-corner-radius)!important}' +
  '.wow-action-panel{padding:16px;box-sizing:border-box;background:var(--SolidBackgroundFillColorBaseBrush,Canvas);color:var(--TextFillColorPrimaryBrush,CanvasText)}' +
  '.wow-action-panel :is(.win-text-block,.win-switch-label){font-size:var(--winui-font-Body-size,14px)!important;line-height:var(--winui-font-Body-line,20px)!important}'+
  '.wow-action-panel .wow-panel-title{font-size:calc(22px * var(--wow-preferred-text-scale,1))!important;line-height:1.25!important}'+
  '.wow-action-panel .mapping-row{font-size:var(--winui-font-Caption-size,12px)!important;line-height:var(--winui-font-Caption-line,16px)!important}'+
  ':host([data-wow-bing-link=result]) .win-hyperlink-content-presenter{padding:0!important;min-height:0!important;justify-content:start}' +
  ':host([data-wow-bing-link=result]) .win-button-default-text{line-height:var(--wow-native-line-height)!important;white-space:normal;overflow-wrap:anywhere;text-align:left}' +
  ':host([data-wow-bing-link=result][data-wow-bridge-sized]) .wow-bridge-scope>.win-hyperlink-button{width:auto!important;height:auto!important;font-size:var(--wow-native-font-size)!important;vertical-align:top}' +
  ':host([data-wow-github-search-dialog=search]) .content-dialog,.content-dialog:has(.wow-github-cookie-body){'+dialogTokens+'}' +
  '.wow-bridge-scope:has(.content-dialog-container,.date-time-picker-overlay) .wow-page-scroll-adapter{visibility:hidden!important;pointer-events:none!important}'+
    ':host([data-wow-own-query]) .win-auto-suggest-box{display:flex;vertical-align:top}' +
  ':host([data-wow-site-kind=demo-popover]) .win-dropdown-content-presenter{white-space:nowrap;overflow:visible}'+
  ':host([data-wow-site-kind=demo-media]) :is(.win-media-player-element:not(:fullscreen),.win-media-player-surface,.win-media-transport-panel){border-radius:var(--OverlayCornerRadius,8px)!important}'+
  ':host([data-wow-site-kind=demo-media]) .win-media-player-element:fullscreen .win-media-player-surface{border-radius:0!important}'+
  ':host([data-wow-audio-only]) :is(.win-media-player-element,.win-media-player-surface){display:block!important;background:transparent!important;aspect-ratio:auto!important;overflow:visible!important;height:auto!important}'+
  ':host([data-wow-audio-only]) .win-media-player-video{width:1px!important;height:1px!important;opacity:0;pointer-events:none}'+
  ':host([data-wow-audio-only]) .win-media-transport-controls{position:relative!important;inset:auto!important;opacity:1!important;display:block!important;height:auto!important}'+
  ':host([data-wow-audio-only]) .win-media-transport-panel{margin:0!important;width:100%!important;min-width:0!important;transform:none!important;pointer-events:auto!important}'+
  ':host([data-wow-audio-only]) [data-template-part=CastButton]{display:none!important}'+
  siteShadowCss + siteFieldRootShadowCss + siteMenuTriggerShadowCss + dashboardMenuShadowCss + dashboardTitleShadowCss + dashboardSplitShadowCss + githubRailShadowCss + githubFooterShadowCss + githubCookieDialogShadowCss + githubNavShadowCss + githubTreeShadowCss + githubFileShadowCss + githubToolbarShadowCss + learnShadowCss + siteHeaderShadowCss + githubSearchShadowCss + githubInfoShadowCss + githubLanguagesShadowCss + githubQueryShadowCss + githubAvatarShadowCss + githubGlobalShadowCss + bingSearchActionShadowCss + bingScopeShadowCss + bingSurfaceShadowCss + newsShadowCss + bingRelatedShadowCss + bingPaaShadowCss + inlineNewsShadowCss + readMoreShadowCss + bingFooterShadowCss + bingSummaryShadowCss + summaryCopyShadowCss + bingOverviewShadowCss +
  '.wow-demo-tooltip-content{display:inline-flex;align-items:center;gap:6px}.wow-tooltip-rich{min-width:0;overflow-wrap:anywhere}.wow-tooltip-rich p{margin:0}.wow-tooltip-rich ul,.wow-tooltip-rich ol{margin:0;padding-inline-start:1.4em}'+
  '.wow-demo-datetime{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px;width:100%;height:100%}'+
  '.wow-demo-header-grid :is(.wow-demo-header-intro,.wow-demo-header-actions){min-width:0}'+
  ':host([data-wow-demo-ui-mobile]) .wow-demo-header-grid{grid-template-columns:minmax(0,1fr)!important;grid-template-rows:auto auto!important}'+
  ':host([data-wow-demo-ui-mobile]) .wow-demo-header-grid .wow-demo-header-actions{grid-column:1!important;grid-row:2!important}'+
  ':host([data-wow-demo-stacked-date]) .wow-demo-datetime{grid-template-columns:minmax(0,1fr);height:auto;gap:6px}'+
  ':host([data-wow-demo-stacked-date]) :is(.win-calendar-date-picker,.win-time-picker){width:100%;min-width:0;max-width:100%}'+
  ':host([data-wow-site-kind=listbox]) .win-list-box-item{padding:2px 8px;line-height:18px}'+
  ':host([data-wow-site-kind=listbox]) .win-list-box{width:100%!important;height:100%!important}'+
  ':host([data-wow-site-kind=suggestions]) .win-auto-suggest-box{width:100%!important;height:100%!important}'+
  ':host([data-wow-site-kind=demo-password]) .win-password-box{width:100%!important;height:100%!important}'+
  ':host([data-wow-site-kind=color]) .win-dropdown-button{width:100%!important;height:100%!important;min-width:0!important;min-height:0!important}'+
  ':host([data-wow-site-kind=color]) .win-button-content-presenter{padding:0!important;overflow:hidden;border-radius:inherit}'+
  ':host([data-wow-site-kind=color]) .win-dropdown-root-grid{grid-template-columns:minmax(0,1fr) min(24px,44%)!important;grid-template-rows:minmax(0,1fr)!important}'+
  ':host([data-wow-site-kind=color]) .win-dropdown-content-presenter{display:block;justify-self:stretch!important;align-self:stretch!important;height:100%;min-width:0}'+
  ':host([data-wow-site-kind=color]) .win-dropdown-chevron{margin:0!important;place-self:center!important}'+
  ':host([data-wow-site-kind=color]) .wow-color-swatch{display:block;width:100%;height:100%;min-height:100%;border-radius:var(--ControlCornerRadius,4px) 0 0 var(--ControlCornerRadius,4px)}'+
  ':host([data-wow-site-kind=radio]) .win-radio-button{display:flex;align-items:center;justify-content:center;width:100%;height:100%;padding:0;gap:0}'+
  ':host([data-wow-site-kind=radio]) .win-radio-glyph{flex:none;width:min(20px,100%);height:min(20px,100%);margin:0}'+
  ':host([data-wow-site-kind=radio]) .win-radio-check{width:min(12px,75%);height:min(12px,75%)}'+
  ':host([data-wow-site-kind=radio]) .win-radio-content{display:none}'+
  ':host([data-wow-site-kind=switch]) .win-switch-root{display:flex;width:100%;height:100%;align-items:stretch;justify-content:center}'+
  ':host([data-wow-site-kind=switch]) .win-switch-wrap{display:flex;min-width:0;min-height:0;width:100%;height:100%;gap:0;align-items:center;justify-content:center}'+
  ':host([data-wow-site-kind=switch]) .win-switch{transform:scale(var(--wow-switch-track-scale,1))}'+
  ':host([data-wow-site-kind=switch]) .win-switch-label{display:none}'+
  ':host([data-wow-site-kind=progress]) .win-progress-bar{display:block;vertical-align:top}'+
  ':host([data-wow-bridge-sized]) .wow-bridge-scope{width:100%;height:100%;min-width:0;min-height:0}' +
  ':host([data-wow-bridge-sized]) .wow-bridge-scope>:is(.win-textbox,.win-btn,.win-hyperlink-button,.win-combo-box,.win-number-box,.win-calendar-date-picker,.win-slider-root,.win-progress-bar){width:100%!important;height:100%!important;min-width:0!important;min-height:0!important;max-width:100%;box-sizing:border-box}' +
  ':host([data-wow-bridge-sized]) .wow-bridge-scope>:is(.win-checkbox,.win-radio-button,.win-switch-root){min-width:0;min-height:0;max-width:100%;max-height:100%;align-items:center}' +
  ':host([data-wow-bridge-sized]) .wow-bridge-scope>:is(.win-checkbox,.win-radio-button,.win-switch-root) :is(.win-checkbox-check,.win-radio-mark){max-height:100%}' +
  ':host([data-wow-github-sidebar-token]) .win-hyperlink-button{background:var(--wow-sidebar-token-fill)!important;color:var(--wow-sidebar-token-text)!important;border:1px solid var(--wow-sidebar-token-border)!important;border-radius:5px!important;text-decoration:none!important}'+
  ':host([data-wow-github-sidebar-token]) .win-hyperlink-button:hover{filter:brightness(1.12)}'+
  ':host([data-wow-bridge-sized]) .wow-bridge-scope>.win-textbox{--TextControlThemeMinHeight:var(--wow-native-height);--TextControlThemePadding:var(--wow-native-text-padding)}' +
  // The package paints the presenter up to the stroke. Native padding
  // belongs inside this surface, not between the surface and the stroke.
  ':host([data-wow-bridge-sized]) .wow-bridge-scope>.win-btn{padding:0!important}' +
  ':host([data-wow-bridge-sized]:not([data-wow-bing-control])) .wow-bridge-scope>.win-btn>.win-button-content-presenter{padding:0 var(--wow-native-pad-right) 0 var(--wow-native-pad-left)!important;min-width:0;box-sizing:border-box}' +
  ':host([data-wow-bridge-sized]) .wow-bridge-scope>.win-hyperlink-button{padding:0!important;font-size:var(--wow-native-font-size)!important;line-height:normal}' +
  '.wow-bing-control-content{display:flex;align-items:center;position:relative;width:100%;height:100%;box-sizing:border-box;min-width:0}' +
  '.wow-bing-control-text{position:absolute;left:var(--wow-bing-text-left);top:var(--wow-bing-text-top);display:flex!important;align-items:center;white-space:nowrap;font-size:var(--wow-native-font-size)!important;line-height:var(--wow-bing-text-height)!important;max-width:calc(100% - var(--wow-bing-text-left) - 4px);overflow:hidden;text-overflow:ellipsis}' +
  '.wow-bing-control-glyph{position:absolute;left:var(--wow-bing-icon-left);top:50%;transform:translateY(-50%)}' +
  '.wow-bing-control-tail{position:absolute;right:var(--wow-native-pad-right);top:50%;transform:translateY(-50%)}' +
  ':host([data-wow-bing-control]) .win-hyperlink-content-presenter,:host([data-wow-bing-control]) .win-btn .win-button-content-presenter{width:100%;height:100%;min-height:0;padding:0!important}' +
  ':host([data-wow-bing-control][data-wow-bridge-sized]) .wow-bridge-scope>.win-btn{padding:0!important;min-width:0!important}' +
  ':host([data-wow-bing-control=related]) .win-button-content-presenter{align-items:center!important}' +
  ':host([data-wow-bing-control=summary-action]) .win-button-content-presenter{align-items:center!important;justify-content:center!important}',

)

const formControl = el => el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement ||
  el instanceof HTMLButtonElement || el instanceof HTMLSelectElement
const nativeValue = {
  input: Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set,
  textarea: Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set,
  select: Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'selectedIndex')?.set,
}
const sizeNumber = (value, fallback) => String(value).trim() && Number.isFinite(Number(value)) ? Number(value) : fallback
const trimText = text => String(text || '').trim().replace(/\s+/g, ' ')
const localDate = date => {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) return ''
  const pad = n => String(n).padStart(2, '0')
  return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
}
function readDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(0)
  date.setHours(12, 0, 0, 0)
  date.setFullYear(y, m - 1, d)
  return date
}

function hasInk(el) {
  const css = getComputedStyle(el)
  return css.display !== 'none' && css.visibility === 'visible' && (el.hasAttribute(MEASURE) || Number(css.opacity) !== 0) &&
    parseFloat(css.fontSize) > 0 && !/^(transparent|rgba\([^)]*,\s*0(?:\.0+)?\))$/.test(css.color) &&
    !['transparent','rgba(0, 0, 0, 0)'].includes(css.webkitTextFillColor)
}
function visibleCaption(el) {
  if (!hasInk(el)) return ''
  const bounds = el.getBoundingClientRect()
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
  const range = document.createRange()
  const pieces = []
  for (let node = walker.nextNode(); node && pieces.length < 32; node = walker.nextNode()) {
    if (!trimText(node.nodeValue)) continue
    let parent = node.parentElement, hidden = false
    while (parent && parent !== el) {
      const css = getComputedStyle(parent)
      const box = parent.getBoundingClientRect()
      if (!hasInk(parent) || css.clipPath !== 'none' || css.clip !== 'auto' ||
          ((box.width <= 2 || box.height <= 2) && css.overflow !== 'visible') || parent.closest('svg,script,style')) {
        hidden = true; break
      }
      parent = parent.parentElement
    }
    if (hidden) continue
    range.selectNodeContents(node)
    if ([...range.getClientRects()].some(r => Math.min(r.right,bounds.right) - Math.max(r.left,bounds.left) > 2 &&
        Math.min(r.bottom,bounds.bottom) - Math.max(r.top,bounds.top) > 2)) pieces.push(node.nodeValue)
  }
  return trimText(pieces.join(!bingPageKind() || el.matches('.b_algo h2 > a') ? '' : ' '))
}
const bingSpecialSelector = '#b_header #sb_go_par input#sb_form_go,.richrsrailsuggestion > a[href],button.acf-accordion-item__hdr,#sw_clx[role=button],.rd_card_sm > a.rd_card_sm_exp'
function bingSpecial(el) {
  if (!bingPageKind() || !el.matches(bingSpecialSelector)) return ''
  if (el.matches('.richrsrailsuggestion > a[href]')) return 'related'
  if (el.id==='sb_form_go') return 'search-go'
  if (el.id==='sw_clx') return 'search-clear'
  if (el.matches('.rd_card_sm > a.rd_card_sm_exp')) return 'summary-action'
  if (el.matches('button.acf-accordion-item__hdr')) return 'accordion'
  return ''
}
const demoIcons={Search:'\uE721'}
function ownedDemo() {
  return document.body?.dataset.wowReplacerView==='demo' && location.protocol==='chrome-extension:' && location.host===chrome.runtime?.id
}
function demoPassword(el) { return ownedDemo() && el.matches('#catalog-password[type=password]') }
function listOptions(el) {
  if (el.options.length<1 || el.options.length>80 || el.querySelector('optgroup,option[disabled],option[hidden]')) return null
  const items=[...el.options].map(option=>option.text)
  return el.multiple&&new Set(items).size!==items.length?null:items
}
function suggestionsFor(el) {
  if (!el.list || !el.list.matches('datalist') || el.list.options.length>100) return null
  const text=el.value.toLocaleLowerCase()
  const entries=new Map()
  for (const option of el.list.options) {
    const {value,label}=option
    if (option.disabled || !value || !(value.toLocaleLowerCase().includes(text) || label.toLocaleLowerCase().includes(text))) continue
    const display=label && label!==value ? label+' · '+value : value
    entries.set(JSON.stringify([value,label]),{value,display})
  }
  return [...entries.values()]
}
function demoGlyph(el) {
  if (document.body?.dataset.wowReplacerView!=='demo' || !el.matches('button[data-wow-demo-icon]')) return undefined
  return Object.hasOwn(demoIcons,el.dataset.wowDemoIcon)?demoIcons[el.dataset.wowDemoIcon]:undefined
}
function demoReferenceLink(el) {
  return ownedDemo() && el instanceof HTMLAnchorElement && el.matches('#demo-catalog .catalog-note > a[href]') &&
    el.origin==='https://html.spec.whatwg.org' &&
    (/^\/multipage\/(?:input|interactive-elements)\.html$/).test(el.pathname)
}

function ownDemoLink(el) {
  return document.body?.dataset.wowReplacerView==='demo' && location.protocol==='chrome-extension:' &&
    el.protocol===location.protocol && el.origin===location.origin && el.pathname===location.pathname && !!el.hash
}
const demoStructures={
  'catalog-details':'demo-details','catalog-dialog-open':'demo-dialog',
  'catalog-popover-open':'demo-popover','catalog-editor':'demo-editor',
  'catalog-audio':'demo-media','catalog-video':'demo-media','catalog-output':'demo-output',
}
function demoStructure(el) { return ownedDemo()&&Object.hasOwn(demoStructures,el.id)?demoStructures[el.id]:null }
function identify(el) {
  const structure=demoStructure(el)
  if (structure) return structure
  if (demoGlyph(el)) return 'demo-icon'
  const page=bingPageKind()
  const overviewKind=bingOverviewKind(el,page)
  if (overviewKind) return overviewKind
  if (isBingReadMore(el,page)) return 'read-more'
  if (bingSearchAction(el,page)) return 'search-action'
  const summaryKind=bingSummaryKind(el,page)
  if(summaryKind)return summaryKind
  if (page && isNewsHeadline(el,page)) return 'news-headline'
  if (page && newsIcon(el,page)) return 'news-icon'
  if (page && isNewsMeta(el,page)) return 'news-text'
  const special = bingSpecial(el)
  if (special) return special
  if (!page) {
    if (plainSiteEditor(el)) return 'editable-text'
    const role = semanticControl(el)
    if (role && (role !== 'button' || trimText(el.textContent) || el.hasAttribute(MARK) || simpleSiteIcon(el))) return role
    if (el.matches('button[role=checkbox],button[role=switch]')) return null
  }
  if (el instanceof HTMLAnchorElement) {
    if ((!/^https?:$/.test(el.protocol) && !ownDemoLink(el)) || el.hasAttribute('download') ||
        (el.getAttribute('role') && el.getAttribute('role') !== 'link' && !isSiteCommandAnchor(el) && siteMenuLink(el)!=='aria' && !styledButtonLink(el))) return null
    const caption = el.hasAttribute(MARK) ? trimText(el.textContent) : visibleCaption(el)
    if (!caption || caption.length > 160 ||
        el.querySelector('button,input,select,textarea,img,picture,video,canvas,article,section,form') ||
        (isInlineProse(el) && !demoReferenceLink(el) && !styledButtonLink(el))) return null
    if(!page && isSiteCommandAnchor(el)) return 'button'
    if(location.hostname==='github.com' && el.origin===location.origin && el.classList.contains('btn') &&
       el.closest('.Layout-sidebar .h-card') && el.pathname==='/login' &&
       new URL(el.href).searchParams.has('return_to'))return 'button'
    return 'link'
  }
  if (el instanceof HTMLButtonElement) {
    if (simpleSiteIcon(el,el.hasAttribute(MARK))) return 'button'
    if (el.querySelector('img,svg,picture,canvas') || !(el.hasAttribute(MARK) ? trimText(el.textContent) : visibleCaption(el))) return null
    return 'button'
  }
  if (el instanceof HTMLTextAreaElement) return 'textarea'
  if (el instanceof HTMLSelectElement) return !el.multiple && el.size <= 1 ? 'select' : listOptions(el) ? 'listbox' : null
  if (el instanceof HTMLProgressElement || el instanceof HTMLMeterElement) return 'progress'
  if (!(el instanceof HTMLInputElement)) return null
  if (['button', 'submit', 'reset'].includes(el.type)) {
    if (!el.hasAttribute(MARK) && (!hasInk(el) || Math.abs(parseFloat(getComputedStyle(el).textIndent) || 0) >= el.offsetWidth ||
      (el.hasAttribute('value') && !trimText(el.value)))) return null
    return 'button'
  }
  if (['text','search','tel','url','email'].includes(el.type)) return el.hasAttribute('list') ?
    (suggestionsFor(el) ? 'suggestions' : null) : ownSearchField(el)?'demo-search':'text'
  if (el.type==='time' && !el.readOnly && !el.matches('[min],[max],[step]') && (!el.value || /^\d{2}:\d{2}$/.test(el.value))) return 'time'
  if (ownedDemo() && ['month','week','datetime-local'].includes(el.type)) return 'demo-'+el.type
  if (demoPassword(el)) return 'demo-password'
  if (ownedDemo() && el.type==='file' && el.id==='catalog-file') return 'demo-file'
  if (ownedDemo() && el.type==='image' && el.id==='catalog-image') return 'demo-image'
  if (el.type==='color' && !el.matches('[alpha],[colorspace],[list]') && /^#[\da-f]{6}$/i.test(el.value)) return 'color'
  if (el.type === 'checkbox') return el.matches('[role=switch],[switch]') ? 'switch' : 'checkbox'
  if (['radio', 'number', 'range', 'date'].includes(el.type)) return el.type
  return null
}

function isInlineProse(anchor) {
  const parent = anchor.parentElement
  if (!parent) return false
  if (anchor.closest('p,dd,dt,blockquote,.b_definition,#b_dictionary')) return true
  return getComputedStyle(anchor).display === 'inline' && [...parent.childNodes].some(node => node !== anchor &&
    node.nodeType === Node.TEXT_NODE && trimText(node.nodeValue).length > 0)
}
function isDashboardFeedbackControl(el){
  return location.hostname==='github.com' && document.body.classList.contains('logged-in')
    && !!el.closest('dialog#dashboard-preview-feedback-dialog[data-wow-github-original-dialog]')
    && el.matches('input[type=radio][id^=rating_],textarea#dashboard-feedback-content,button[data-close-dialog-id=dashboard-preview-feedback-dialog],button[type=submit].Button--primary')
}
function eligible(el) {
  if (!(el instanceof HTMLElement) || !el.isConnected || el.hasAttribute(MARK)) return false
  if (!isDashboardFeedbackControl(el) && !demoStructure(el)) {
    if (el.closest('[hidden],[inert],['+SHELL+'],[data-xaml-root],.win-theme-scope')) return false
    if (!plainSiteEditor(el) && el.closest('[contenteditable="true"]')) return false
    if (!nativeSiteTextField(el) && !plainSiteEditor(el) && el.closest('dialog')) return false
  }
  if (formControl(el) && !demoPassword(el) && (el.form?.querySelector('input[type="password"], input[autocomplete^="cc-"], input[autocomplete="one-time-code"]') ||
      el.matches('input[autocomplete*="password"],input[autocomplete="one-time-code"],input[autocomplete^="cc-"]'))) return false
  const { width, height } = el.getBoundingClientRect()
  const css = getComputedStyle(el)
  return width > 0 && height > 0 && css.display !== 'none' && css.visibility === 'visible'
}

function ownSearchField(el) {
  return ownedDemo() && el.id==='catalog-search' && el.form?.id==='catalog-search-form'
}
function isSearchField(el) {
  if (el.matches('input[type="search"],[role="searchbox"],[enterkeyhint="search"],[inputmode="search"]')) return true
  if (el.closest('search,[role="search"]')) return true
  const form = el.form
  const hint = el.name?.toLowerCase()
  if (!form || !['q','query','search','keyword'].includes(hint)) return false
  try { return /(?:^|\/)search\/?$/i.test(new URL(form.action).pathname) } catch { return false }
}

function fieldLabel(el) {
  const fromId = (el.getAttribute('aria-labelledby') || '').split(/\s+/).filter(Boolean)
    .map(id => trimText(document.getElementById(id)?.textContent)).filter(Boolean).join(' ')
  return el.getAttribute('aria-label') || fromId ||
    (el.labels ? [...el.labels].map(label => trimText(label.textContent)).filter(Boolean).join(' ') : '') ||
    el.getAttribute('placeholder') || el.getAttribute('title') || el.getAttribute('name') || ''
}

function valueEvent(el, type) {
  const Ctor = type === 'input' && typeof InputEvent === 'function' ? InputEvent : Event
  el.dispatchEvent(new Ctor(type, { bubbles: true, composed: type === 'input' }))
}

function makeScope(tag = 'span', shadowOptions) {
  const existing=tag instanceof HTMLElement
  const host=existing?tag:document.createElement(tag)
  if (!existing) host.setAttribute(SHELL,'')
  const shadow=host.shadowRoot??host.attachShadow({mode:'open',...shadowOptions})
  shadow.adoptedStyleSheets = [agentsStyles, shellStyles]
  const mount = document.createElement('div')
  mount.className = 'wow-bridge-scope ' + className()
  shadow.replaceChildren(mount)
  return { host, shadow, mount }
}

const demoContent = createDemoContent(makeScope, entry => { entry.mount.className = 'wow-bridge-scope ' + className() })

const fontFaces = new Set()
function installFonts() {
  if (fontFaces.size) return
  for (const rule of agentsStyles.cssRules) {
    if (rule.type !== CSSRule.FONT_FACE_RULE) continue
    const source = rule.style.getPropertyValue('src').match(/url\(["']?data:[^,]+;base64,([A-Za-z0-9+/=]+)/)
    const family = rule.style.getPropertyValue('font-family').trim().replace(/^["']|["']$/g, '')
    if (!source || !family) continue
    try {
      const font = new FontFace(family, Uint8Array.from(atob(source[1]), char => char.charCodeAt(0)), {display:'block'})
      document.fonts.add(font)
      fontFaces.add(font)
      void font.load().catch(() => {})
    } catch {}
  }
}
function removeFonts() {
  for (const font of fontFaces) document.fonts.delete(font)
  fontFaces.clear()
}

const scrollRecords = new Map()
const scrollViews = shallowRef([])
const SCROLL_MARK = 'data-wow-bridge-scroll'
let scrollFrame = 0
let scrollId = 0
function scrollSignal() {
  if (!enabled || scrollFrame) return
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0
    updateScrollBars()
  })
}
function scanScrollAreas() {
  const scrolling = document.scrollingElement
  const next = new Set()
  // On touch devices the system owns page-edge pulling and scroll indicators.
  // WinUI still replaces scrollbars inside content panels.
  if (scrolling && !touchInput.matches) next.add(scrolling)
  const nodes = document.querySelectorAll('main,section,article,aside,nav,div,ul,ol,pre')
  for (let i = 0; i < nodes.length && i < 2200 && next.size < 15; i++) {
    const el = nodes[i]
    if (el === scrolling || el.closest('[' + SHELL + '],dialog,[hidden],[inert]')) continue
    if (el.clientWidth < 64 || el.clientHeight < 64) continue
    if (el.scrollWidth <= el.clientWidth + 3 && el.scrollHeight <= el.clientHeight + 3) continue
    const css = getComputedStyle(el)
    if (css.direction === 'rtl' || !el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}) ||
        (css.scrollbarWidth === 'none' && !el.hasAttribute(SCROLL_MARK)) || css.clipPath!=='none' || css.transform!=='none') continue
    if ((/(auto|scroll)/.test(css.overflowY) && el.scrollHeight > el.clientHeight + 3) ||
        (/(auto|scroll)/.test(css.overflowX) && el.scrollWidth > el.clientWidth + 3)) next.add(el)
  }
  for (const el of scrollRecords.keys()) if (!next.has(el)) {
    el.removeAttribute(SCROLL_MARK)
    scrollRecords.delete(el)
  }
  for (const el of next) if (!scrollRecords.has(el)) {
    scrollRecords.set(el, { id: ++scrollId, el, page: el === scrolling })
  }
  updateScrollBars()
}
function scrollClip(el) {
  const clip = { left: 0, top: 0, right: document.documentElement.clientWidth, bottom: document.documentElement.clientHeight }
  for (let p = el.parentElement; p && p !== document.body && p !== document.documentElement; p = p.parentElement) {
    const css = getComputedStyle(p)
    if (css.overflowX === 'visible' && css.overflowY === 'visible') continue
    const rect = p.getBoundingClientRect()
    const sx = p.offsetWidth ? rect.width / p.offsetWidth : 1
    const sy = p.offsetHeight ? rect.height / p.offsetHeight : 1
    const left = rect.left + p.clientLeft * sx, top = rect.top + p.clientTop * sy
    if (css.overflowX !== 'visible') { clip.left = Math.max(clip.left, left); clip.right = Math.min(clip.right, left + p.clientWidth * sx) }
    if (css.overflowY !== 'visible') { clip.top = Math.max(clip.top, top); clip.bottom = Math.min(clip.bottom, top + p.clientHeight * sy) }
  }
  return clip
}
function updateScrollBars() {
  const views = []
  const root = document.documentElement
  const distanceToEnd=Math.max(0,root.scrollHeight-root.clientHeight-window.scrollY)
  const nearEnd=root.hasAttribute('data-wow-bing-near-end')
  root.toggleAttribute('data-wow-bing-near-end',bingPageKind()==='results' && distanceToEnd<(nearEnd?260:120))
  for (const record of scrollRecords.values()) {
    const { el, page } = record
    if (!el.isConnected) continue
    if (!page && !el.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})) {
      el.removeAttribute(SCROLL_MARK)
      continue
    }
    const css = getComputedStyle(el)
    const box = el.getBoundingClientRect()
    const sx = page || !el.offsetWidth ? 1 : box.width / el.offsetWidth
    const sy = page || !el.offsetHeight ? 1 : box.height / el.offsetHeight
    const top = page ? 0 : box.top + el.clientTop * sy
    const left = page ? 0 : box.left + el.clientLeft * sx
    const hasY=el.scrollHeight-el.clientHeight>3 && (page ? !['hidden','clip'].includes(css.overflowY) : /auto|scroll/.test(css.overflowY))
    const hasX=el.scrollWidth-el.clientWidth>3 && (page ? !['hidden','clip'].includes(css.overflowX) : /auto|scroll/.test(css.overflowX))
    // Let Blink remove its own painting, then measure the actual viewport.
    // Do not hide an axis that won't have a replacement bar.
    const supported=css.direction!=='rtl' && (hasY || hasX)
    el.toggleAttribute(SCROLL_MARK,supported)
    if (!supported) continue
    const vw = page ? root.clientWidth : el.clientWidth
    const vh = page ? root.clientHeight : el.clientHeight
    const maxY = Math.max(0, el.scrollHeight - vh), maxX = Math.max(0, el.scrollWidth - vw)
    const gutterY = page ? innerWidth - vw : Math.max(0, el.offsetWidth - vw - parseFloat(css.borderLeftWidth) - parseFloat(css.borderRightWidth))
    const gutterX = page ? innerHeight - vh : Math.max(0, el.offsetHeight - vh - parseFloat(css.borderTopWidth) - parseFloat(css.borderBottomWidth))
    const clip = page ? { left: 0, top: 0, right: innerWidth, bottom: innerHeight } : scrollClip(el)
    const y = maxY > 3 && (page ? !['hidden','clip'].includes(css.overflowY) : /auto|scroll/.test(css.overflowY))
    const x = maxX > 3 && css.direction !== 'rtl' && (page ? !['hidden','clip'].includes(css.overflowX) : /auto|scroll/.test(css.overflowX))
    const width = Math.max(12, gutterY * sx), height = Math.max(12, gutterX * sy)

    function add(vertical, bx, by, w, h) {
      if (w < 1 || h < 1 || bx >= clip.right || by >= clip.bottom || bx + w <= clip.left || by + h <= clip.top) return
      // Clip the painted bar, not its track geometry, when an ancestor scrolls it out of view.
      const insets = [clip.top - by, bx + w - clip.right, by + h - clip.bottom, clip.left - bx]
      const clipPath = insets.some(n => n > 0) ? 'inset(' + insets.map(n => Math.max(0, n) + 'px').join(' ') + ')' : undefined
      views.push({ key: record.id + (vertical ? ':y' : ':x'), el, vertical,
        maximum: vertical ? maxY : maxX, value: vertical ? el.scrollTop : el.scrollLeft,
        viewport: vertical ? vh : vw, top: by, left: bx, width: w, height: h, clipPath })
    }
    const right = left + (vw + gutterY) * sx, bottom = top + (vh + gutterX) * sy
    if (y) add(true, right - width, top, width, bottom - top - (x ? height : 0))
    if (x) add(false, left, bottom - height, right - left - (y ? width : 0), height)
  }
  scrollViews.value = views
}
function renderScrollBar(view) {
  return h('div', { key: view.key, class:'wow-page-scroll-adapter', 'data-wow-scroll-public':String(view.el.id||''), style: {
    position: 'fixed', zIndex: 9000, top: view.top + 'px', left: view.left + 'px',
    width: view.width + 'px', height: view.height + 'px', clipPath: view.clipPath,
  } }, [h(ScrollBar, {
    Orientation: view.vertical ? 'Vertical' : 'Horizontal',
    IndicatorMode: 'MouseIndicator', Width: view.width, Height: view.height,
    Value: view.value, Maximum: view.maximum, ViewportSize: view.viewport,
    SmallChange: 40, LargeChange: Math.max(40, view.viewport - 40),
    'aria-label': zh ? '网页滚动条' : 'Page scrollbar',
    onValueChanged: (_sender, args) => {
      if (!Number.isFinite(args?.NewValue)) return
      if (view.vertical) view.el.scrollTop = args.NewValue
      else view.el.scrollLeft = args.NewValue
      scrollSignal()
    },
  })])
}

const records = new Map()
const visible = shallowRef([])
let mountApp, anchor, overlay, observer, poll, scanFrame = 0, hiddenSheet, enabled = false
const tipText = ref('')
const tipGlyph = ref('')
const tipPlacement=ref('Top')
const tipRich=shallowRef(null)
const tipTarget = shallowRef(null)
const tipOpen = ref(false)
const attributeTips = new Map()
const proxyOrigins = new WeakMap()
const webTips=['data-tooltip','data-tip','data-tooltip-content','data-tippy-content','data-original-title','data-bs-title','data-bs-original-title']
const customTips = ['data-tooltip','data-tip','data-tooltip-content','data-tippy-content','data-original-title','data-bs-title','data-bs-original-title','data-sbtip','data-sbtipx','data-second-sbtipx']
const webTipSelector=webTips.map(name=>'['+name+']').join(',')
const mirrorMarker='data-wow-tooltip-mirror'
const pseudoMarker='data-wow-tooltip-pseudo'
const bingHeaderTips = '.id_tooltip_container :is(.id_button,.tooltip,#rh_rwm,.medallionTooltipTrigger),#id_h :is(.id_button,.tooltip,.medallionTooltipTrigger)'
const bingAttributeTips=customTips.map(name=>'['+name+']').join(',')
const summaryContainer=':is(.developer_answercard_wrapper,.dev_ac_wrapper_RichDevAnchor_AC)'
const summaryTipControls=summaryContainer+' :is(button[aria-label],a[aria-label],[role=button][aria-label],.infobubble_item[data-bubbleid])'+
  ',.b_wpt_container:has(.developer_answercard_wrapper) .fdbk_thmb_root [aria-label],'+overviewRoot+
  ' :is(.cht_codblk_copy,.fdbk_tu_container button,.fdbk_td_container button)[aria-label],'+overviewInfoSelector
const visibleSummaryCopy=new WeakSet()
let summaryCopyTarget
function summaryInfobubble(el) {
  if(!bingPageKind() || !el.closest(summaryContainer))return null
  const source=el.closest('.infobubble_item[data-bubbleid]')
  if(!source?.matches('.infobubble_tooltip,.rd_summary_info .infobubble_item'))return null
  const bubble=document.getElementById(source.dataset.bubbleid)
  const content=bubble?.querySelector('.infobubble_content')
  // Bing also uses infobubbles for interactive citations and dialogs. Only mirror plain text.
  if(!content || content.querySelector('a,button,input,select,textarea,[role=button],[tabindex]'))return null
  return {bubble,content}
}
function summaryCopyFeedback(el) {
  return bingPageKind() && el.matches(summaryContainer+' button[id^=devmag_cpy_]')
    ? document.getElementById(el.id+'_ttip') : null
}
function syncSummaryCopyFeedback(el, feedback) {
  if(!feedback || feedback.classList.contains('b_hide') || !feedback.getClientRects().length) {
    visibleSummaryCopy.delete(el)
    if(summaryCopyTarget===el){summaryCopyTarget=undefined;dismissTip()}
    return
  }
  const message=trimText(feedback.querySelector('.devmag_cpy_txt')?.textContent)
  if(!message || visibleSummaryCopy.has(el))return
  visibleSummaryCopy.add(el)
  dismissTip()
  summaryCopyTarget=el
  tipTarget.value=records.get(el)?.host ?? el
  tipText.value=message
  tipOpen.value=true
}
function ownedBingHint(el) {
  if (!bingPageKind()) return false
  return el.matches(bingHeaderTips+','+bingAttributeTips+','+summaryTipControls) || !!bingSearchForm(el)
}
function associatedToolTip(el) {
  const root=el.getRootNode()
  const described=(el.getAttribute('aria-describedby')||'').trim().split(/\s+/).filter(Boolean)
    .map(id=>root.getElementById?.(id)).filter(node=>node?.matches(bingPageKind()?'[role=tooltip],.infobubble_tooltip':'[role=tooltip]'))
  const explicit=el.id && root.querySelectorAll
    ? root.querySelectorAll('tool-tip[for="'+CSS.escape(el.id)+'"],fluent-tooltip[anchor="'+CSS.escape(el.id)+'"],[role=tooltip][for="'+CSS.escape(el.id)+'"]')
    : []
  return [...new Set([...described,...explicit])].filter(node=>!node.querySelector('a,button,input,select,textarea,[role=button],[tabindex]'))

}
let openedOverviewInfo
function overviewTipGroup(el) {
  if (!bingPageKind() || !el.matches(overviewInfoSelector)) return null
  const group=document.getElementById(el.getAttribute('aria-controls'))
  if (!group?.matches('.cht_tooltip,[role=tooltip]') || !el.closest('.cht_container')?.contains(group)) return null
  return group
}
function overviewInfoInteraction(event) {
  const target=event.target instanceof Element?event.target:null
  if(event.type==='keydown' && !['Enter',' ','Escape'].includes(event.key))return
  const trigger=event.key==='Escape'?null:target?.closest(overviewInfoSelector)
  const next=trigger && overviewTipGroup(trigger)
  if (!next && event.type==='click' && openedOverviewInfo?.contains(target)) return
  openedOverviewInfo?.removeAttribute('data-wow-overview-info-open')
  openedOverviewInfo=next || undefined
  if(next){next.setAttribute('data-wow-overview-info-open','');dismissTip()}
}
let tipCandidate, tipTimer, tipX, tipY, tipPointer
const tipRoots=new Set()
let tipPaintSheet, tipHoverObserver, suppressedTipTarget
function canReplaceTip(el) {
  return el instanceof Element && !el.closest('[contenteditable],[inert],dialog,.win-theme-scope,'+sensitiveFields) && !insideProtectedFormForTip(el)
}
function pointerStillOver(target){
  if(!target?.isConnected)return false
  let hit=document.elementFromPoint(tipX,tipY)
  while (hit) {
    if (target.contains(hit)) return true
    const next=hit.shadowRoot?.elementFromPoint(tipX,tipY)
    if (!next || next===hit) return false
    hit=next
  }
  return false
}
function hoverPath(event) {
  return event.composedPath().filter(node=>node instanceof Element && !node.getRootNode().host?.hasAttribute(SHELL))
}
function updateTipPointer(event) {
  if (event.pointerType==='touch' || event.buttons) return
  const path=hoverPath(event)
  if (!path.length) return
  tipX=event.clientX
  tipY=event.clientY
  // Moving inside a shadow tree can retarget pointerover out of the window,
  // even while the composed pointermove still identifies the real control.
  if (!tipPointer || path[0]!==tipPointer.path[0]) queueTip(event,path)
}

function svgNativeTitle(el) {
  if (!(el instanceof SVGSVGElement)) return null
  const child=[...el.children].find(node=>node.localName==='title')
  return child && !child.id && !child.children.length ? child : null
}

const tipDirections={top:'Top',bottom:'Bottom',left:'Left',right:'Right'}
const tipPlacementAttrs=['data-bs-placement','data-tooltip-placement','data-tippy-placement','tooltipservice.placement','data-placement']
const safeTipTags=new Set('b strong i em u s del small mark code kbd sub sup br span p div ul ol li'.split(' '))
function tooltipDirection(source,mirrors) {
  const declared=tipPlacementAttrs.map(key=>source.getAttribute(key)).find(Boolean)
  const side=(declared || mirrors[0]?.getAttribute('data-popper-placement') || 'top').trim().toLowerCase().split('-')[0]
  return tipDirections[side]||'Top'
}
function readTipMarkup(html, root) {
  if (!root && (!html || html.length>4000)) return null
  try {
    if(!root){
      const template=document.createElement('template')
      template.innerHTML=html
      root=template.content
    }
    let count=0
    function read(node,depth) {
      if (++count>80 || depth>8) throw Error('tooltip markup too complex')
      if(node.nodeType===Node.TEXT_NODE)return node.textContent
      if(node.nodeType===Node.COMMENT_NODE)return ''
      if(!(node instanceof Element)||!safeTipTags.has(node.localName))throw Error('tooltip requires its original renderer')
      return {tag:node.localName,body:[...node.childNodes].map(child=>read(child,depth+1))}
    }
    const body=[...root.childNodes].map(node=>read(node,0))
    const text=trimText(root.textContent)
    return text?{body,text,key:JSON.stringify(body)}:null
  } catch {return null}
}
function renderTipMarkup(body) {
  return body.map(node=>typeof node==='string'?node:h(node.tag,null,renderTipMarkup(node.body)))
}


function configuredTooltipHtml(el) {
  if(el.getAttribute('data-bs-html')!=='true' && el.getAttribute('data-html')!=='true') return null
  return el.getAttribute('data-bs-title')??el.getAttribute('data-bs-original-title')??el.getAttribute('data-original-title')??
    (el.getAttribute('title')||attributeTips.get(el)?.attrs.title)
}
function keepNativeTipTrigger(el) {
  const declared=configuredTooltipHtml(el)
  if (declared?.includes('<') && !readTipMarkup(declared)) return true
  if (el.hasAttribute('aria-describedby')) {
    const root=el.getRootNode()
    return el.getAttribute('aria-describedby').trim().split(/\s+/).some(id=>{
      const linked=root.getElementById?.(id)
      return linked?.matches('[role=tooltip]') && !!linked.querySelector('a,button,input,select,textarea,[role=button],[tabindex]')
    })
  }
  return false
}

function tipSpec(el) {
  const names = [...new Set(ownedBingHint(el)?[...customTips,...webTips,'title']:[...webTips,'title'])]
  const stored = attributeTips.get(el)
  const declaredHtml=configuredTooltipHtml(el)
  const declaredRich=declaredHtml?.includes('<')?readTipMarkup(declaredHtml):null
  if (declaredHtml?.includes('<') && !declaredRich) return null
  const attrs = Object.fromEntries(names.flatMap(name => {
    const current = el.getAttribute(name)
    if (current?.trim() && (name==='title' || !/^\s*</.test(current))) return [[name,current]]
    return name==='title' && current==='' && stored?.attrs[name] ? [[name,stored.attrs[name]]] : []
  }))
  const svgTitle=svgNativeTitle(el)
  const svgText=svgTitle?.textContent || (svgTitle && stored?.svgTitle===svgTitle ? stored.svgText : '')
  const fallback = el.matches('#search_icon,.mic_cont,.mic_cont .b_icon,.sbi_b[aria-label]') && bingSearchForm(el) ? el.getAttribute('aria-label') : null
  const summary=summaryInfobubble(el)
  const overviewGroup=overviewTipGroup(el)
  const overviewLinked=overviewGroup?.querySelector('a,button,input,select,textarea,[role=button]')
  const overviewText=overviewLinked ? [...overviewGroup.childNodes]
    .filter(node=>!node.matches?.('a,button,input,select,textarea,[role=button]') &&
      !node.querySelector?.('a,button,input,select,textarea,[role=button]'))
    .map(node=>node.textContent).join(' ').trim() : overviewGroup?.textContent
  const feedback=summaryCopyFeedback(el)
  const mirrors=[...new Set([...associatedToolTip(el),summary?.bubble,feedback,overviewLinked?null:overviewGroup].filter(Boolean))]
  const headerLabel=bingPageKind() && el.matches(bingHeaderTips) ? el.getAttribute('aria-label') || el.closest(bingHeaderTips)?.getAttribute('aria-label') || el.closest('#id_rh_w,#id_rh')?.getAttribute('aria-label') : null
  const summaryLabel=bingPageKind() && el.matches(summaryTipControls) ? el.getAttribute('aria-label') : null
  const description=mirrors.find(t=>t!==summary?.bubble&&t!==feedback&&t.textContent.trim())
  const described=description?.textContent
  const richHost=description?.querySelector(':scope > .tooltip-inner')||description
  const rich=declaredRich||(richHost?.children.length?readTipMarkup(null,richHost):null)
  if (richHost?.children.length && !rich && !ownedBingHint(el)) return null
  const placement=tooltipDirection(el,mirrors)
  return { attrs, svgTitle, svgText, mirrors, feedback, rich, placement, overviewGroup:overviewLinked?overviewGroup:null,
    text: rich?.text || trimText(overviewText || (Object.values(attrs)[0] ?? summary?.content.textContent ?? described ?? (svgText || null) ?? summaryLabel ?? headerLabel ?? fallback)) }
}
function restoreTip(el, tip) {
  el.removeAttribute('data-wow-bing-tip')
  el.removeAttribute(pseudoMarker)
  visibleSummaryCopy.delete(el)
  if(summaryCopyTarget===el){summaryCopyTarget=undefined;dismissTip()}
  for(const mirror of tip.mirrors||[])mirror.removeAttribute(mirrorMarker)
  tip.overviewGroup?.removeAttribute('data-wow-overview-info-linked')
  if (tip.svgTitle?.parentElement===el && tip.svgTitle.textContent==='') tip.svgTitle.textContent=tip.svgText
  if (tip.addedName && el.getAttribute('aria-label')===tip.addedName) el.removeAttribute('aria-label')
  if (tip.attrs.title && el.getAttribute('title')==='') el.setAttribute('title',tip.attrs.title)
}
function useTipPaint(root) {
  if (!(root instanceof ShadowRoot) || tipRoots.has(root)) return
  root.adoptedStyleSheets=[...root.adoptedStyleSheets,tipPaintSheet]
  tipRoots.add(root)
}
function refreshTipSource(el) {
  if (!canReplaceTip(el)) return null
  const tip=tipSpec(el)
  const old=attributeTips.get(el)
  if (!tip?.text) {
    if (old) { restoreTip(el,old);attributeTips.delete(el) }
    return null
  }
  if (ownedBingHint(el) || tip.mirrors.length) el.setAttribute('data-wow-bing-tip','')
  for(const mirror of old?.mirrors||[])if(!tip.mirrors.includes(mirror))mirror.removeAttribute(mirrorMarker)
  for(const mirror of tip.mirrors) {
    useTipPaint(mirror.getRootNode())
    mirror.setAttribute(mirrorMarker,'')
  }
  if(old?.overviewGroup!==tip.overviewGroup)old?.overviewGroup?.removeAttribute('data-wow-overview-info-linked')
  if(tip.overviewGroup)tip.overviewGroup.setAttribute('data-wow-overview-info-linked','')
  if(tip.attrs.title && el.getAttribute('title')!=='') el.setAttribute('title','')
  if (tip.svgText && tip.svgTitle?.textContent) {
    if (!el.hasAttribute('aria-label') && !el.hasAttribute('aria-labelledby') && !el.closest('[aria-hidden=true]')) {
      tip.addedName=tip.svgText
      el.setAttribute('aria-label',tip.svgText)
    }
    tip.svgTitle.textContent=''
  }
  tip.addedName??=old?.addedName
  attributeTips.set(el,tip)
  if(tip.feedback)syncSummaryCopyFeedback(el,tip.feedback)
  return tip
}
function scanTips() {
  for (const root of tipRoots) if(!root.host.isConnected) {
    root.adoptedStyleSheets=root.adoptedStyleSheets.filter(sheet=>sheet!==tipPaintSheet)
    tipRoots.delete(root)
  }
  for (const [el,tip] of attributeTips) if (!el.isConnected || !canReplaceTip(el)) {
    restoreTip(el,tip)
    attributeTips.delete(el)
  }
  const bing=!!bingPageKind()
  const targets=document.querySelectorAll('[title],[aria-describedby],'+webTipSelector+(bing?','+bingHeaderTips+','+bingAttributeTips+','+summaryTipControls+', form#sb_form :is(#search_icon,.mic_cont,.mic_cont .b_icon,.sbi_b)':''))
  for (const el of targets) if (attributeTips.size<1500 || attributeTips.has(el)) refreshTipSource(el)
}
function suppressTooltipPaint(el,tip) {
  if (!tip?.text || !el.matches(webTipSelector) || el.hasAttribute('data-wow-bing-tip')) return
  // Keep decorative glyphs: only a pseudo-element whose text equals the hint
  // or its small adjacent arrow belongs to the tooltip.
  const styles=['before','after'].map(side=>{const css=getComputedStyle(el,'::'+side);return {side,css,text:css.content.replace(/^["']|["']$/g,'')}})
  const match=styles.find(x=>trimText(x.text)===tip.text)
  if(!match)return
  const arrow=styles.find(x=>x!==match && x.css.content==='""' && ['absolute','fixed'].includes(x.css.position) &&
    parseFloat(x.css.width)<=14 && parseFloat(x.css.height)<=14 && (x.css.transform!=='none' || parseFloat(x.css.borderTopWidth)>0 || parseFloat(x.css.borderBottomWidth)>0))
  useTipPaint(el.getRootNode())
  el.setAttribute(pseudoMarker,arrow?'both':match.side)
}
function insideProtectedFormForTip(el) { return !!el.closest('form')?.querySelector(sensitiveFields) }
function dismissTip() {
  summaryCopyTarget=undefined
  clearTimeout(tipTimer)
  tipCandidate = undefined
  tipOpen.value = false
  tipGlyph.value = ''
  tipPlacement.value='Top'
  tipRich.value=null
}
function stopHoverTip(event) {
  if (event && ['pointerdown','keydown','blur'].includes(event.type)) suppressedTipTarget=tipCandidate??tipPointer?.path[0]
  tipPointer=undefined
  tipHoverObserver?.disconnect()
  dismissTip()
}
function queueTip(event, path=hoverPath(event)) {
  if (event.pointerType==='touch' || event.buttons || !path.length) return
  if (suppressedTipTarget && path.includes(suppressedTipTarget)) return
  suppressedTipTarget=undefined
  tipPointer={path}
  tipHoverObserver??=new MutationObserver(refreshHoverTip)
  tipHoverObserver.disconnect()
  for (const root of new Set(path.map(node=>node.getRootNode()))) if (root instanceof ShadowRoot) {
    tipHoverObserver.observe(root,{subtree:true,childList:true,characterData:true,attributes:true,
      attributeFilter:['aria-describedby','title','role','id','for','anchor','data-bs-html','data-html','data-popper-placement',...tipPlacementAttrs,...webTips]})
  }
  tipX=event.clientX
  tipY=event.clientY
  refreshHoverTip()
}
function refreshHoverTip() {
  if (!tipPointer) return
  if (!pointerStillOver(tipPointer.path[0])) {stopHoverTip();return}
  for (const target of tipPointer.path) {
    const original=proxyOrigins.get(target)??target
    const eligible=attributeTips.has(original) || original.matches('[title],[aria-describedby],'+webTipSelector) || (original.id && associatedToolTip(original).length>0) ||
      !!svgNativeTitle(original) || ownedBingHint(original)
    const spec=eligible?refreshTipSource(original):null
    if (!spec) {
      // Empty title explicitly prevents inheritance from an outer HTML node.
      if (original.getAttribute('title')==='') break
      continue
    }
    suppressTooltipPaint(original,spec)
    if (summaryCopyTarget===original) return
    const infoGroup=overviewTipGroup(original)
    if (infoGroup ? infoGroup===openedOverviewInfo : original.getAttribute('aria-expanded')==='true') break
    if (tipCandidate===target) {
      if (tipOpen.value) applyTipModel(spec)
      return
    }
    dismissTip()
    tipCandidate=target
    tipTimer=setTimeout(()=>{
      if (tipCandidate!==target || !pointerStillOver(target) || !target.getClientRects().length) return
      const current=attributeTips.get(original)
      if (!current?.text) return
      tipTarget.value=target
      tipGlyph.value=demoGlyph(original)||''
      applyTipModel(current)
      tipOpen.value=true
    },550)
    return
  }
  if(tipCandidate)dismissTip()
}
function applyTipModel(spec) {
  tipText.value=spec.text
  tipPlacement.value=spec.placement
  if (tipRich.value?.key!==spec.rich?.key) tipRich.value=spec.rich
}
function leaveTip(event) {
  if (!tipPointer) return
  // The subsequent pointerover establishes the new composed path.
  if (event.type==='pointercancel' || !event.relatedTarget) stopHoverTip()
}
function scrollHoverTip() {
  if (tipPointer && !pointerStillOver(tipPointer.path[0])) stopHoverTip()
}
function cancelTipOnEscape(event) { if (event.key === 'Escape') stopHoverTip(event) }
const textMenu=createTextContextMenu()
const protectInput = 'input,textarea,select,[contenteditable]:not([contenteditable="false"]),dialog,[inert]'
const sensitiveFields = 'input[type="password"],input[autocomplete*="password"],input[autocomplete="one-time-code"],input[autocomplete^="cc-"]'
function keepBingMenu(hit) {
  return bingPageKind() && hit?.closest?.('a,button,img,video,audio,[role=button],#b_header,#b_context,#id_h,.lf_area')
}
function savePageSnapshot() {
  const restore=enabled
  if (restore) disable()
  let blob
  try {
    const copy=document.documentElement.cloneNode(true)
    if(!copy.querySelector('base[href]')) {
      const base=document.createElement('base');base.href=document.baseURI;copy.querySelector('head')?.prepend(base)
    }
    // The saved HTML is a snapshot, not a replay of all scripts and form actions.
    for(const el of copy.querySelectorAll('script,iframe,frame,object,embed,meta[http-equiv="refresh" i]'))el.remove()
    for(const el of copy.querySelectorAll('*'))for(const attr of [...el.attributes])if(/^on/i.test(attr.name))el.removeAttribute(attr.name)
    blob=new Blob(['<!doctype html>\n',copy.outerHTML],{type:'text/html;charset=utf-8'})
  } finally {if(restore)enable()}
  const link=document.createElement('a')
  const url=URL.createObjectURL(blob);link.href=url
  link.download=(document.title.replace(/[\\/:*?"<>|]/g,'_').trim().slice(0,90)||'Page')+'.html'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const pageMenu=createPageMenu({zh:()=>/^(zh)(-|$)/i.test(document.documentElement.lang||navigator.language),onSave:savePageSnapshot})
const showPageMenu=event=>pageMenu.show(event)
const showButtonMenu=event=>pageMenu.show(event,true)
let hold, heldClick
function cancelHold() {
  if (hold) clearTimeout(hold.timer)
  hold = undefined
}
function startHold(event) {
  cancelHold()
  heldClick = undefined
  if (!event.isPrimary || event.pointerType !== 'touch' || event.defaultPrevented || insideAccountFlyout(event)) return
  const hit = event.composedPath()[0]
  if (!(hit instanceof HTMLElement) || keepBingMenu(hit) || hit.closest(protectInput + ',button,[role=scrollbar]')) return
  const { clientX, clientY, pointerId } = event
  hold = { clientX, clientY, pointerId, timer: setTimeout(() => {
    hold = undefined
    if (!hit.isConnected) return
    const request = new MouseEvent('contextmenu', { bubbles: true, composed: true, cancelable: true, button: 2, clientX, clientY })
    hit.dispatchEvent(request)
    if (request.defaultPrevented) heldClick = { hit, expires: performance.now() + 500 }
  }, 550) }
}
function moveHold(event) {
  if (hold && event.pointerId === hold.pointerId &&
      Math.hypot(event.clientX - hold.clientX, event.clientY - hold.clientY) > 8) cancelHold()
}
function suppressHeldClick(event) {
  if (!heldClick || performance.now() > heldClick.expires || !event.composedPath().includes(heldClick.hit)) return
  heldClick = undefined
  event.preventDefault()
  event.stopImmediatePropagation()
}
function sync(record) { record.revision.value++ }
function syncAll() {
  for (const record of records.values()) sync(record)
}
function markIssueToken({kind,el,host}){
  if(kind==='link'&&location.hostname==='github.com'&&el.closest('[data-testid="sidebar-labels-section"],[data-testid="sidebar-types-section"]')){
    const token=el.querySelector('[class*="prc-Token-TokenBase"]')
    if(token){
      const paint=getComputedStyle(token)
      host.setAttribute('data-wow-github-sidebar-token','')
      host.style.setProperty('--wow-sidebar-token-fill',paint.backgroundColor)
      host.style.setProperty('--wow-sidebar-token-text',paint.color)
      host.style.setProperty('--wow-sidebar-token-border',paint.borderColor)
    }
  }
}
function colorChanged() {
  theme.value = bingPageKind() ? bingSiteTheme() : siteTheme(themePreference.matches)
  for (const record of records.values()){
    record.mount.className='wow-bridge-scope '+className()
    if(record.host.hasAttribute('data-wow-github-sidebar-token'))markIssueToken(record)
  }
  siteFieldRoots.refreshTheme()
  demoContent.refreshTheme()
  if (overlay) overlay.mount.className = 'wow-bridge-scope ' + className()
  syncBingPage()
  syncBingSearch()
  const scope=bingSelector.current.value
  if(scope) scope.mount.className='wow-bridge-scope '+className()
  const pager=bingPager.current.value
  if(pager)pager.mount.className='wow-bridge-scope '+className()

  githubType.mount.className='wow-bridge-scope '+className()
  githubGlobal.mount.className='wow-bridge-scope '+className()
  if(githubSearch.current.value)githubSearch.current.value.mount.className='wow-bridge-scope '+className()
  learnMenus.mount.className='wow-bridge-scope '+className()
  for (const {mount} of [...bingRelated.current.value,...bingInlineNews.current.value,...bingPaa.current.value,...githubNav.current.value,...githubRail.current.value,...githubTree.current.value,...githubFiles.current.value,...githubToolbar.current.value,...siteMenuTrigger.current.value,...dashboardSplit.current.value,...dashboardTitle.current.value,...learnControls.current.value,...siteHeader.current.value,...githubInfo.current.value,...githubFooter.current.value,...githubCookieDialog.current.value,...githubLoading.current.value,...githubMobile.current.value,...githubLanguages.current.value,...githubQuery.current.value,...githubAvatar.current.value]) mount.className='wow-bridge-scope '+className()
  for (const {iconMount} of githubFiles.current.value) if(iconMount)iconMount.className='wow-bridge-scope '+className()
  for (const surface of bingSurfaces.current.value) {
      surface.mount.className='wow-bridge-scope '+className()
      }
}
function focusProxy(record) {
  const el = record.shadow.querySelector('input:not([disabled]), textarea:not([disabled]), button:not([disabled]), a[href], [role="slider"][tabindex]')
  el?.focus({ preventScroll: true })
}
function nativeSnapshot(el, type) {
  const overview=type.startsWith('summary-overview-')
  const composer=type==='summary-overview-composer' ? overviewComposerParts(el) : null
  return JSON.stringify([type==='editable-text'?el.textContent:el.value, el.checked, el.indeterminate, el.selectedIndex,
    composer && [composer.field?.value ?? composer.field?.textContent,composer.field?.getAttribute('placeholder'),
      composer.submit?.getAttribute('aria-disabled'),composer.submit?.disabled,composer.submit?.getAttribute('aria-label')],
    overview || ['button','link','related','accordion','summary-action'].includes(type) ? el.textContent : null,
    type==='link' || overview ? [el.href,el.target,overview?el.querySelector('img')?.currentSrc:null] : null, el.getAttribute('aria-checked'), el.getAttribute('aria-valuenow'),
    el.getAttribute('aria-valuemin'),el.getAttribute('aria-valuemax'),
    el.matches(':disabled'), el.readOnly, el.getAttribute('aria-label'), el.getAttribute('min'), el.getAttribute('max'),
    el.getAttribute('step'), el.getAttribute('placeholder'), el.getAttribute('aria-expanded'),
    el.getAttribute('aria-pressed'),el.getAttribute('aria-disabled'),el.getAttribute('aria-controls'),el.getAttribute('class'),
    type==='editable-text'?[el.getAttribute('aria-readonly'),el.getAttribute('aria-placeholder'),el.getAttribute('aria-multiline')]:null,
    type==='demo-details'?el.open:null,type==='demo-media'?el.currentSrc||el.src:null,
    type==='progress' ? ['data-progress-state','data-status','low','high','optimum'].map(name=>el.getAttribute(name)) : null,
    type==='suggestions' ? suggestionsFor(el) : null,
    ['select','listbox'].includes(type) ? [...el.options].map(o => [o.text, o.disabled, o.value, o.parentElement?.disabled,o.selected]) : null])
}
function reflect(event) {
  const record = records.get(event.target) ?? records.get(event.target.closest?.('['+MARK+']'))
  if (record) { sync(record); updateFieldLabel(record) }
  if (event.type === 'change' && record?.kind === 'radio') syncAll()
}
function write(record, value, commit = false) {
  const el = record.el
  if (el.matches(':disabled') || el.readOnly) return
  const old = el.value
  const setter = el instanceof HTMLTextAreaElement ? nativeValue.textarea : nativeValue.input
  setter?.call(el, value)
  if (old !== el.value) {
    record.dirty = true
    valueEvent(el, 'input')
  }
  sync(record)
  if (commit) commitChange(record)
}
function writePlainEditor(record,value) {
  const el=record.el
  if (!plainSiteEditor(el) || el.getAttribute('aria-disabled')==='true' || el.getAttribute('aria-readonly')==='true') return
  const next=el.getAttribute('aria-multiline')==='true'?String(value):String(value).replace(/[\r\n]+/g,'')
  const limit=el.getAttribute('data-maxlength')
  const text=limit && /^\d+$/.test(limit)?next.slice(0,Number(limit)):next
  if (el.textContent!==text) {
    el.textContent=text
    const event=record.sourceEdit
    el.dispatchEvent(new InputEvent('input',{bubbles:true,composed:true,inputType:event?.inputType||'', data:event?.data??null,isComposing:!!event?.isComposing}))
  }
  sync(record)
}

function commitChange(record) {
  if (!record.dirty) return
  record.dirty = false
  valueEvent(record.el, 'change')
  sync(record)
}
function toggleNative(record) {
  if (!record.el.matches(':disabled,[aria-disabled=true]')) record.el.click()
  syncAll()
}
const SiteIconView = {
  props: ['record'],
  setup(props) {
    return () => {
      const record=props.record
      void record.revision.value
      return record.siteIcon?renderSiteGraphic(record.siteIcon):null
    }
  }
}
function renderSiteGraphic(icon,outer=true) {
  return h(icon.tag,{...icon.attributes,...(outer?{width:icon.width,height:icon.height,'aria-hidden':'true',focusable:'false'}:{})},
    icon.children.map(node=>renderSiteGraphic(node,false)))
}
function dateValue(record, value) {
  const selected = typeof value === 'string' ? readDate(value.slice(0, 10)) : value
  write(record, localDate(selected), true)
}
const localised = (zhText,enText)=>zh?zhText:enText

function minuteValue(value) {
  if (!/^\d{2}:\d{2}$/.test(value)) return -1
  const [hour,minute]=value.split(':').map(Number)
  return (hour*60+minute)*60000
}
function clockText(value) {
  if (!Number.isFinite(value)||value<0) return ''
  return String(Math.floor(value/3600000)).padStart(2,'0')+':'+String(Math.floor(value/60000)%60).padStart(2,'0')
}
function weekToDate(value) {
  const match=/^(\d{4})-W(\d{2})$/.exec(value)
  if (!match) return undefined
  const d=new Date(Date.UTC(Number(match[1]),0,4))
  d.setUTCDate(d.getUTCDate()-(d.getUTCDay()+6)%7+(Number(match[2])-1)*7)
  return readDate(d.toISOString().slice(0,10))
}
function dateToWeek(date) {
  const value=localDate(date)
  if (!value) return ''
  const d=new Date(value+'T00:00:00Z')
  d.setUTCDate(d.getUTCDate()+3-(d.getUTCDay()+6)%7)
  const year=d.getUTCFullYear()
  const week=1+Math.floor((d-Date.UTC(year,0,1))/604800000)
  return year+'-W'+String(week).padStart(2,'0')
}

function wireListbox(record) {
  const group=record.shadow.querySelector('.win-list-box-items')
  if (!group) return
  group.setAttribute('aria-label',fieldLabel(record.el)||'Options')
  const rows=[...group.children]
  const active=record.shadow.activeElement
  const tab=rows.includes(active)?active:rows.find(row=>row.getAttribute('aria-selected')==='true')??rows[0]
  for (const row of rows) row.tabIndex=row===tab&&!record.el.disabled?0:-1
}
function bindListbox(record) {
  const {el,shadow}=record
  function rowAt(event) {
    return event.composedPath().find(node=>node instanceof HTMLElement&&node.matches('.win-list-box-item'))
  }
  function apply(index,event,keyboard) {
    const options=[...el.options]
    if (!options[index]||el.disabled) return
    const anchor=record.listAnchor??index
    const range=event.shiftKey
    const mod=event.ctrlKey||event.metaKey
    const toggle=!range&&(keyboard?event.key===' ':mod)
    if (keyboard && mod && !range && !toggle) return
    const next=options.map((option,i)=>{
      if (range) return i>=Math.min(anchor,index)&&i<=Math.max(anchor,index) || mod&&option.selected
      if (toggle) return i===index?!option.selected:option.selected
      return i===index
    })
    if (!range) record.listAnchor=index
    if (next.every((selected,i)=>selected===options[i].selected)) return
    for (const [i,option] of options.entries()) option.selected=next[i]
    valueEvent(el,'input');valueEvent(el,'change');sync(record)
  }
  shadow.addEventListener('click',event=>{
    if (!el.multiple || event.button!==0) return
    const row=rowAt(event)
    if (!row) return
    event.preventDefault();event.stopImmediatePropagation()
    row.focus({preventScroll:true})
    apply([...row.parentElement.children].indexOf(row),event,false)
  },true)
  shadow.addEventListener('keydown',event=>{
    if (!el.multiple || !['ArrowUp','ArrowDown','Home','End',' '].includes(event.key)) return
    const row=rowAt(event)
    if (!row) return
    const rows=[...row.parentElement.children], current=rows.indexOf(row)
    const index=event.key==='Home'?0:event.key==='End'?rows.length-1:event.key==='ArrowDown'?
      Math.min(rows.length-1,current+1):event.key==='ArrowUp'?Math.max(0,current-1):current
    event.preventDefault();event.stopImmediatePropagation()
    if (record.listAnchor===undefined) record.listAnchor=current
    rows[index].focus({preventScroll:true});rows[index].scrollIntoView({block:'nearest'})
    apply(index,event,true)
    wireListbox(record)
  },true)
}
function renderBingSpecial(record, common) {
  const {el,kind}=record
  const related = kind === 'related'
  const accordion = kind === 'accordion'
  const current = kind === 'page-current'
  const previous = el.classList.contains('sb_pagP')
  const next = el.classList.contains('sb_pagN')
  const compact = current || kind === 'page-link'
  const expanded = el.getAttribute('aria-expanded')==='true'
  const caption = record.caption || trimText(el.getAttribute('aria-label'))
  const glyph = related?'\uE721':accordion ? (expanded?'\uE70E':'\uE70D'):previous?'\uE76B':next?'\uE76C':''
  const children = []
  if (glyph) children.push(h(FontIcon,{Glyph:glyph, FontSize:related?20:16,'aria-hidden':'true',
    class:compact?'':accordion?'wow-bing-control-tail':'wow-bing-control-glyph'}))
  if (!next && !previous) children.push(h(TextBlock,{Text:caption,TextWrapping:related?'Wrap':'NoWrap',
    class:compact?'':'wow-bing-control-text','aria-hidden':'true'}))
  const body=()=>h(StackPanel,{class:compact?'wow-bing-pagination':'wow-bing-control-content',
    Orientation:'Horizontal',HorizontalAlignment:compact?'Center':'Stretch',VerticalAlignment:'Stretch'},{default:()=>children})
  if (related || accordion || current) return h(Button,{
    ...common, Style:current?'AccentButtonStyle':bingButtonStyle(el), Padding:0,
    HorizontalContentAlignment:current?'Center':'Stretch', VerticalContentAlignment:'Stretch',
    IsTabStop:!current, 'aria-current':current?'page':undefined,
    'aria-label':el.getAttribute('aria-label') || caption, 'aria-expanded':accordion ? String(expanded):undefined,
    'aria-controls':accordion ? el.getAttribute('aria-controls'):undefined,
    onClick:(_sender,args)=>{
      if (current) return
      const event = args?.OriginalEvent
      if (related && (event?.ctrlKey || event?.metaKey || event?.shiftKey || event?.altKey)) {
        el.dispatchEvent(new MouseEvent('click',event))
      } else el.click()
      if (accordion) sync(record)
    }
  },{default:body})
  return h(HyperlinkButton,{
    ...common, NavigateUri:el.href, TargetName:el.target||'_self',Padding:0,
    Background:'{ThemeResource ControlFillColorDefaultBrush}',BorderBrush:'{ThemeResource ControlStrokeColorDefaultBrush}',
    CornerRadius:4,Foreground:'{ThemeResource TextFillColorPrimaryBrush}',BorderThickness:1,
    HorizontalContentAlignment:compact?'Center':'Stretch',VerticalContentAlignment:'Stretch',
    'aria-label':el.getAttribute('aria-label') || caption || (next?localised('下一页','Next page'):localised('上一页','Previous page')),
    onClick:(_sender,args)=>{
      const event=args?.OriginalEvent
      if(!event || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button!==0)return
      args.Handled=true;el.click()
    },
  },{default:body})
}
function render(record) {
  void record.revision.value
  const el = record.el
  const active = !el.matches(':disabled,[aria-disabled=true]')
  const label = fieldLabel(el)
  const common = { IsEnabled: active, 'aria-label': label || undefined }
  const inputText = {
    ...common, ref:bindWinUITextHistory, AutomationProperties: undefined,
    Text: el.value, PlaceholderText: el.placeholder || '', MaxLength: el.maxLength > 0 ? el.maxLength : 0,
    IsReadOnly: !!el.readOnly, ShowDeleteButton: false,
    'onUpdate:Text': value => write(record, value),
  }
  const searchSize = record.search && record.height > 0
    ? { Height: record.height, MinHeight: record.height, MaxHeight: record.height }
    : {}
  switch (record.kind) {
    case 'summary-overview-composer':
    case 'summary-overview-source':
    case 'summary-overview-field':
    case 'summary-overview-translate':
    case 'summary-overview-action': return renderBingOverview(record,common)
    case 'summary-icon':
    case 'summary-link':
    case 'summary-text': return renderBingSummary(record,common)
    case 'summary-action': return h(Button,{
      ...common, Style:bingButtonStyle(el), Padding:0, 'aria-label':record.caption, onClick:()=>el.click(),
    },{default:()=>h(StackPanel,{Orientation:'Horizontal',Spacing:7},{default:()=>[
      h(TextBlock,{Text:record.caption,FontSize:14,VerticalAlignment:'Center'}),
      h(FontIcon,{Glyph:el.querySelector('.rd_sl_svgr')?'\uE70E':'\uE70D',FontSize:16,VerticalAlignment:'Center'}),
    ]})})
    case 'search-go': return h(Button,{...common, Style:'AccentButtonStyle',Padding:0,
      'aria-label':el.getAttribute('aria-label') || localised('搜索','Search'),onClick:()=>el.click()},
      {default:()=>h(FontIcon,{Glyph:'\uE721',FontSize:20,'aria-hidden':'true'})})
    case 'search-clear': return h(Button,{...common, Style:'SubtleButtonStyle',Padding:0,HorizontalContentAlignment:'Center',VerticalContentAlignment:'Center',
      'aria-label':el.getAttribute('aria-label') || localised('清除','Clear'),onClick:()=>el.click()},
      {default:()=>h(FontIcon,{Glyph:'\uE711',FontSize:18,'aria-hidden':'true'})})
    case 'related':
    case 'page-link':
    case 'page-current':
    case 'accordion': return renderBingSpecial(record, common)
    case 'search-action': return renderBingSearchAction(record,common)
    case 'read-more': return renderBingReadMore(record,common)
    case 'news-text': return h(TextBlock,{Text:trimText(el.textContent),TextWrapping:'Wrap',
      FontSize:parseFloat(record.mount.style.getPropertyValue('--wow-native-font-size')),Foreground:'{ThemeResource TextFillColorSecondaryBrush}'})
    case 'news-headline': return h(HyperlinkButton,{NavigateUri:el.href,TargetName:el.target||'_self',Padding:0,
      HorizontalAlignment:'Stretch',HorizontalContentAlignment:'Left',
      onClick:(_sender,args)=>{
        const event=args?.OriginalEvent
        if(!event||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return
        args.Handled=true;el.click()
      }},{default:()=>h(TextBlock,{Text:trimText(el.textContent),TextWrapping:'Wrap',
        FontSize:parseFloat(record.mount.style.getPropertyValue('--wow-native-font-size')),FontWeight:'SemiBold'})})
    case 'news-icon': {
      const item=newsIcon(el,bingPageKind())
      if(!item)return null
      return h(Button,{...common,Style:'SubtleButtonStyle',Padding:0,VerticalContentAlignment:'Center',HorizontalContentAlignment:'Center',
        'aria-label':item.label,'aria-pressed':el.getAttribute('aria-pressed')||undefined,'aria-expanded':el.getAttribute('aria-expanded')||undefined,
        onClick:()=>el.click()},{default:()=>h(FontIcon,{Glyph:item.glyph,FontSize:Math.max(6,Math.min(20,record.height-2)),'aria-hidden':'true'})})
    }
    case 'button': {
      const pressed = el.getAttribute('aria-pressed')
      if (!bingPageKind() && ['true','false'].includes(pressed)) return h(ToggleButton,{
        ...common, Content:record.caption, IsChecked:pressed==='true', onClick:()=>el.click(),
      })
      const appearance=bingPageKind()?{Style:bingButtonStyle(el)}:record.buttonAppearance
      const {Kind, ...buttonProps}=appearance??{}
      const caption=el instanceof HTMLInputElement ? (el.value || (el.type==='reset' ? (zh?'重置':'Reset') : (zh?'提交':'Submit'))) : record.caption
      if (Kind==='link') return h(HyperlinkButton,{...common,Padding:0,BorderThickness:0,Content:caption,onClick:()=>el.click()},
        record.siteIcon?{default:()=>h(SiteIconView,{record})}:undefined)
      return h(Button,{...common,...buttonProps,Content:caption,onClick:()=>el.click()},
        record.siteIcon?{default:()=>h(SiteIconView,{record})}:undefined)

    }
    case 'demo-icon': return h(Button,{
      ...common,Padding:0,Style:'SubtleButtonStyle',HorizontalContentAlignment:'Center',VerticalContentAlignment:'Center',
      'aria-label':el.getAttribute('aria-label')||undefined,onClick:()=>el.click(),
    },{default:()=>h(FontIcon,{Glyph:demoGlyph(el),FontSize:16})})
    case 'link': return h(HyperlinkButton, {
      ...(record.host.dataset.wowBingLink === 'result' ? { Padding:0, FontSize:parseFloat(record.mount.style.getPropertyValue('--wow-native-font-size')), HorizontalContentAlignment:'Left',VerticalContentAlignment:'Center' } : {}),
      ...(demoReferenceLink(el)?{Padding:0,BorderThickness:0,HorizontalContentAlignment:'Left',VerticalContentAlignment:'Center'}:{}),
      Content: record.caption, IsEnabled:active, 'aria-label':el.getAttribute('aria-label')||undefined,
      NavigateUri: el.href, TargetName: el.target || '_self',
      ...(record.menuLink==='aria'?{role:'menuitem',IsTabStop:false}:el.getAttribute('role')==='button'?{role:'button'}:{}),
      onClick: (_sender, args) => {
        const event = args?.OriginalEvent
        if (!event || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return
        args.Handled = true
        el.click()
      },
    })
    case 'text': return h(TextBox, { ...inputText, Height:record.height,MinHeight:0,MaxHeight:record.height, InputScope: record.search ? 'Search' : ({ url: 'Url', tel: 'TelephoneNumber', email:'EmailSmtpAddress' }[el.type] || 'Default') })
    case 'textarea': return h(TextBox, { ...inputText, AcceptsReturn: true, TextWrapping: 'Wrap',
      Height:record.height,MinHeight:0,MaxHeight:record.height })
    case 'editable-text': return h(TextBox,{...common,ref:bindWinUITextHistory,Text:el.textContent,
      AcceptsReturn:el.getAttribute('aria-multiline')==='true',TextWrapping:el.getAttribute('aria-multiline')==='true'?'Wrap':'NoWrap',
      IsReadOnly:el.getAttribute('aria-readonly')==='true',PlaceholderText:el.getAttribute('aria-placeholder')||'',
      Height:record.height,MinHeight:0,MaxHeight:record.height,ShowDeleteButton:false,
      'onUpdate:Text':value=>writePlainEditor(record,value)})
    case 'demo-search': return h(AutoSuggestBox,{
        ...common,Width:'100%',Text:el.value,ItemsSource:[],QueryIcon:'Find',
        PlaceholderText:el.placeholder,IsEnabled:active,
        'onUpdate:Text':value=>write(record,el.maxLength>=0 ? value.slice(0,el.maxLength) : value),
        onQuerySubmitted:()=>submitByEnter(el)
      })
    case 'suggestions': return h(AutoSuggestBox,{
      ...common,...searchSize,Text:el.value,ItemsSource:suggestionsFor(el)??[],
      DisplayMemberPath:'display',TextMemberPath:'value',UpdateTextOnSelect:false,
      PlaceholderText:el.placeholder,MaxLength:el.maxLength>0?el.maxLength:0,IsEnabled:active&&!el.readOnly,
      'onUpdate:Text':value=>write(record,value),
      onQuerySubmitted:(_sender,{ChosenSuggestion})=>{
        // A native datalist commits the picked option without submitting the form.
        if (ChosenSuggestion) write(record,ChosenSuggestion.value,true)
        else { commitChange(record); submitByEnter(el) }
      }
    })
    case 'time': return h(TimePicker,{
      ...common,Width:'100%',Height:'100%',MinHeight:0,SelectedTime:Number.isFinite(el.valueAsNumber)?el.valueAsNumber:-1,
      onSelectedTimeChanged:(_sender,args)=>{
        const value=args?.NewTime
        if (!Number.isFinite(value)||value<0) return
        const hour=String(Math.floor(value/3600000)).padStart(2,'0'), minute=String(Math.floor(value/60000)%60).padStart(2,'0')
        write(record,hour+':'+minute,true)
      },
    })
    case 'demo-month': return h(DatePicker,{
      ...common,Width:'100%',DayVisible:false,MonthFormat:'month.abbreviated',
      SelectedDate:el.value?readDate(el.value+'-01'):undefined,
      onSelectedDateChanged:(_sender,args)=>{const day=localDate(args?.NewDate);if(day)write(record,day.slice(0,7),true)}
    })
    case 'demo-week': return h(CalendarDatePicker,{
      ...common,Width:'100%',Date:weekToDate(el.value),PlaceholderText:zh?'选一周内的任意一天':'Choose a day in the week',
      'onUpdate:Date':value=>{const week=dateToWeek(typeof value==='string'?readDate(value.slice(0,10)):value);if(week)write(record,week,true)}
    })
    case 'demo-datetime-local': {
      const day=el.value.slice(0,10), time=el.value.slice(11,16)
      return h('div',{class:'wow-demo-datetime'},[
        h(CalendarDatePicker,{Date:readDate(day),Width:'100%',PlaceholderText:zh?'日期':'Date',
          'onUpdate:Date':value=>{const date=localDate(typeof value==='string'?readDate(value.slice(0,10)):value);if(date)write(record,date+'T'+(time||'00:00'),true)}}),
        h(TimePicker,{SelectedTime:minuteValue(time),Width:'100%',onSelectedTimeChanged:(_s,args)=>{
          const text=clockText(args?.NewTime)
          if(text)write(record,(day||localDate(new Date()))+'T'+text,true)
        }})
      ])
    }
    case 'demo-details': return h(Expander,{
      Header:trimText(el.querySelector('summary')?.textContent),
      Content:trimText(el.querySelector('p')?.textContent),IsExpanded:el.open,Width:'100%',
      'onUpdate:IsExpanded':value=>{el.open=value;sync(record)}
    })
    case 'demo-dialog': return [
      h('span',{'aria-hidden':'true',style:{display:'block',position:'fixed',inset:0,pointerEvents:'none'},ref:node=>{record.dialogMeasure=node}}),
      h(Button,{...common,Content:trimText(el.textContent),onClick:()=>{if(record.demoDialog&&record.dialogMeasure){record.demoDialog.XamlRoot=record.dialogMeasure;void record.demoDialog.ShowAsync().catch(()=>{})}}}),
      h(ContentDialog,{ref:api=>{record.demoDialog=api},Title:zh?'示例对话框':'Sample dialog',
        CloseButtonText:zh?'关闭':'Close',DefaultButton:'Close',onClosed:()=>focusProxy(record)
      },{default:()=>h(TextBlock,{class:'wow-demo-dialog-content',
        Text:zh?'这是控件库的 ContentDialog。':'This is the library’s ContentDialog.',TextWrapping:'Wrap'})})
    ]
    case 'demo-popover': return h(DropDownButton,{
      ...common,Content:trimText(el.textContent),
      Flyout:h(Flyout,{ref:api=>{record.demoPopover=api},Placement:'BottomEdgeAlignedLeft'},{
        default:()=>h(StackPanel,{Spacing:8},{default:()=>[
          h(TextBlock,{Text:zh?'这是 WinUI 浮层。':'This is a WinUI flyout.'}),
          h(Button,{Content:zh?'关闭':'Close',onClick:()=>record.demoPopover?.Hide()})
        ]})
      })
    })
    case 'demo-editor': return h(RichEditBox,{
      ...common,Width:'100%',Height:'100%',ref:api=>{
        if(api&&record.richEditor!==api){record.richEditor=api;nextTick(()=>api.TextDocument?.SetText('None',el.textContent))}
      },
      onTextChanged:sender=>{
        const value=(sender?.TextDocument??record.richEditor?.TextDocument)?.GetText('None')
        if(typeof value==='string'&&value!==el.textContent){el.textContent=value;valueEvent(el,'input')}
      }
    })
    case 'demo-output': return h(TextBlock,{Text:el.value,role:'status','aria-live':'polite'})
    case 'demo-media': return h(MediaPlayerElement,{
      Source:el.currentSrc||el.src,AreTransportControlsEnabled:true,AutoPlay:false,Width:'100%',
      TransportControls:el.localName==='audio' ? {IsZoomButtonVisible:false,IsFullWindowButtonVisible:false} : undefined,
    })
    case 'demo-password': return h(PasswordBox,{
      ...common,Password:el.value,PlaceholderText:el.placeholder,MaxLength:Math.max(0,el.maxLength),
      'onUpdate:Password':value=>write(record,value)
    })
    case 'demo-file': return h(Button,{
      ...common,Content:el.files?.length?String(el.files.length)+(zh?' 个文件':' file(s)'):(zh?'选择文件':'Choose files'),
      onClick:()=>el.click()
    })
    case 'demo-image': return h(Button,{
      ...common,Padding:0,onClick:()=>el.click()
    },{default:()=>h(FontIcon,{Glyph:'\uE72A',FontSize:14})})
    case 'color': return h(DropDownButton,{
      ...common,Padding:0,Flyout:h(Flyout,{
        Placement:'BottomEdgeAlignedLeft',onClosed:()=>commitChange(record),
      },{default:()=>h(ColorPicker,{Color:el.value,IsAlphaEnabled:false,
        'onUpdate:Color':value=>{if(/^#[\da-f]{6}$/i.test(value))write(record,value.toLowerCase())}
      })})
    },{default:()=>h('span',{class:'wow-color-swatch',style:{backgroundColor:el.value}})})
    case 'listbox': {
      const items=listOptions(el)??[]
      const singleChange=(_sender,args)=>{
        const index=args?.SelectedIndex
        if (!Number.isInteger(index)||index<0||index===el.selectedIndex||!el.options[index])return
        nativeValue.select?.call(el,index);valueEvent(el,'input');valueEvent(el,'change');sync(record)
      }
      return h(ListBox,{
        ...common,Width:'100%',Height:'100%',ItemsSource:items,SelectionMode:el.multiple?'Multiple':'Single',
        SelectedIndex:el.selectedIndex,SelectedItems:[...el.selectedOptions].map(o=>o.text),
        onSelectionChanged:el.multiple?undefined:singleChange,
        ref:()=>nextTick(()=>wireListbox(record)),
      })
    }
    case 'checkbox': {
      const state = el.getAttribute('aria-checked')
      const checked = el instanceof HTMLInputElement ? (el.indeterminate ? null : el.checked) : state==='mixed' ? null : state==='true'
      return h(CheckBox, { ...common, IsChecked:checked, IsThreeState:checked===null, 'onUpdate:IsChecked': () => toggleNative(record) })
    }
    case 'switch': return h(ToggleSwitch, { ...common, IsOn: el instanceof HTMLInputElement ? el.checked : el.getAttribute('aria-checked')==='true', 'onUpdate:IsOn': () => toggleNative(record) },{default:()=>[]})
    case 'radio': return h(RadioButton, { ...common, IsChecked: el.checked, 'onUpdate:IsChecked': value => { if (value && !el.checked) toggleNative(record) } })
    case 'number': return h(NumberBox, { ...common, Text: el.value, Value: el.valueAsNumber, SpinButtonPlacementMode: 'Inline',
      PlaceholderText: el.placeholder, Minimum: sizeNumber(el.min, -Infinity), Maximum: sizeNumber(el.max, Infinity),
      SmallChange: sizeNumber(el.step, 1), IsEnabled: active && !el.readOnly,
      'onUpdate:Value': value => write(record, Number.isFinite(value) ? String(value) : ''),
    })
    case 'range': return h(Slider, { ...common, Value: el.valueAsNumber, Minimum: sizeNumber(el.min, 0), Maximum: sizeNumber(el.max, 100),
      StepFrequency: sizeNumber(el.step, 1), IsThumbToolTipEnabled: false,
      'onUpdate:Value': value => write(record, String(value)),
    })
    case 'select': {
      const fingerprint = JSON.stringify([...el.options].map(o => [o.text, o.disabled || o.parentElement?.disabled === true]))
      if (record.optionsFingerprint !== fingerprint) {
        record.optionsFingerprint = fingerprint
        record.options = [...el.options].map((o, index) => ({
          Content: o.text, Text: o.text, Index: index,
          IsEnabled: !o.disabled && !(o.parentElement instanceof HTMLOptGroupElement && o.parentElement.disabled),
        }))
      }
      return h(ComboBox, {
        ...common, Header: undefined, PlaceholderText: label, ItemsSource: record.options, SelectedIndex: el.selectedIndex,
        onSelectionChanged: (_sender, args) => {
          const index = args?.AddedItems?.[0]?.Index
          if (!Number.isInteger(index) || index === el.selectedIndex || !record.options[index]?.IsEnabled) return
          nativeValue.select?.call(el, index)
          valueEvent(el, 'input')
          valueEvent(el, 'change')
          sync(record)
        },
      })
    }
    case 'date': return h(CalendarDatePicker, { ...common, Date: readDate(el.value), MinDate: readDate(el.min), MaxDate: readDate(el.max),
      IsEnabled: active && !el.readOnly,
      PlaceholderText: label, 'onUpdate:Date': value => dateValue(record, value),
    })
    case 'progress': {
      const visual=progressAppearance(el)
      if (el.matches('div[role=progressbar],span[role=progressbar]')) return h(ProgressBar,{...visual,
        Minimum:sizeNumber(el.getAttribute('aria-valuemin')??'',0),Maximum:sizeNumber(el.getAttribute('aria-valuemax')??'',100),
        Value:sizeNumber(el.getAttribute('aria-valuenow')??'',0),IsIndeterminate:!el.hasAttribute('aria-valuenow'),'aria-label':label||undefined,
      })
      return h(ProgressBar, { ...visual, Minimum: el instanceof HTMLMeterElement ? el.min : 0, Maximum: el.max,
      Value: el.value, IsIndeterminate: el instanceof HTMLProgressElement && !el.hasAttribute('value'), 'aria-label': label || undefined })
    }
  }
}

function progressAppearance(el) {
  const state=(el.getAttribute('data-progress-state')||el.getAttribute('data-status')||'').toLowerCase()
  if (state==='error') return {ShowError:true}
  if (state==='paused') return {ShowPaused:true}
  if (state==='success' || el.matches('.progress-bar.bg-success,.progress-bar-success,progress.progress-success')) {
    return {Foreground:'{ThemeResource SystemFillColorSuccessBrush}'}
  }
  if (!(el instanceof HTMLMeterElement)) return {}
  const {value,low,high,optimum}=el
  if (optimum<low) {
    if (value>high) return {ShowError:true}
    if (value>low) return {ShowPaused:true}
  } else if (optimum>high) {
    if (value<low) return {ShowError:true}
    if (value<high) return {ShowPaused:true}
  } else if (value<low || value>high) return {ShowPaused:true}
  return {Foreground:'{ThemeResource SystemFillColorSuccessBrush}'}
}
const placement = ['verticalAlign','margin','alignSelf','justifySelf','order','gridArea','flexGrow','flexShrink','flexBasis',
  'position','top','right','bottom','left','zIndex','transform','transformOrigin','float','clear','direction']
function borderBoxHeight(el, css) {
  const height = parseFloat(css.height)
  if (!Number.isFinite(height)) return el.offsetHeight
  return height + (css.boxSizing === 'border-box' ? 0
    : ['paddingTop','paddingBottom','borderTopWidth','borderBottomWidth'].reduce((n, key) => n + (parseFloat(css[key]) || 0), 0))
}
function measureBingCaption(el) {
  const tag = bingSpecial(el)
  if (!['related','accordion'].includes(tag)) return null
  const text = el.querySelector('.richrsrailsuggestion_text,.acf-accordion-item__title')
  if (!text) return null
  const outer = el.getBoundingClientRect(), inner = text.getBoundingClientRect()
  const icon = el.querySelector('.richrsrailsuggestion_img')?.getBoundingClientRect()
  return {font:getComputedStyle(text).fontSize, left:Math.max(0,inner.left-outer.left-1),top:Math.max(0,inner.top-outer.top-1),
    height:parseFloat(getComputedStyle(text).lineHeight)||Math.max(inner.height,12),icon:icon?Math.max(0,icon.left-outer.left):8}
}
function readLayout(el, css = getComputedStyle(el)) {
  const width = parseFloat(css.width)
  const borders = ['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth']
    .reduce((n, key) => n + (parseFloat(css[key]) || 0), 0)
  const visible = css.display !== 'none' && css.visibility === 'visible' && el.getClientRects().length
  const special = measureBingCaption(el)
  const height = borderBoxHeight(el, css)
  const filterSlot = el.matches(bingMediaFilter) ? el.closest('#fltIdtCon')?.getBoundingClientRect().height : 0
  return { special, props: placement.map(key => css[key]), width: Number.isFinite(width)
    ? width + (css.boxSizing === 'border-box' ? 0 : borders) : el.offsetWidth, height: Math.max(height,filterSlot || 0),
    block: ['block','flex','grid','flow-root'].includes(css.display), positioned: ['absolute','fixed'].includes(css.position), visible,
    pad: !bingPageKind() && nativeSiteTextField(el) ? nativeFieldInsets(el,css) : ['paddingTop','paddingRight','paddingBottom','paddingLeft'].map(key=>parseFloat(css[key])||0),
    captionFont:css.fontStyle+' '+css.fontWeight+' '+css.fontSize+' '+css.fontFamily, spacing:css.letterSpacing,
    transform:css.textTransform,align:css.textAlign, font: special?.font ?? css.fontSize, line:special ? special.height+'px' : css.lineHeight }
}
const siteCaptions = new Map()
function queueSiteCaption(record,caption) {
  if (!siteCaptions.size) nextTick(()=>{
    const pending = []
    for (const [record,caption] of siteCaptions) {
      if (!record.host.isConnected) continue
      const element = prepareSiteCaption(record,caption)
      if (element) pending.push([record.host,element,caption])
    }
    siteCaptions.clear()
    const offsets = pending.map(args=>siteCaptionOffset(...args))
    pending.forEach(([,element],index)=>{
      if(offsets[index])element.style.setProperty('--wow-site-ink-offset',offsets[index])
    })
  })
  siteCaptions.set(record,caption)
}
function applyLayout(record, layout) {
  const style = record.host.style
  placement.forEach((key, index) => { style[key] = layout.props[index] })
  style.display = layout.block ? 'block' : 'inline-block'
  if (record.el.matches(bingMediaFilter)) style.verticalAlign='top'
  style.minWidth = '0'
  style.maxWidth = '100%'
  style.width = layout.width + 'px'
  style.height = record.kind === 'related' ? 'auto' : layout.height + 'px'
  // Only the extension's own catalog samples demonstrate WinUI's intrinsic
  // button geometry. Keep the measured HTML slot when adapting other sites.
  if (ownedDemo() && ['button','demo-dialog','demo-popover','demo-file'].includes(record.kind)) {
    record.host.dataset.wowDemoNativeButton = record.kind
    record.host.removeAttribute('data-wow-bridge-sized')
    style.display = 'inline-block'
    style.width = 'fit-content'
    style.height = 'auto'
    return
  }
  if (bingPageKind() && record.kind === 'link' && record.el.matches('.b_algo h2 > a')) {
    style.display = 'block'
    style.width = 'fit-content'
    style.height = 'auto'
  }
  if (!bingPageKind()) {
    record.host.dataset.wowSiteKind = record.kind
    if (record.kind==='switch') {
      record.mount.style.setProperty('--wow-switch-track-scale',String(Math.min(1,layout.width/40,layout.height/20)))
    }
    if (layout.buttonAppearance) {
      const appearance=layout.buttonAppearance
      record.host.setAttribute('data-wow-site-button',appearance.Kind)
      if (record.kind==='button') {
        const icon=layout.siteIcon
        if (JSON.stringify(icon)!==JSON.stringify(record.siteIcon)) {record.siteIcon=icon;sync(record)}
      }
      record.mount.style.setProperty('--wow-custom-fill',appearance.Background??'')
      record.mount.style.setProperty('--wow-custom-text',appearance.Foreground??'')
      if (JSON.stringify(appearance)!==JSON.stringify(record.buttonAppearance)) {
        record.buttonAppearance=appearance
        sync(record)
      }
    }
    if (!layout.buttonAppearance && record.kind==='link') record.host.removeAttribute('data-wow-site-button')
    if (record.kind==='link' || record.kind==='button') {
      record.host.toggleAttribute('data-wow-site-caption',!!layout.caption)
      if(layout.caption)queueSiteCaption(record,layout.caption)
      const line = Math.min(layout.height-(record.kind==='button'?2:0), parseFloat(layout.line)||Math.ceil(parseFloat(layout.font)*1.25))
      record.mount.style.setProperty('--wow-caption-font',layout.captionFont)
      record.mount.style.setProperty('--wow-caption-line',line+'px')
      record.mount.style.setProperty('--wow-caption-spacing',layout.spacing)
      record.mount.style.setProperty('--wow-caption-transform',layout.transform)
      record.mount.style.setProperty('--wow-caption-align',layout.align==='center'?'center':/right|end/.test(layout.align)?'end':'start')
    }
  }
  record.host.setAttribute('data-wow-bridge-sized','')
  if (record.kind==='demo-search') {
    record.host.setAttribute('data-wow-own-query','')
    style.display='block'
    style.height='auto'
  }
  if (record.kind==='news-headline') {
    record.host.setAttribute('data-wow-bing-link','news')
    style.height='auto'
  }
  if (record.kind==='demo-details') style.height='auto'
  if (record.kind==='demo-datetime-local') {
    const stacked=isCompactViewport()
    record.host.toggleAttribute('data-wow-demo-stacked-date',stacked)
    if (stacked) {
      style.display='block'
      style.width='min(100%, 320px)'
      style.height='auto'
    }
  }
  if (record.kind==='demo-media') {
    const audio=record.el.localName==='audio'
    style.height='auto'
    record.host.toggleAttribute('data-wow-audio-only',audio)
  }
  if (record.kind==='news-text') {
    record.host.setAttribute('data-wow-news-text','')
    if(layout.block)style.height='auto'
  }
  if (record.kind==='summary-text' && layout.block) style.height='auto'
  if (bingSpecial(record.el) || record.kind==='search-action' || record.kind==='read-more' || record.kind.startsWith('summary-')) record.host.setAttribute('data-wow-bing-control',record.kind)
  if (record.kind==='summary-icon' && record.el.matches('button[id^=devmag_cpy_]')) record.host.setAttribute('data-wow-summary-copy','')
  if (record.kind==='summary-overview-action' && record.el.matches('.cht_codblk_copy')) record.host.setAttribute('data-wow-overview-copy','')
  if (record.kind==='summary-overview-action' && record.el.matches(overviewShowAllSelector)) record.host.setAttribute('data-wow-overview-show-all','')
  if (layout.special) for(const [field,value] of Object.entries(layout.special)) {
    if (field==='font') continue
    const property=field==='icon'?'icon-left':'text-'+field
    record.mount.style.setProperty('--wow-bing-'+property,value+'px')
  }
  record.mount.style.setProperty('--wow-native-height',layout.height+'px')
  const [top,right,bottom,left]=layout.pad
  const maxVertical = Math.max(0,(layout.height-(parseFloat(layout.font)||14)-2)/2)
  record.mount.style.setProperty('--wow-native-text-padding',[Math.min(top,maxVertical),right,Math.min(bottom,maxVertical),left].map(n=>n+'px').join(' '))
  record.mount.style.setProperty('--wow-native-pad-left',left+'px')
  record.mount.style.setProperty('--wow-native-pad-right',right+'px')
  record.mount.style.setProperty('--wow-native-font-size',layout.font)
  record.mount.style.setProperty('--wow-native-line-height',layout.line)
  if (record.height !== layout.height) {
    record.height = layout.height
    sync(record)
  }
}
const searchParents = new Map()
const parentWidthHistory = new WeakMap()
const unstableGroups = new WeakSet()
let searchResizeObserver
function parentResized(entries) {
  for(const {target,contentRect} of entries){
    if(bingPageKind()||unstableGroups.has(target)||(searchParents.get(target)??0)<2)continue
    const width=Math.round(contentRect.width), viewport=document.documentElement.clientWidth, now=performance.now()
    const prev=parentWidthHistory.get(target)
    if(!prev||prev.viewport!==viewport||now-prev.at>1200){
      parentWidthHistory.set(target,{width,viewport,at:now,dir:0,turns:0})
      continue
    }
    if(Math.abs(width-prev.width)<16)continue
    const dir=Math.sign(width-prev.width)
    const turns=prev.turns+Number(!!prev.dir&&prev.dir!==dir)
    parentWidthHistory.set(target,{width,viewport,at:now,dir,turns})
    // When the site and the proxy keep triggering opposing widths without a
    // viewport change, restore this group rather than animate the feedback.
    if(turns>=2)unstableGroups.add(target)
  }
  queueLayout()
}
function trackSearchParent(record, parent) {
  record.searchParent = parent
  if (!searchResizeObserver) searchResizeObserver = new ResizeObserver(parentResized)
  const count = searchParents.get(parent) ?? 0
  if (!count) searchResizeObserver.observe(parent)
  searchParents.set(parent, count + 1)
}
function untrackSearchParent(record) {
  if (!record.searchParent) return
  const parent = record.searchParent
  const count = searchParents.get(parent) ?? 0
  if (count > 1) searchParents.set(parent, count - 1)
  else {
    searchParents.delete(parent)
    searchResizeObserver?.unobserve(parent)
  }
}
let layoutFrame = 0
function holdBingScrollExtent() {
  const root=document.scrollingElement
  if (!root || bingPageKind()!=='results' || root.scrollHeight-root.clientHeight-root.scrollTop>root.clientHeight) return null
  // A synchronous layout read can clamp scrollTop while the replacement
  // controls are temporarily out of flow. Keep the old extent until they are
  // back, without scrolling the page or masking a real change in final height.
  const spacer=document.createElement('span')
  spacer.setAttribute(SHELL,'')
  spacer.setAttribute('aria-hidden','true')
  spacer.style.cssText='position:absolute!important;display:block!important;visibility:hidden!important;'+
    'pointer-events:none!important;overflow-anchor:none!important;left:0!important;width:1px!important;height:1px!important;'+
    'top:'+Math.max(0,root.scrollHeight-1)+'px!important'
  document.documentElement.append(spacer)
  return spacer
}
function queueLayout() {
  if (layoutFrame || !enabled) return
  if (scanFrame) cancelAnimationFrame(scanFrame)
  scanFrame = 0
  layoutFrame = requestAnimationFrame(() => {
    layoutFrame = 0
    const entries = [...records.values()].filter(r => r.el.isConnected && r.host.isConnected)
    const positions=entries.map(({host})=>host.style.position)
    const extent=entries.length ? holdBingScrollExtent() : null
    try {
      for(const {el,host} of entries) {
        el.setAttribute(MEASURE,'')
        host.style.position='fixed'
      }
      let layouts
      try {
        layouts=entries.map(record=>{
          const {el,kind}=record
          if (unstableGroups.has(el.parentElement) || identify(el)!==kind) return null
          const css=getComputedStyle(el)
          if (!bingPageKind() && !siteFits(el,kind,css,true)) return null
          const layout=readLayout(el,css)
          if (!bingPageKind() && (kind==='link'||kind==='button')) layout.caption=measureSiteCaption(el,css)
          if (!bingPageKind() && (kind==='button'||kind==='link'&&styledButtonLink(el,css))) layout.buttonAppearance=siteButtonAppearance(el,css)
          if (!bingPageKind() && kind==='button') layout.siteIcon=simpleSiteIcon(el)
          if (layout.visible && ['button','link','related','accordion','summary-action'].includes(kind)) {
            const text=bingSpecial(el) ? trimText((el.querySelector('.richrsrailsuggestion_text,.acf-accordion-item__title')||el).textContent)
              : el instanceof HTMLInputElement ? '' : visibleCaption(el)
            if (!text && !(el instanceof HTMLInputElement) && !(kind==='button'&&simpleSiteIcon(el))) return null
            if (record.caption!==text) {record.caption=text;sync(record)}
          }
          return layout
        })
      } finally {
        entries.forEach(({el,host},index)=>{el.removeAttribute(MEASURE);host.style.position=positions[index]})
      }
      entries.forEach((record,index)=>{
        const layout=layouts[index]
        if(!layout){unregister(record);return}
        if(!layout.visible){record.host.style.display='none';return}
        applyLayout(record,layout)
      })
      scan()
    } finally {
      extent?.remove()
    }
  })
}
const BING_ROW = 'data-wow-bing-search'
const BING_PAGE = 'data-wow-bing-page'
const bingSelector = createBingSelector({makeScope,shell:SHELL})
const bingPager = createBingPager({makeScope})
const githubMobile = createGithubMobile({makeScope})
const githubCookieDialog = createGithubCookieDialog({makeScope})
const githubFooter = createGithubFooter({makeScope})
const githubLoading = createGithubLoading({makeScope})
const githubGlobal = createGithubGlobal({makeScope})
const githubAvatar = createGithubAvatar({makeScope})
const githubType = createGithubType({makeScope})
const githubQuery = createGithubQuery({makeScope})
const githubLanguages = createGithubLanguages({makeScope})
const githubInfo = createGithubInfo({makeScope})
const githubSearch = createGithubSearch({makeScope,onReady:queueScan,theme})
const siteHeader = createSiteHeader({makeScope})
const learnMenus = createLearnMenu({makeScope})
const learnControls = createLearn({makeScope})
const githubToolbar = createGithubToolbar({makeScope})
const siteMenuTrigger = createSiteMenuTrigger({makeScope})
const githubFiles = createGithubFiles({makeScope})
const githubTree = createGithubTree({makeScope})
const githubNav = createGithubNav({makeScope})
const dashboardTitle = createDashboardTitle({makeScope})
const dashboardMenu = createDashboardMenu({makeScope})
const dashboardSplit = createDashboardSplit({makeScope,openCopilot:dashboardMenu.openCopilot})
const githubRail = createGithubRail({makeScope})
const bingPaa = createBingPaa({makeScope})
const bingRelated = createBingRelated({makeScope})

const bingInlineNews = createBingInlineNews({makeScope})
const bingSurfaces = createBingSurfaces({makeScope,shell:SHELL})
const overviewDecorations = createBingOverviewDecorations(makeScope)
const bingQuery = createBingQuery({ makeScope,theme,portal:()=>overlay })
const siteFieldRoots = createSiteFieldRoots({makeScope,theme,portal:()=>overlay})
const bingSuggestions = createBingSuggestions({setSuggestions:model=>bingQuery.setSuggestions(model)})

function bingPageKind() {
  if (!['bing.com','www.bing.com','cn.bing.com'].includes(location.hostname)) return ''
  if (location.pathname === '/') return 'home'
  if (/^\/dict\/search\/?$/i.test(location.pathname)) return 'dictionary'
  if (/^\/(?:academic\/)?search\/?$/i.test(location.pathname)) return 'results'
  if (/^\/news(?:\/search)?\/?$/i.test(location.pathname)) return 'news'
  if (/^\/(?:images|videos)(?:\/search)?\/?$/i.test(location.pathname)) return 'media'
  return ''
}
function syncBingPage() {
  const kind = bingPageKind()
  const root = document.documentElement
  if (!kind) { root.removeAttribute(BING_PAGE); return }
  if (root.getAttribute(BING_PAGE) !== kind) root.setAttribute(BING_PAGE,kind)
  // Match the host site's theme, not the operating system when Bing is using a different theme.
  const siteTheme = bingSiteTheme()
  if (siteTheme !== theme.value) colorChanged()
}
function bingSiteTheme() {
  const dark = document.body?.matches('.b_dark,.b_drk') ||
    document.documentElement.classList.contains('b_dark') ||
    getComputedStyle(document.documentElement).colorScheme === 'dark'
  return dark ? 'dark' : 'light'
}
function markBingLink(record) {
  if (!bingPageKind() || record.kind !== 'link' || record.host.hasAttribute('data-wow-bing-link')) return
  const { el, host } = record
  if (el.matches('.b_algo h2 a,.b_ans h2 a,.news-card h2 a,.newsitem h2 a')) host.dataset.wowBingLink = 'result'
  else if (el.closest('#b_footer')) host.dataset.wowBingLink = 'nav'
}
let bingRow, bingPaint, bingPaintText
function bingSearchForm(el) {
  const form = el.closest('form#sb_form')
  return form?.querySelector('#sb_form_q[name="q"]') ? form : null
}
function syncBingSearch() {
  const box = document.querySelector('form#sb_form #sb_form_q[name="q"]')
  // Home and results have different wrappers. Do not style the SERP logo link.
  const next = bingPageKind() ? (box?.closest('.b_searchboxForm') ?? box?.closest('form#sb_form')) : undefined
  if (bingRow !== next) {
    bingRow?.removeAttribute(BING_ROW)
    bingRow = next
    bingRow?.setAttribute(BING_ROW, '')
  }
  const kind = bingPageKind()
  bingQuery.sync(kind && kind !== 'home' ? bingRow : null)
  if (!kind || kind === 'home' || !overlay) {
    if (bingPaintText) { bingPaint.replaceSync(''); bingPaintText = '' }
    return
  }
  const brush = getComputedStyle(overlay.mount)
  const declarations = ['SolidBackgroundFillColorBaseBrush','TextFillColorPrimaryBrush','TextFillColorSecondaryBrush',
    'DividerStrokeColorDefaultBrush','ControlFillColorSecondaryBrush','ControlFillColorTertiaryBrush','ControlStrokeColorDefaultBrush','AccentTextFillColorPrimaryBrush']
    .map(name=>[name,brush.getPropertyValue('--' + name).trim()])
    .filter(([,value]) => CSS.supports('color',value))
    .map(([name,value]) => '--wow-bing-' + name + ':' + value)
  const css = ':root[' + BING_PAGE + ']{' + declarations.join(';') + '}'
  if (css !== bingPaintText) { bingPaint.replaceSync(css); bingPaintText = css }
}
const onQzone = () => /(?:^|\.)(?:qzone|qzs)\.qq\.com$/i.test(location.hostname)
function preserveSiteControl(el) {
  if (isBingFlowSource(el)) return true
  if (unstableGroups.has(el.parentElement)) return true
  if (isSiteFieldRootOwned(el)) return true
  if (ownedDemo() && el.id==='catalog-search-submit') return true
  if(isSiteMenuTriggerSource(el)||isSiteSplitMember(el))return true
  // Learn menus rely on trigger + panel adjacency. Its TOC, tables and prose rely on native inline layout.
  if (isSiteHeaderSource(el) || (location.hostname === 'learn.microsoft.com' &&
      (!nativeSiteTextField(el) || !!el.closest('header,nav,aside,.site-header,.toc')))) return true
  if(isBingRelatedSource(el) || isInlineNewsSource(el) || isBingPaaSource(el) || isGithubMobileSource(el) || isGithubLanguageSource(el) || isGithubQuerySource(el) || isGithubTreeSource(el) || isGitHubNavSource(el) || isGithubFileSource(el) || isGithubFooterSource(el) || isGithubCookieDialogSource(el) || isGithubToolbarSource(el) || isDashboardSplitSource(el))return true
  if(bingOverviewKind(el,bingPageKind()))return false
  if (bingSearchAction(el,bingPageKind()) || bingSpecial(el) || isBingReadMore(el,bingPageKind()) || bingSummaryKind(el,bingPageKind())) return false
  const kind = bingPageKind()
  if (kind === 'dictionary' || kind === 'media') return true
  if (kind && newsScope(el,kind) && !isBingScopeSource(el) && !bingSearchForm(el)) return false
  if (kind) return isBingScopeSource(el) || !!el.closest('#b_header,#id_container,#id_h,#b_primary_nav_scope,.b_scopebar,#sw_as,.lf_area,#webid,.def_fl,#b_results li:not(.b_algo),#b_context') || !!bingSearchForm(el) ||
    (kind==='results' && !el.matches('#b_results .b_algo h2 > a[href],#b_footer a[href]')) ||
    (!!el.closest('#b_results') && !el.matches('.b_algo h2 > a[href]'))
  if(isDashboardFeedbackControl(el))return false
  if (keepNativeTipTrigger(el)) return true
  if (demoPassword(el)||demoStructure(el)) return false
  if (plainSiteEditor(el)) return !!el.closest(sensitiveFields) || insideProtectedFormForTip(el)
  if (el instanceof HTMLAnchorElement && el.closest('[role=menu],.dropdown-menu')) return !siteMenuLink(el)
  if ((!demoGlyph(el) && keepSiteWidget(el,el.hasAttribute(MARK))) || (el.form || el.closest('form'))?.querySelector(sensitiveFields) ||
      el.matches('input[autocomplete~=username],input[autocomplete~=one-time-code],input[autocomplete*="cc-"]')) return true
  if (!onQzone()) return false
  // Qzone's menu/feed shells own fixed-position slots and image overlays.
  // Only replace simple, in-flow form fields; keep its tabs, icon actions and popup controls.
  if (!el.matches('input:not([type]),input[type="text"],input[type="search"],textarea,select,input[type="checkbox"],input[type="radio"]')) return true
  if (el.hasAttribute(MARK)) return false
  const css=getComputedStyle(el)
  return !['static','relative'].includes(css.position) || css.transform!=='none' || css.float!=='none'
}
function relayMenuLinkKey(event) {
  if (!enabled || event.isComposing || event.ctrlKey || event.altKey || event.metaKey) return
  const host=event.composedPath().find(node=>node instanceof HTMLElement&&proxyOrigins.has(node))
  const el=host&&proxyOrigins.get(host)
  const menuLink=el&&records.get(el)?.menuLink
  if (!menuLink || !el.isConnected) return
  const keys=menuLink==='bootstrap'?['ArrowUp','ArrowDown','Escape']:
    ['ArrowUp','ArrowDown','Home','End','PageUp','PageDown','Escape','Tab',' ']
  if (!keys.includes(event.key) && !(menuLink==='aria' && /^\\S$/u.test(event.key))) return
  // Forward before document capture sees the shadow host as the event target.
  event.stopImmediatePropagation()
  const forwarded=new KeyboardEvent('keydown',{key:event.key,code:event.code,bubbles:true,cancelable:true,shiftKey:event.shiftKey,repeat:event.repeat})
  if (!el.dispatchEvent(forwarded)) event.preventDefault()
}

function relayRadioLabels(record) {
  const {el,host}=record
  const handler=event=>{
    if (event.defaultPrevented || event.button!==0 || el.disabled) return
    const path=event.composedPath()
    if (path.includes(el)||path.includes(host)) return
    const target=event.target
    if (target instanceof Element && target.closest('a[href],button,input,select,textarea,[contenteditable]')) return
    event.preventDefault()
    focusProxy(record)
    if (!el.checked) toggleNative(record)
  }
  const labels=[...el.labels??[]]
  for(const label of labels) label.addEventListener('click',handler)
  record.releaseLabels=()=>{for(const label of labels) label.removeEventListener('click',handler)}
}
function register(el) {
  // Bing's suggestion, voice, Lens, clear and submit actions require its original nodes.
  if (records.has(el) || !(el instanceof HTMLElement) || preserveSiteControl(el)) return
  const kind = identify(el)
  if (!kind || !eligible(el)) return
  if (kind==='link' && el.getClientRects().length!==1) {
    // Inline emphasis creates multiple boxes on the same baseline. Keep
    // multi-line and rich headings native rather than clipping a proxy.
    if (!bingPageKind() || !el.matches('.b_algo h2 > a') || el.querySelector(':not(strong,b,em)') ||
      el.getBoundingClientRect().height > parseFloat(getComputedStyle(el).lineHeight) + 1) return
  }
  const css = getComputedStyle(el)
  if (!bingPageKind() && !siteFits(el,kind,css,false)) return
  const rect = el.getBoundingClientRect()
  const root = makeScope('span')
  const { host, shadow } = root
  const wasFocused=document.activeElement===el
  const menuLink=kind==='link'?siteMenuLink(el):null
  const search = (kind === 'text' || kind === 'textarea') && isSearchField(el)
  const layout = readLayout(el, css)
  if (!bingPageKind() && (kind==='link'||kind==='button')) layout.caption=measureSiteCaption(el,css)
  if (!bingPageKind() && (kind==='button'||kind==='link'&&styledButtonLink(el,css))) layout.buttonAppearance=siteButtonAppearance(el,css)
  if (!bingPageKind() && kind==='button') layout.siteIcon=simpleSiteIcon(el)
  const record = { ...root, el, kind, search, menuLink, caption: bingSpecial(el) ? trimText((el.querySelector('.richrsrailsuggestion_text,.acf-accordion-item__title') || el).textContent) : ['button','link'].includes(kind) ? visibleCaption(el) : '', revision: ref(0), height: layout.height || rect.height,
    originalTab: el.getAttribute('tabindex'), originalAria: el.getAttribute('aria-hidden'),
    snapshot: nativeSnapshot(el, kind), dirty: false, focus: null }
  applyLayout(record, layout)
  if (kind==='demo-dialog'||kind==='demo-popover') host.setAttribute('data-wow-demo-proxy-for',kind==='demo-dialog'?'catalog-dialog':'catalog-popover')
  markBingLink(record)
  markIssueToken(record)
  // Keep the real DOM control in its form. Its value, name and validity still belong to the site.
  record.focus = () => { if (enabled) focusProxy(record) }
  if(kind==='read-more') placeBingReadMore(el,host)
  else el.after(host)
  el.setAttribute(MARK, '')
  if (menuLink!=='aria') el.setAttribute('tabindex', '-1')
  el.setAttribute('aria-hidden', 'true')
  el.addEventListener('focus', record.focus)
  host.addEventListener('click', event => {
    event.stopPropagation()
    if (kind==='summary-overview-translate') event.preventDefault()
    // A wrapping HTML label must not activate the original checkbox a second time.
    if ((kind === 'checkbox' || kind === 'switch') && el.closest('label')) event.preventDefault()
  })
  if (kind==='editable-text') shadow.addEventListener('keydown',event=>{
    if (!['Enter','Escape'].includes(event.key) || event.defaultPrevented || event.isComposing || event.keyCode===229) return
    const forwarded=new KeyboardEvent('keydown',{key:event.key,code:event.code,bubbles:true,cancelable:true,
      ctrlKey:event.ctrlKey,altKey:event.altKey,shiftKey:event.shiftKey,metaKey:event.metaKey,repeat:event.repeat})
    event.stopPropagation()
    if(!el.dispatchEvent(forwarded)) event.preventDefault()
  },true)

  if (kind==='editable-text') shadow.addEventListener('input',event=>{
    record.sourceEdit=event
    queueMicrotask(()=>{if(record.sourceEdit===event)record.sourceEdit=null})
  },true)
  host.addEventListener('input', event => event.stopPropagation())
  host.addEventListener('change', event => event.stopPropagation())
  shadow.addEventListener('focusout', () => commitChange(record))
  if (kind==='summary-overview-field') shadow.addEventListener('keydown',event=>submitOverviewField(el,event),true)
  if (kind==='summary-overview-composer') shadow.addEventListener('keydown',event=>{
    if (event.composedPath()[0]?.matches?.('input,textarea')) {
      const field=overviewComposerParts(el).field
      if(field)submitOverviewField(field,event)
    }
  },true)
  if (kind === 'range') {
    shadow.addEventListener('pointerup', () => commitChange(record))
    shadow.addEventListener('keyup', () => commitChange(record))
  }
  // TextBox consumes Enter in its own keydown handler. Handle the original
  // single-line form action once, before the package handles the keystroke.
  if (kind==='listbox') bindListbox(record)
  if (kind==='time') shadow.addEventListener('keydown',event=>{
    if (!el.required && !el.disabled && (event.key==='Delete'||event.key==='Backspace')) {event.preventDefault();write(record,'',true)}
  })
  if (kind === 'text') shadow.addEventListener('keydown',event=>{
    if (event.key!=='Enter' || event.isComposing || event.keyCode===229 || event.defaultPrevented || !el.form) return
    event.preventDefault()
    submitByEnter(el)
  },true)
  shadow.addEventListener('keydown', event => {
    if (kind !== 'radio' || !el.name || !['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(event.key)) return
    const group = [...records.values()].filter(r => r.kind === 'radio' && r.el.name === el.name && r.el.form === el.form && !r.el.matches(':disabled'))
    if (group.length < 2) return
    const shift = ['ArrowLeft','ArrowUp'].includes(event.key) ? -1 : 1
    const next = group[(group.indexOf(record) + shift + group.length) % group.length]
    event.preventDefault()
    focusProxy(next)
    toggleNative(next)
  })
  if (kind==='radio') relayRadioLabels(record)
  if (record.siteIcon) record.releaseIcon=observeSiteIcon(el,()=>{
    if (!enabled || records.get(el)!==record) return
    const icon=simpleSiteIcon(el,true)
    if (!icon) {unregister(record);queueScan();return}
    if(JSON.stringify(icon)!==JSON.stringify(record.siteIcon)){
      record.siteIcon=icon
      sync(record)
    }
  })
  records.set(el, record)
  proxyOrigins.set(host, el)
  if (el.parentElement) trackSearchParent(record, el.parentElement)
  nextTick(()=>{
    updateFieldLabel(record)
    if ((menuLink || nativeSiteTextField(el) || kind==='editable-text') && wasFocused) requestAnimationFrame(()=>{
      if (records.get(el)===record && document.activeElement===el) focusProxy(record)
    })
  })
}
function updateTextValidation(record, target) {
  const source=record.el
  if (!['text','textarea','editable-text','suggestions'].includes(record.kind) || !target.matches('input,textarea')) return
  const authored=source.getAttribute('aria-invalid')
  const nativeInvalid=!!source.validity && !source.validity.valid
  const status=authored==='grammar'||authored==='spelling'?authored:
    authored==='true'||source.classList.contains('is-invalid')||
    (authored!=='false' && nativeInvalid && (record.validationAttempted||source.closest('form.was-validated')))?'true':null
  const set=(name,value)=>{
    if (value===null) {if(target.hasAttribute(name)) target.removeAttribute(name)}
    else if (target.getAttribute(name)!==value) target.setAttribute(name,value)
  }
  set('aria-invalid',status)
  set('aria-required',source.required||source.getAttribute('aria-required')==='true'?'true':null)
  record.host.toggleAttribute('data-wow-field-invalid',status==='true')
  const root=source.getRootNode()
  const descriptions=names=>[...new Set(names.flatMap(name=>(source.getAttribute(name)||'').trim().split(/\s+/)))]
    .map(id=>id&&root.getElementById?.(id)).filter(node=>node&&node!==source)
  const explanation=descriptions(['aria-describedby'])
  const errors=status==='true'?descriptions(['aria-errormessage']):[]
  // Element-reference ARIA is allowed to refer to a node in an ancestor
  // tree. IDs alone on shadow inputs cannot resolve page-level hints.
  const apply=(name,attribute,nodes)=>{
    if (!(name in target)) return false
    if ((target[name]??[]).length!==nodes.length || (target[name]??[]).some((node,i)=>node!==nodes[i])) {
      target[name]=nodes.length?nodes:null
      if (!nodes.length) target.removeAttribute(attribute)
    }
    return nodes.every((node,i)=>target[name]?.[i]===node)
  }
  const described=apply('ariaDescribedByElements','aria-describedby',explanation)
  const errorLinked=apply('ariaErrorMessageElements','aria-errormessage',errors)
  if (described && errorLinked) {record.descriptionFallback?.remove();record.descriptionFallback=null;return}
  const message=trimText([...(described?[]:explanation),...(errorLinked?[]:errors)].map(node=>node.textContent).join(' ')).slice(0,1500)
  if (!message) {
    if (record.descriptionFallback) {record.descriptionFallback.remove();record.descriptionFallback=null;target.removeAttribute('aria-description')}
    return
  }
  // Use a local, referenced element on browsers without element-reference ARIA.
  const fallback=record.descriptionFallback??document.createElement('span')
  if (!record.descriptionFallback) {
    fallback.id='wow-field-description'
    fallback.hidden=true
    record.shadow.append(fallback)
    record.descriptionFallback=fallback
  }
  if (fallback.textContent!==message) fallback.textContent=message
  if (!described) set('aria-describedby',fallback.id)
  else set('aria-description',message)
}
function updateFieldLabel(record) {
  if (!labelShouldSet(record)) return
  const target=record.shadow.querySelector('input,textarea,[role="combobox"],[role="slider"]')
  if (!target) return
  const name=fieldLabel(record.el)
  if (name && name!==target.getAttribute('aria-label')) target.setAttribute('aria-label',name)
  else if (!name && record.label) target.removeAttribute('aria-label')
  const inputMode=record.el.getAttribute('inputmode')
  if (inputMode && ['none','text','decimal','numeric','tel','search','email','url'].includes(inputMode.toLowerCase())) {
    if(target.getAttribute('inputmode')!==inputMode)target.setAttribute('inputmode',inputMode)
  } else if (record.previousInputMode) {
    const scope={url:'url',tel:'tel',email:'email'}[record.el.type] ?? (record.search?'search':'text')
    target.setAttribute('inputmode',scope)
  }
  record.previousInputMode=inputMode
  record.label=name
  updateTextValidation(record,target)
}
function labelShouldSet(record) {
  return ['text','demo-search','editable-text','textarea','suggestions','number','select','range'].includes(record.kind)
}
function unregister(record) {
  const { el, host } = record
  const wasFocused = document.activeElement === host
  record.releaseLabels?.()
  record.releaseIcon?.()
  records.delete(el)
  untrackSearchParent(record)
  el.removeEventListener('focus', record.focus)
  el.removeAttribute(MARK)
  const resetAttr = (name, value) => value === null ? el.removeAttribute(name) : el.setAttribute(name, value)
  if (record.menuLink!=='aria' && el.getAttribute('tabindex') === '-1') resetAttr('tabindex', record.originalTab)
  if (el.getAttribute('aria-hidden') === 'true') resetAttr('aria-hidden', record.originalAria)
  host.remove()
  if (wasFocused && el.isConnected) el.focus({ preventScroll: true })
}
const embeddedSiteFrame = window !== window.top
function scan() {
  if (!enabled) return
  if (!bingPageKind() && theme.value!==siteTheme(themePreference.matches)) colorChanged()
  if (!embeddedSiteFrame) scanSiteAdapters()
  if (!bingPageKind()) siteFieldRoots.sync(el=>ownedDemo() || isGithubQuerySource(el) || isGithubMobileSource(el) ||
    isSiteHeaderSource(el) || !!el.closest('[data-wow-github-original-dialog],[data-wow-github-querybox-source],.site-header'))
  scanTips()
  scanGenericControls()
  demoContent.sync(ownedDemo(),isCompactViewport())
}
function scanSiteAdapters() {
  syncBingPage()
  githubNav.sync(true)
  dashboardMenu.sync(true)
  githubRail.sync(true)
  githubTree.sync(true)
  githubFiles.sync(true)
  githubFooter.sync(true)
  githubCookieDialog.sync(true)
  dashboardTitle.sync(true)
  dashboardSplit.sync(true)
  githubToolbar.sync(true)
  siteMenuTrigger.sync(true)
  learnControls.sync(true)
  learnMenus.sync(true)
  siteHeader.sync(true)
  githubSearch.sync(true)
  githubInfo.sync(true)
  githubLanguages.sync(true)
  githubQuery.sync(true)
  githubType.sync(true)
  githubAvatar.sync(true)
  githubLoading.sync()
  githubGlobal.sync(true)
  githubMobile.sync(true)
  bingSelector.sync(!!bingPageKind())
  bingPager.sync(['results','news'].includes(bingPageKind()))
  bingSurfaces.sync(bingPageKind())
  overviewDecorations.sync(bingPageKind()==='results')
  bingRelated.sync(['results','news'].includes(bingPageKind()))
  bingPaa.sync(bingPageKind()==='results')
  const field = document.querySelector('[data-wow-bing-query] #sb_form_q')
  bingSuggestions.sync(field?.assignedSlot ? field : null)
  bingInlineNews.sync(bingPageKind()==='results')
  syncBingSearch()
}
function scanGenericControls() {
  for (const record of records.values()) {
    if (!record.el.isConnected || !record.host.isConnected || record.el.hidden || preserveSiteControl(record.el) ||
        (record.kind==='link' && siteMenuLink(record.el)!==record.menuLink) || identify(record.el)!==record.kind || (!bingPageKind() && record.el.nextElementSibling!==record.host)) unregister(record)
    else if (!bingPageKind()) updateFieldLabel(record)
  }
  if (!bingPageKind()) {
    // An opened menu needs its rows even when the document's general quota is full.
    for (const link of document.querySelectorAll('[role=menu] a[role=menuitem][href],.dropdown-menu.show a.dropdown-item[href]')) {
      if (records.size>=374) break
      if (siteMenuLink(link)) register(link)
    }
  }
  const page = bingPageKind()
  if (!page) {
    let count = [...records.values()].filter(record=>['text','textarea','editable-text','suggestions','demo-search'].includes(record.kind)).length
    for (const node of document.querySelectorAll(siteTextCandidates)) {
      if (count>=160) break
      if (!nativeSiteTextField(node) && !plainSiteEditor(node) || records.has(node)) continue
      register(node)
      if (records.has(node)) count++
    }
  }
  const selectors=embeddedSiteFrame?'button,input[type=submit],input[type=button],input[type=reset]':page?supportedSelector:supportedSelector+','+extraSiteControls+(ownedDemo()?','+Object.keys(demoStructures).map(id=>'#'+id).join(','):'')
  let remaining=350-[...records.values()].filter(record=>!['text','textarea','editable-text','suggestions','demo-search'].includes(record.kind)).length
  for (const node of document.querySelectorAll(selectors)) {
    if (remaining<=0) break
    if (records.has(node) || !page && nativeSiteTextField(node)) continue
    register(node)
    if (records.has(node)) remaining--
  }
  visible.value = [...records.values()]
  if (!embeddedSiteFrame) scanScrollAreas()
}
function invalid(event) {
  const record = records.get(event.target)
  if (record) {
    record.validationAttempted = true
    updateFieldLabel(record)
    focusProxy(record)
  }
}
function enable() {
  theme.value = bingPageKind() ? bingSiteTheme() : siteTheme(themePreference.matches)
  enabled = true
  writeViewportLayout()
  installFonts()
  const protectedSheet = new CSSStyleSheet()
  protectedSheet.replaceSync('['+MARK+']{opacity:0!important;pointer-events:none!important;transition:none!important;animation:none!important}['+MARK+']:not(['+MEASURE+']){position:absolute!important;width:1px!important;height:1px!important;margin:0!important;padding:0!important;clip-path:inset(50%)!important;overflow:hidden!important;}['+SCROLL_MARK+']{scrollbar-width:none!important;scrollbar-color:transparent transparent!important;}['+SCROLL_MARK+']::-webkit-scrollbar{display:none!important;}' + '['+mirrorMarker+']{visibility:hidden!important;pointer-events:none!important}['+pseudoMarker+'=before]::before,['+pseudoMarker+'=after]::after,['+pseudoMarker+'=both]::before,['+pseudoMarker+'=both]::after{content:none!important;visibility:hidden!important}' + '#catalog-search-form:has(>[data-wow-own-query])>#catalog-search-submit{display:none!important}' + bingScopeCss + bingPagerCss + bingSurfaceCss + newsCss + bingRelatedCss + bingPaaCss + githubNavCss + dashboardMenuCss + dashboardSplitCss + dashboardTitleCss + githubRailCss + githubActivityGraphicCss + githubTreeCss + githubFileCss + githubToolbarCss + siteMenuTriggerCss + learnCss + learnMenuCss + siteHeaderCss + githubSearchCss + githubInfoCss + githubLanguagesCss + githubQueryCss + githubAvatarCss + githubLoadingCss + githubFooterCss + githubCookieDialogCss + githubGlobalCss + inlineNewsCss + readMoreCss + bingFooterCss + bingSuggestionsCss + summaryCopyCss + bingOverviewCss + bingPortraitCss + siteFieldRootCss)
  tipPaintSheet=new CSSStyleSheet()
  tipPaintSheet.replaceSync('['+mirrorMarker+']{visibility:hidden!important;pointer-events:none!important}['+pseudoMarker+'=before]::before,['+pseudoMarker+'=after]::after,['+pseudoMarker+'=both]::before,['+pseudoMarker+'=both]::after{content:none!important;visibility:hidden!important}')
  hiddenSheet = protectedSheet
  bingPaint = new CSSStyleSheet()
  bingPaintText = undefined
  document.adoptedStyleSheets = [...document.adoptedStyleSheets, protectedSheet,bingPaint]
  overlay = makeScope('div')
  overlay.host.setAttribute('data-wow-bridge-overlay', '')
  overlay.host.style.display = 'contents'
  overlay.mount.style.display = 'contents'
  document.body.append(overlay.host)
  anchor = document.createElement('span')
  anchor.hidden = true
  anchor.setAttribute(SHELL, '')
  document.body.append(anchor)
  // Vue portal targets owned by this extension are confined to its own styled shadow tree.
  const renderer = createRenderer({ ...nodeOps, patchProp, querySelector: selector => {
    if (selector === 'body') return overlay.mount
    return overlay.shadow.querySelector(selector)
  } })
  mountApp = renderer.createApp({
    setup: () => () => [
      ...demoContent.render(Teleport),
      ...visible.value.map(r => h(Teleport, { key: r.el, to: r.mount }, [render(r)])),
      bingSelector.render(Teleport),
      bingPager.render(Teleport),
      ...bingSurfaces.render(Teleport),
      ...overviewDecorations.render(Teleport),
      ...bingRelated.render(Teleport),
      ...bingPaa.render(Teleport),
      ...githubNav.render(Teleport),
      dashboardMenu.render(Teleport),
      ...githubRail.render(Teleport),
      ...githubTree.render(Teleport),
      ...githubFiles.render(Teleport),
      ...githubToolbar.render(Teleport),
      ...siteMenuTrigger.render(Teleport),
      ...dashboardSplit.render(Teleport),
      ...dashboardTitle.render(Teleport),
      ...learnControls.render(Teleport),
      learnMenus.render(Teleport),
      ...siteHeader.render(Teleport),
      githubSearch.render(Teleport),
      ...githubInfo.render(Teleport),
      ...githubLanguages.render(Teleport),
      ...githubQuery.render(Teleport),
      githubType.render(Teleport),
      ...githubAvatar.render(Teleport),
      ...githubLoading.render(Teleport),
      ...githubFooter.render(Teleport),
      ...githubCookieDialog.render(Teleport),
      ...githubGlobal.render(Teleport),
      ...githubMobile.render(Teleport),

      ...bingInlineNews.render(Teleport),
      h(Teleport, { to: overlay.mount }, [
        visible.value.some(record => record.kind === 'demo-media') ? h(ToolTipService) : null,
        ...scrollViews.value.map(renderScrollBar),
        tipOpen.value?h(ToolTip, {
          Content: tipGlyph.value || tipRich.value ? undefined : tipText.value, Placement:tipPlacement.value,
          PlacementTarget: tipTarget.value, IsOpen: true, CornerRadius: 4,
        },tipGlyph.value?{default:()=>h('span',{class:'wow-demo-tooltip-content'},[
          h(FontIcon,{Glyph:tipGlyph.value,FontSize:14}),h(TextBlock,{Text:tipText.value,FontSize:12})
        ])}:tipRich.value?{default:()=>h('span',{class:'wow-tooltip-rich'},renderTipMarkup(tipRich.value.body))}:undefined):null,
        textMenu.render(),
        ...pageMenu.render(),
      ]),
    ],
  })
  registerWinUIComponents(mountApp)
  mountApp.provide(xamlThemeKey, theme).provide('winuiTheme', theme)
    .provide(i18nKey,createI18n(document.documentElement.lang || navigator.language))
  mountApp.mount(anchor)
  themePreference.addEventListener('change', colorChanged)
  document.addEventListener('input', reflect, true)
  document.addEventListener('change', reflect, true)
  document.addEventListener('invalid', invalid, true)
  document.addEventListener('load',iconLoaded,true)
  document.addEventListener('reset', queueScan, true)
  window.addEventListener('scroll', scrollSignal, { capture: true, passive: true })
  window.addEventListener('resize', viewportChanged, { passive: true })
  touchInput.addEventListener('change',viewportChanged)
  document.fonts?.addEventListener('loadingdone', queueLayout)
  window.addEventListener('popstate', queueScan)
  window.addEventListener('pageshow', queueScan)
  document.addEventListener('DOMContentLoaded', queueScan)
  window.addEventListener('pointerdown',textMenu.onPointerDown,true)
  window.addEventListener('input',textMenu.onInput,true)
  window.addEventListener('keydown',relayMenuLinkKey,true)
  window.addEventListener('keydown',textMenu.onKeyDown,true)
  window.addEventListener('contextmenu',textMenu.show,true)
  window.addEventListener('click',textMenu.remember,true)
  window.addEventListener('keyup',textMenu.remember,true)
  if (!embeddedSiteFrame) {
    window.addEventListener('contextmenu', showButtonMenu, true)
    window.addEventListener('contextmenu', showPageMenu)
  }
  window.addEventListener('pointerover', queueTip, true)
  window.addEventListener('pointermove',updateTipPointer,true)
  for (const type of ['pointerout','pointercancel']) window.addEventListener(type, leaveTip, true)
  for (const type of ['pointerdown','blur']) window.addEventListener(type, stopHoverTip, true)
  window.addEventListener('scroll',scrollHoverTip,true)
  window.addEventListener('keydown', cancelTipOnEscape, true)
  window.addEventListener('click',overviewInfoInteraction,true)
  window.addEventListener('keydown',overviewInfoInteraction,true)
  if (!embeddedSiteFrame) window.addEventListener('pointerdown', startHold, { passive: true })
  window.addEventListener('pointermove', moveHold, { passive: true })
  for (const type of ['pointerup','pointercancel','scroll','contextmenu']) window.addEventListener(type, cancelHold, { capture: true, passive: true })
  window.addEventListener('click', suppressHeldClick, true)
  observer = new MutationObserver(changes => {
    const siteChanges = changes.filter(change => {
      const target=change.target instanceof Element ? change.target : change.target.parentElement
      if (target?.closest('[' + SHELL + '],[data-wow-bridge-overlay]')) return false
      if (change.type==='childList' && [...change.addedNodes,...change.removedNodes].every(node=>
        node instanceof Element && node.matches('['+SHELL+'],[data-wow-bridge-overlay]'))) return false
      return change.type!=='characterData' || !!target?.closest('option,datalist,[role=tooltip],tool-tip,fluent-tooltip,label,['+MARK+'],#id_d,#id_hbfo,[data-wow-bing-account-flyout-source],'+summaryContainer)
    })
    // Hide newly attached, linked tooltips in this mutation microtask,
    // before the browser paints, rather than in the deferred control scan.
    if (tipPointer && siteChanges.some(change=>change.type!=='attributes' ||
      ['id','role','aria-describedby','title','for','anchor','data-bs-html','data-html','data-popper-placement',...tipPlacementAttrs,...webTips].includes(change.attributeName))) refreshHoverTip()
    if (siteChanges.some(change => change.type!=='attributes' &&
      (change.target.parentElement?.closest('['+MARK+']') || change.target.hasAttribute?.(MARK))) ||
        siteChanges.some(change => change.type === 'attributes' && ['style','class','hidden','data-variant','data-wow-button-variant','aria-multiline'].includes(change.attributeName) &&
      [...records.values()].some(r => change.target.contains(r.el) || nativeSiteTextField(r.el)&&change.target.parentElement===r.el.parentElement)) ||
        siteChanges.some(change=>change.type==='childList' && [...records.values()].some(r=>nativeSiteTextField(r.el)&&change.target===r.el.parentElement))) queueLayout()
    else if (siteChanges.length) queueScan()
  })
  observer.observe(document.documentElement, {attributes:true,attributeFilter:['class','style','data-theme','data-color-mode','data-light-theme','data-dark-theme','data-bs-theme','data-color-scheme','data-appearance']})
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true,
    attributeFilter: ['type','inputmode','role','list','required','pattern','minlength','maxlength','aria-required','aria-invalid','aria-errormessage','popover','aria-autocomplete','aria-owns','id','for','anchor','hidden','inert','slot','disabled','readonly','multiple','autocomplete','data-color-mode','data-bs-theme','data-color-scheme','data-appearance','aria-checked','aria-labelledby','aria-current','aria-selected','target','data-theme','aria-label','aria-expanded','aria-haspopup','value','min','max','low','high','optimum','aria-valuenow','aria-valuemin','aria-valuemax','data-status','data-progress-state','checked','selected','href','download','ping','rel','attributionsrc','referrerpolicy','aria-activedescendant','class','style','title','data-variant','data-wow-button-variant','contenteditable','aria-multiline','aria-readonly','aria-placeholder','data-maxlength','data-bs-html','data-html','data-popper-placement',...tipPlacementAttrs,...webTips,'data-sbtip','data-sbtipx','data-second-sbtipx','aria-hidden','aria-busy','aria-disabled','data-copy-state','aria-controls','aria-describedby','aria-pressed','open','src','srcset'] })
  if (document.head) observer.observe(document.head,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['content','media','name','href','rel','target','disabled']})
  poll = setInterval(() => {
    if (document.hidden) return
    refreshHoverTip()
    bingQuery.refresh()
    for (const r of records.values()) {
      const next = nativeSnapshot(r.el, r.kind)
      if (r.snapshot !== next) { r.snapshot = next; sync(r) }
    }
  }, 200)
  scan()
}
function iconLoaded(event) {
  if (event.target.matches?.('link[rel=stylesheet]')) queueScan()
  if (bingPageKind() && event.target.matches?.('.wr_fav img,.sb_tween_favicon img')) queueScan()
}
function queueScan() {
  if (!enabled || scanFrame || layoutFrame) return
  // Coalesce updates in the next frame; new mutations must not push it back.
  scanFrame = requestAnimationFrame(() => {
    scanFrame = 0
    scan()
  })
}
function disable() {
  enabled = false
  delete document.documentElement.dataset.wowViewportLayout
  document.documentElement.removeAttribute('data-wow-bing-near-end')
  observer?.disconnect()
  if (scanFrame) cancelAnimationFrame(scanFrame)
  scanFrame = 0
  clearInterval(poll)
  themePreference.removeEventListener('change', colorChanged)
  document.removeEventListener('input', reflect, true)
  document.removeEventListener('change', reflect, true)
  document.removeEventListener('invalid', invalid, true)
  document.removeEventListener('load',iconLoaded,true)
  document.removeEventListener('reset', queueScan, true)
  window.removeEventListener('scroll', scrollSignal, true)
  window.removeEventListener('resize', viewportChanged)
  touchInput.removeEventListener('change',viewportChanged)
  document.fonts?.removeEventListener('loadingdone', queueLayout)
  window.removeEventListener('popstate', queueScan)
  window.removeEventListener('pageshow', queueScan)
  document.removeEventListener('DOMContentLoaded', queueScan)
  window.removeEventListener('pointerdown',textMenu.onPointerDown,true)
  window.removeEventListener('input',textMenu.onInput,true)
  window.removeEventListener('keydown',relayMenuLinkKey,true)
  window.removeEventListener('keydown',textMenu.onKeyDown,true)
  window.removeEventListener('contextmenu',textMenu.show,true)
  window.removeEventListener('click',textMenu.remember,true)
  window.removeEventListener('keyup',textMenu.remember,true)
  textMenu.reset()
  window.removeEventListener('contextmenu', showButtonMenu, true)
  window.removeEventListener('contextmenu', showPageMenu)
  window.removeEventListener('pointerover', queueTip, true)
  window.removeEventListener('pointermove',updateTipPointer,true)
  for (const type of ['pointerout','pointercancel']) window.removeEventListener(type, leaveTip, true)
  for (const type of ['pointerdown','blur']) window.removeEventListener(type, stopHoverTip, true)
  window.removeEventListener('scroll',scrollHoverTip,true)
  window.removeEventListener('keydown', cancelTipOnEscape, true)
  window.removeEventListener('click',overviewInfoInteraction,true)
  window.removeEventListener('keydown',overviewInfoInteraction,true)
  openedOverviewInfo?.removeAttribute('data-wow-overview-info-open')
  openedOverviewInfo=undefined
  stopHoverTip()
  for (const root of tipRoots) root.adoptedStyleSheets=root.adoptedStyleSheets.filter(sheet=>sheet!==tipPaintSheet)
  tipRoots.clear()
  suppressedTipTarget=undefined
  for (const [el,tip] of attributeTips) restoreTip(el,tip)
  attributeTips.clear()
  window.removeEventListener('pointerdown', startHold)
  window.removeEventListener('pointermove', moveHold)
  for (const type of ['pointerup','pointercancel','scroll','contextmenu']) window.removeEventListener(type, cancelHold, true)
  window.removeEventListener('click', suppressHeldClick, true)
  cancelHold()
  heldClick = undefined
  pageMenu.reset()
  if (layoutFrame) cancelAnimationFrame(layoutFrame)
  layoutFrame = 0
  if (scrollFrame) cancelAnimationFrame(scrollFrame)
  scrollFrame = 0
  for (const el of scrollRecords.keys()) el.removeAttribute(SCROLL_MARK)
  scrollRecords.clear()
  scrollViews.value = []
  if (location.protocol !== 'chrome-extension:') removeFonts()
  bingSuggestions.reset()
  bingQuery.reset()
  siteFieldRoots.reset()
  mountApp?.unmount()
  demoContent.reset()
  for (const record of [...records.values()]) unregister(record)
  visible.value = []
  anchor?.remove()
  overlay?.host.remove()
  bingRow?.removeAttribute(BING_ROW)
  bingRow = undefined
  document.documentElement.removeAttribute(BING_PAGE)
  bingSelector.reset()
  bingPager.reset()
  bingRelated.reset()
  bingPaa.reset()
  githubNav.reset()
  dashboardMenu.reset()
  githubRail.reset()
  githubTree.reset()
  githubFiles.reset()
  githubToolbar.reset()
  siteMenuTrigger.reset()
  dashboardSplit.reset()
  dashboardTitle.reset()
  learnControls.reset()
  learnMenus.reset()
  siteHeader.reset()
  githubSearch.reset()
  githubInfo.reset()
  githubLanguages.reset()
  githubQuery.reset()
  githubType.reset()
  githubAvatar.reset()
  githubLoading.reset()
  githubFooter.reset()
  githubCookieDialog.reset()
  githubGlobal.reset()
  githubMobile.reset()
  bingInlineNews.reset()
  bingSurfaces.reset()
  overviewDecorations.sync(false)
  document.adoptedStyleSheets = document.adoptedStyleSheets.filter(sheet => ![hiddenSheet,bingPaint].includes(sheet))
}
function getStatus() {
  const bing = bingSurfaces.current.value.length + bingRelated.current.value.length + bingPaa.current.value.length + bingInlineNews.current.value.length + Number(!!bingSelector.current.value) + Number(!!bingPager.current.value) + Number(!!document.querySelector('[data-wow-bing-query]'))
  return { enabled, layout:viewportLayout(), count: records.size + siteFieldRoots.count() + bing + githubNav.current.value.length + githubRail.current.value.length + githubFiles.current.value.length + githubToolbar.current.value.length + siteMenuTrigger.current.value.length + learnControls.current.value.length + siteHeader.current.value.length + githubInfo.current.value.length }
}
function toggle() {
  if (enabled) disable()
  else {
    try { enable() } catch (error) { disable(); throw error }
  }
  return getStatus()
}

function extensionUI(isDemo) {
  if (supportsSiteTextScale(window,true)) createSiteTextScale().set(true)
  installFonts()
  const { shadow, mount } = makeScope('div')
  const host = document.querySelector('#app')
  host.replaceChildren(shadow.host)
  if (!isDemo) {
    document.body.style.cssText = 'margin:0;inline-size:365px;max-inline-size:100vw;color-scheme:light dark;text-size-adjust:100%;-webkit-text-size-adjust:100%'
  }
  themePreference.addEventListener('change', () => {
    theme.value = themePreference.matches ? 'dark' : 'light'
    mount.className = 'wow-bridge-scope ' + className()
  })
  const app = createApp({
    setup() {
      const status = ref(null)
      const compact=ref(isCompactViewport())
      if (isDemo) {
        const updateDemoLayout=()=>{
          compact.value=isCompactViewport()
          shadow.host.toggleAttribute('data-wow-demo-ui-mobile',compact.value)
          document.getElementById('demo-catalog').dataset.wowDemoLayout=viewportLayout()
        }
        updateDemoLayout()
        compactWidth.addEventListener('change',updateDemoLayout)
        touchInput.addEventListener('change',updateDemoLayout)
      }
      const toggleRevision=ref(0)
      const working = ref(false)
      const message = ref('')
      async function sendToCurrentPage(type, desired) {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        if (tab?.id == null) throw Error('No active tab')
        const result = await chrome.tabs.sendMessage(tab.id, { from: 'wow-controls', type, desired })
        if (!result || result.error) throw Error('Page bridge unavailable')
        return result
      }
      function setUnavailable() {
        message.value = zh ? '刷新普通网页后即可自动替换。浏览器设置页和扩展商店不能修改。' :
          'Reload a regular web page to apply automatically. Browser settings and extension stores cannot be modified.'
      }
      async function refresh() {
        if (isDemo) { status.value = getStatus(); return }
        try { status.value = await sendToCurrentPage('status') } catch { setUnavailable() }
      }
      async function action(desired) {
        if (working.value || !status.value) return
        working.value = true
        message.value = ''
        try {
          // PUA glyphs have no ordinary-font fallback. Wait for the bundled
          // Gallery face before replacing the demo, including on a cold load.
          if (isDemo && desired) {
            installFonts()
            await Promise.all([...fontFaces].map(font=>font.load()))
          }
          status.value = isDemo ? toggle() : await sendToCurrentPage('set-site-enabled',desired)
        } catch {
          toggleRevision.value++
          setUnavailable()
        } finally { working.value = false }
      }
      onMounted(refresh)
      return () => {
        const intro = () => [
        h(TextBlock, { class:'wow-panel-title', Text:'WinUI on Web', ...(isDemo ? {FontSize:22} : {}), FontWeight:'SemiBold', TextWrapping:'Wrap' }),
        h(TextBlock, { Text:isDemo ? (zh?'切换开关，在同一页对照原生 HTML 和 WinUI 控件。':'Use the switch to compare native HTML and WinUI controls.') : zh ? '普通网页默认自动替换，可按网站关闭。' : 'Replacement is automatic. You can turn it off per website.', TextWrapping:'Wrap' }),
        ]
        const actions = () => [
        status.value?.nativeWinUI ? h(TextBlock,{Text:zh ? '此页已使用 WinUI on Web，扩展不重复替换。' :
          'This page already uses WinUI on Web. Replacement is skipped.',TextWrapping:'Wrap'}) :
        h(ToggleSwitch, { Header:zh?'在此网站替换控件':'Replace controls on this site',
          OnContent:zh?'开启':'On',OffContent:zh?'关闭':'Off',
          IsOn:status.value?.enabled===true,IsEnabled:!working.value && !!status.value,
          key:toggleRevision.value,onToggled:({IsOn})=>action(IsOn) }),

        isDemo || status.value?.enabled ? h(TextBlock, { Text: (zh ? '已替换：' : 'Replaced: ') + (status.value?.enabled ? status.value.count : 0) }) : null,
        message.value ? h(TextBlock, { Text: message.value, TextWrapping:'Wrap' }) : null,
        ...(!isDemo?mappings:[]).map(([type,component]) => h(TextBlock,{class:'mapping-row',Text:type+' → '+component,TextWrapping:'Wrap'})),
        !isDemo ? h(Button,{Style:'AccentButtonStyle',FontSize:'var(--winui-font-Body-size,14px)',Content:zh?'打开示例页':'Open test page',
          onClick:()=>{void chrome.tabs.create({url:chrome.runtime.getURL('demo.html')}).catch(setUnavailable)}}) : null,
        ]
        return isDemo ? renderDemoHeader({intro,actions,compact:compact.value}) :
          h(StackPanel, { class:'wow-action-panel', Spacing:9 }, {default:()=>[...intro(),...actions()]})
      }
    },
  })
  // Full package is installed and registered inside the extension, not inside a site's global Vue app.
  registerWinUIComponents(app)
  app.provide(xamlThemeKey, theme).provide('winuiTheme', theme).mount(mount)
}

// document_start can run before the parser creates either mount point.
function whenPageMountable(callback) {
  if (document.head && document.body) { callback(); return }
  const waiting = new MutationObserver(() => {
    if (!document.head || !document.body) return
    waiting.disconnect()
    callback()
  })
  waiting.observe(document, { childList:true, subtree:true })
}

function startAutomaticReplacement() {
  const setting = 'wow-disabled:' + location.origin
  const scaling = supportsSiteTextScale() ? createSiteTextScale() : null
  let knownPreference = null
  let mountable = false
  let nativeWinUI = watchNativeWinUI(document, () => {
    nativeWinUI = true
    if (mountable) applyPreference(true)
  })
  whenPageMountable(() => {
    mountable = true
    if (knownPreference !== null) applyPreference(knownPreference)
  })
  function readStatus() {
    return { ...getStatus(), nativeWinUI, scaleAvailable: !nativeWinUI && !!scaling && !scaling.siteManaged, scaleActive: !!scaling?.active }
  }
  function applyPreference(disabled) {
    disabled ||= nativeWinUI
    scaling?.set(!disabled)
    if (disabled && enabled) disable()
    if (!disabled && !enabled) toggle()
    return readStatus()
  }
  async function configureSite() {
    const preferences = await chrome.storage.local.get(setting)
    knownPreference = preferences[setting] === true
    return mountable ? applyPreference(knownPreference) : readStatus()
  }
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local' || !Object.hasOwn(changes, setting)) return
    void configureSite().catch(() => {})
  })
  chrome.runtime.onMessage.addListener((message, sender, respond) => {
    if (sender.id !== chrome.runtime.id || message?.from !== 'wow-controls') return false
    if (message.type === 'status') { respond(readStatus()); return false }
    if (message.type!=='set-site-enabled' || typeof message.desired!=='boolean') return false
    if (nativeWinUI) { respond(readStatus()); return false }
    ;(async () => {
      if (message.desired) await chrome.storage.local.remove(setting)
      else await chrome.storage.local.set({ [setting]: true })
      respond(await configureSite())
    })().catch(() => respond({ error: true }))
    return true
  })
  void configureSite().catch(() => {})
}
function startEmbeddedReplacement() {
  const owner = window.parent.document
  const frame = window.frameElement
  let nativeWinUI = false
  const syncParent = () => {
    // Use the top document's actual status. No runtime reply from frames and
    // no separate preference or scaling that could conflict with the popup.
    const active = !!document.body && !nativeWinUI && frame.isConnected && !frame.hasAttribute('sandbox') &&
      !!owner.body?.querySelector(':scope > [data-wow-bridge-overlay]')
    if (active !== enabled) toggle()
  }
  nativeWinUI = watchNativeWinUI(document, () => { nativeWinUI = true; syncParent() })
  const observer = new MutationObserver(syncParent)
  const observeParent = () => {
    if (owner.body) observer.observe(owner.body,{childList:true})
    observer.observe(frame,{attributes:true,attributeFilter:['sandbox']})
    syncParent()
  }
  window.addEventListener('pagehide',()=>observer.disconnect())
  window.addEventListener('pageshow',event=>{ if (event.persisted) observeParent() })
  observeParent()
  whenPageMountable(syncParent)
}
if (!globalThis[KEY]) {
  globalThis[KEY] = { toggle, status: getStatus }
  if (location.protocol === 'chrome-extension:' && document.body.dataset.wowReplacerView) {
    extensionUI(document.body.dataset.wowReplacerView === 'demo')
  } else if (globalThis.chrome?.runtime?.id && globalThis.chrome?.storage?.local &&
      /^https?:$/.test(location.protocol)) {
    if (embeddedSiteFrame) startEmbeddedReplacement()
    else startAutomaticReplacement()
  }
}
