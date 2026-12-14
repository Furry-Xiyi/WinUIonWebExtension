// Paint both halves once with the same brushes as the equivalent WinUI Button.
const variants={standard:'Button',accent:'AccentButton',subtle:'SubtleButton',custom:'Button'}
const brushCss=Object.entries(variants).map(([kind,prefix])=>{
  const names=['Background','Foreground','BorderBrush']
  const suffixes=['','PointerOver','Pressed','Disabled']
  return '[data-wow-split-palette='+kind+']{'+names.flatMap(name=>suffixes.map(suffix=>
    '--wow-split-'+name+suffix+':var(--'+prefix+name+suffix+');'
  )).join('')+'}'
}).join('')

export const splitButtonPaletteCss=brushCss+`
[data-wow-split-palette=custom] {
  --wow-split-Background:var(--wow-custom-fill);
  --wow-split-BackgroundPointerOver:color-mix(in srgb,var(--wow-custom-fill) 88%,var(--wow-custom-text));
  --wow-split-BackgroundPressed:color-mix(in srgb,var(--wow-custom-fill) 80%,var(--wow-custom-text));
  --wow-split-Foreground:var(--wow-custom-text);
  --wow-split-ForegroundPointerOver:var(--wow-custom-text);
  --wow-split-ForegroundPressed:var(--wow-custom-text)
}
[data-wow-split-palette] {
  --wow-split-fill:var(--wow-split-Background);
  --wow-split-text:var(--wow-split-Foreground);
  --wow-split-border:var(--wow-split-BorderBrush);
  --wow-split-top:var(--ButtonControlElevationBorderBrushTop,var(--ControlStrokeColorDefaultBrush));
  --wow-split-bottom:var(--ButtonControlElevationBorderBrushBottom,var(--ControlStrokeColorDefaultBrush));
  --wow-split-side:var(--ButtonControlElevationBorderBrushSide,var(--ControlStrokeColorDefaultBrush))
}
[data-wow-split-palette=accent] {
  --wow-split-top:var(--ButtonAccentControlElevationBorderBrushTop,var(--AccentButtonBorderBrushDefault,var(--ControlStrokeColorOnAccentDefaultBrush)));
  --wow-split-bottom:var(--ButtonAccentControlElevationBorderBrushBottom,var(--AccentButtonBorderBrushDefaultBottom,var(--ControlStrokeColorOnAccentSecondaryBrush)));
  --wow-split-side:var(--ButtonAccentControlElevationBorderBrushSide,var(--ControlStrokeColorOnAccentDefaultBrush))
}
[data-wow-split-palette=subtle] {--wow-split-top:var(--wow-split-border);--wow-split-bottom:var(--wow-split-border);--wow-split-side:var(--wow-split-border)}
[data-wow-split-palette]:has(> .win-split-button:hover) {
  --wow-split-fill:var(--wow-split-BackgroundPointerOver);
  --wow-split-text:var(--wow-split-ForegroundPointerOver);
  --wow-split-border:var(--wow-split-BorderBrushPointerOver)
}
[data-wow-split-palette]:has(> .win-split-button:is(:active,.keyboard-pressed)) {
  --wow-split-fill:var(--wow-split-BackgroundPressed);
  --wow-split-text:var(--wow-split-ForegroundPressed);
  --wow-split-border:var(--wow-split-BorderBrushPressed);
  --wow-split-top:var(--wow-split-border);--wow-split-bottom:var(--wow-split-border);--wow-split-side:var(--wow-split-border)
}
[data-wow-split-palette]:has(> .win-split-button.is-disabled) {
  --wow-split-fill:var(--wow-split-BackgroundDisabled);
  --wow-split-text:var(--wow-split-ForegroundDisabled);
  --wow-split-border:var(--wow-split-BorderBrushDisabled);
  --wow-split-top:var(--wow-split-border);--wow-split-bottom:var(--wow-split-border);--wow-split-side:var(--wow-split-border)
}
[data-wow-split-palette] > .win-split-button {
  --SplitButtonVisualBackground:var(--wow-split-fill)!important;
  --SplitButtonVisualForeground:var(--wow-split-text)!important;
  --SplitButtonVisualBorderSide:var(--wow-split-side)!important;
  --SplitButtonVisualBorderTop:var(--wow-split-top)!important;
  --SplitButtonVisualBorderBottom:var(--wow-split-bottom)!important
}
[data-wow-split-palette=accent] > .win-split-button {--SplitButtonFillClip:border-box!important}
[data-wow-split-palette] > .win-split-button :is(.win-split-main-button,.win-split-secondary-button),
[data-wow-split-palette] > .wow-dashboard-split-secondary {color:var(--wow-split-text)!important}
[data-wow-split-palette] > .win-split-button .win-split-divider {background:var(--wow-split-side)!important}
`
