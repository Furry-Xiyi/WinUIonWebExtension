export function bingButtonStyle(element) {
  const {backgroundColor, backgroundImage} = getComputedStyle(element)
  const clear = backgroundColor === 'transparent' ||
    /^rgba\([^,]+,[^,]+,[^,]+,\s*0(?:\.0+)?\)$/.test(backgroundColor) ||
    /\/\s*0(?:\.0+)?%?\)$/.test(backgroundColor)
  return clear && backgroundImage === 'none' ? 'SubtleButtonStyle' : 'DefaultButtonStyle'
}
