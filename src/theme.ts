// Colours, sizes and fonts for the whole demo. Look #1 ("Clean") from the
// big-tiles options Madison picked on 2026-12-20: white background, slate
// borders, one strong blue for the main button, Atkinson Hyperlegible.
export const C = {
  bg: '#FFFFFF',
  ink: '#0F172A', // main text
  soft: '#334155', // second-line text
  line: '#64748B', // button borders
  faint: '#94A3B8', // quiet borders
  wash: '#F1F5F9', // light fill
  blue: '#0A4FA3', // main button + inspection phase
  blueWash: '#E8F0FB',
  orange: '#B84A06', // replacement phase (tentative)
  orangeWash: '#FDEDE3',
  red: '#9B1C1C', // status: needs attention
  redWash: '#FEE2E2',
  green: '#166534', // status: done
  greenWash: '#DCFCE7',
  amber: '#92400E', // status: near a limit
  amberWash: '#FEF3C7',
  focus: '#F59E0B',
};

// Text styles. Sizes are big on purpose: gloves, sun, tired eyes.
export const F = {
  reg: 'AtkinsonHyperlegible_400Regular',
  bold: 'AtkinsonHyperlegible_700Bold',
};

export const S = {
  tap: 64, // smallest button height
  radius: 14,
  pad: 16,
  gap: 12,
};
