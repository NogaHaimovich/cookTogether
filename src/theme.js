// Cook Together — color palette + shared style atoms
// Note: oklch colors from the new web prototype are converted to hex
// equivalents because React Native's color parser does not support oklch().

export const C = {
  // Core surfaces
  cream:     '#f0f5fa',  // soft cool off-white (was warm cream)
  warmWhite: '#e8f0f8',  // input / muted surface
  parchment: '#d6e4f0',  // chip / inactive tab background
  appBg:     '#e8f2fc',  // dashboard + book detail page background

  // Brand accent (was warm terracotta, now cool blue)
  terra:     '#2168ce',  // accent (was oklch(0.52 0.18 240))
  terraDeep: '#0e4f9e',  // pressed / deep accent (was oklch(0.42 0.18 240))

  // Text
  espresso:  '#0f1f35',  // primary text + dark hero
  brown:     '#2c4a6e',  // secondary text
  muted:     '#6a8aaa',  // tertiary / placeholder

  // Status colors
  green:     '#3d9961',  // success / online indicator
  border:    'rgba(30,70,130,0.12)',
  card:      '#fafdff',  // card surface (≈ rgba(240,247,255,0.97))
  wa:        '#25D366',  // WhatsApp green

  // Tinted blocks (kept under their old keys for backward compatibility,
  // but the values are now the new design's blue family)
  bookOrange:  '#a8c4f0',  // light-blue book tile
  bookGreen:   '#a8d4e8',  // teal-blue book tile
  bookYellow:  '#a8c0db',  // soft blue book tile
  heroOrange:  '#7aa3d4',  // recipe screen hero (medium blue)
  heroSoft:    '#92b5db',  // recipe card image strip
  successBg:   '#dce8f3',  // info / success card background (now blue)
  successText: '#1a4a7a',  // text color on the info card
  highlightBg: '#bcd2eb',  // selected book card background
  savedBg:     '#a3c2ed',  // "saved" pill background
  onlineDot:   '#3a9059',  // status dot on avatars
};

export const F = {
  serif: 'Georgia',         // stand-in for Playfair Display
  sans:  'System',          // stand-in for DM Sans
};
