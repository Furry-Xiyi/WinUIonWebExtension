export const bingFooterCss = `
/* The original footer is fixed-height and floats its children. Converted
   controls need real row height and space to wrap as labels get longer. */
[data-wow-bing-page]:not([data-wow-bing-page=home]) #b_footer:has(>#b_footerItems) {
  position:static !important;
  float:none !important;
  box-sizing:border-box;
  clear:both;
}
[data-wow-bing-page]:not([data-wow-bing-page=home]) #b_footer > #b_footerItems {
  height:auto !important;
  max-height:none !important;
  min-width:0;
  box-sizing:border-box;
  content-visibility:visible !important;
  contain-intrinsic-size:none !important;
  overflow:visible !important;
  line-height:normal;
  padding-inline:clamp(8px,3vw,24px);
}
[data-wow-bing-page]:not([data-wow-bing-page=home]) #b_footerItems > ul {
  display:flex !important;
  align-items:center;
  justify-content:flex-end;
  flex-wrap:wrap;
  gap:3px 12px;
  min-width:0;
  padding:0;
  margin:0;
}
[data-wow-bing-page]:not([data-wow-bing-page=home]) #b_footerItems > ul > li {
  float:none !important;
  display:flex !important;
  align-items:center;
  height:auto !important;
  min-width:0;
  max-width:100%;
  margin:0;
}
[data-wow-bing-page]:not([data-wow-bing-page=home]) #b_footerItems > ul > br {
  flex:0 0 100%;
  height:0;
  margin:0;
}
[data-wow-bing-page]:not([data-wow-bing-page=home]) #b_footerItems > ul > li > :is(a,[data-wow-bing-link=nav]) {
  float:none !important;
  display:inline-block !important;
  margin:0 !important;
  width:auto !important;
  height:auto !important;
  min-width:0 !important;
  max-width:100% !important;
  white-space:normal;
  overflow-wrap:anywhere;
}
`

export const bingFooterShadowCss = `
:host([data-wow-bing-link=nav]) .wow-bridge-scope>.win-hyperlink-button {
  width:auto !important;
  height:auto !important;
  min-height:28px !important;
  max-width:100% !important;
  padding:0 !important;
  white-space:normal;
  text-align:start;
}
:host([data-wow-bing-link=nav]) :is(.win-hyperlink-content-presenter,.win-button-default-text) {
  min-width:0;
  max-width:100%;
  white-space:normal;
  overflow-wrap:anywhere;
}
`
