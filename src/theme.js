// Design tokens – "Digital Munim" brand (colours taken from the logo). Styling only, no app logic.
export const T = {
  header: '#8E0929',        // same maroon as the splash screen / launcher icon
  bg: '#F8F4F3',
  surface: '#FFFFFF',
  tint: '#FAF3F4',
  border: '#EFE4E5',
  borderStrong: '#DCC9CC',
  primary: '#A51030',       // logo crimson
  primaryDark: '#78061D',
  primarySoft: '#FBEAED',
  primaryLine: '#F0C9D1',
  text: '#20252B',
  textMid: '#4B5258',
  textMuted: '#7A6F72',
  green: '#2E7D3C',         // readable green for text
  greenLogo: '#408848',     // logo green for fills / accents
  greenSoft: '#E4F2E6',
  orange: '#B86400', orangeSoft: '#FFF0D9',
  red: '#C62828', redSoft: '#FDEAEA',
  shadow: '#4A0A18',
};
export const shadowSm = {shadowColor: T.shadow, shadowOpacity: 0.07, shadowRadius: 10, shadowOffset: {width: 0, height: 3}, elevation: 2};
export const shadowMd = {shadowColor: T.shadow, shadowOpacity: 0.16, shadowRadius: 24, shadowOffset: {width: 0, height: 12}, elevation: 8};
export const shadowBrand = {shadowColor: T.primary, shadowOpacity: 0.32, shadowRadius: 12, shadowOffset: {width: 0, height: 6}, elevation: 5};
export const shadowUp = {shadowColor: T.shadow, shadowOpacity: 0.12, shadowRadius: 16, shadowOffset: {width: 0, height: -6}, elevation: 14};
