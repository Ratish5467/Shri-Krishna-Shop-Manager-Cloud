import {StyleSheet} from 'react-native';
import {T, shadowSm, shadowMd, shadowBrand, shadowUp} from './theme';

// Digital Munim: warm white surfaces, logo crimson for actions, logo green for success/growth.
const s = StyleSheet.create({
  // ---------- Layout ----------
  // column-reverse puts the tab bar (first child in JSX) at the BOTTOM of the screen.
  safe: {flex: 1, backgroundColor: T.bg, flexDirection: 'column-reverse'},
  header: {paddingHorizontal: 22, paddingTop: 34, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: T.bg},
  brand: {fontSize: 11, fontWeight: '800', letterSpacing: 1.6, color: T.primary},
  brandHeader: {flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, marginBottom: 18, backgroundColor: T.surface, borderRadius: 20, borderWidth: 1, borderColor: T.border, ...shadowSm},
  brandLogo: {width: 54, height: 54, borderRadius: 14, backgroundColor: T.surface},
  brandTitle: {fontSize: 20, fontWeight: '900', color: T.primary, letterSpacing: -0.4},
  brandTagline: {fontSize: 11, fontWeight: '700', color: T.green, marginTop: 3},
  splashScreen: {flex: 1, backgroundColor: T.header, alignItems: 'center', justifyContent: 'center'},
  splashAnimation: {width: '100%', height: '100%'},
  title: {fontSize: 28, fontWeight: '800', color: T.text, marginTop: 6, letterSpacing: -0.8},
  online: {fontSize: 10, color: T.green, fontWeight: '800', backgroundColor: T.greenSoft, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, overflow: 'hidden'},

  // ---------- Bottom tab bar ----------
  nav: {minHeight: 78, maxHeight: 86, flexGrow: 0, backgroundColor: T.surface, borderTopLeftRadius: 26, borderTopRightRadius: 26, borderTopWidth: 1, borderColor: T.border, ...shadowUp},
  navInner: {paddingHorizontal: 12, paddingTop: 10, paddingBottom: 14, gap: 6, alignItems: 'center'},
  navBtn: {minWidth: 56, minHeight: 54, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 18, backgroundColor: 'transparent', alignItems: 'center', justifyContent: 'center'},
  navActive: {backgroundColor: T.primary, ...shadowBrand},
  navText: {fontSize: 23, fontWeight: '700', color: T.textMuted, textAlign: 'center'},
  navTextActive: {color: '#FFFFFF', fontWeight: '900'},
  content: {paddingHorizontal: 18, paddingTop: 20, paddingBottom: 56},

  // ---------- Typography ----------
  h1: {fontSize: 24, fontWeight: '800', color: T.text, letterSpacing: -0.5},
  muted: {fontSize: 13, color: T.textMuted, marginTop: 5, lineHeight: 19},
  section: {fontSize: 16, fontWeight: '800', color: T.text, marginTop: 28, marginBottom: 12, letterSpacing: -0.2, borderLeftWidth: 4, borderLeftColor: T.primary, paddingLeft: 10},

  // ---------- Dashboard ----------
  grid: {flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 16},
  metric: {width: '48%', flexGrow: 1, minHeight: 98, backgroundColor: T.surface, borderRadius: 18, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 14, borderWidth: 1, borderColor: T.border, borderTopWidth: 3, borderTopColor: T.greenLogo, justifyContent: 'space-between', ...shadowSm},
  metricLabel: {fontSize: 12, color: T.textMuted, fontWeight: '600'},
  metricValue: {fontSize: 21, fontWeight: '800', color: T.text, marginTop: 10, letterSpacing: -0.4},
  action: {width: '48%', flexGrow: 1, minHeight: 58, backgroundColor: T.primarySoft, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 15, justifyContent: 'center', borderWidth: 1, borderColor: T.primaryLine},
  actionText: {fontSize: 13.5, fontWeight: '800', color: T.primaryDark},

  // ---------- Headers, buttons, cards ----------
  headRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 10},
  btn: {backgroundColor: T.primary, paddingHorizontal: 18, paddingVertical: 13, borderRadius: 14, alignSelf: 'flex-start', marginVertical: 8, ...shadowBrand},
  btnText: {fontSize: 13, fontWeight: '800', color: '#FFFFFF'},
  card: {backgroundColor: T.surface, padding: 16, borderRadius: 18, marginBottom: 12, borderWidth: 1, borderColor: T.border, ...shadowSm},
  cardTitle: {fontSize: 15, fontWeight: '800', color: T.text, letterSpacing: -0.2},
  link: {fontSize: 12.5, fontWeight: '800', color: T.primary},
  stats: {flexDirection: 'row', gap: 8, marginTop: 14, marginBottom: 12, padding: 12, backgroundColor: T.tint, borderRadius: 12, borderWidth: 1, borderColor: T.border},
  statValue: {fontSize: 13, fontWeight: '800', color: T.text, marginTop: 6},

  // ---------- Status pills ----------
  pill: {alignSelf: 'flex-start', overflow: 'hidden', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6, fontSize: 10.5, fontWeight: '800'},
  warn: {backgroundColor: T.orangeSoft, color: T.orange},
  ok: {backgroundColor: T.greenSoft, color: T.green},

  // ---------- List rows ----------
  rowItem: {backgroundColor: T.surface, padding: 14, borderRadius: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: T.border, ...shadowSm},
  rowRight: {fontSize: 15, fontWeight: '800', color: T.text, letterSpacing: -0.2},

  // ---------- Modal / forms ----------
  modal: {flex: 1, backgroundColor: T.bg},
  modalHead: {height: 64, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: T.surface, borderBottomWidth: 1, borderBottomColor: T.border, ...shadowSm},
  modalTitle: {fontSize: 17, fontWeight: '800', color: T.text},
  form: {padding: 18, paddingTop: 22, paddingBottom: 50},
  field: {marginBottom: 14},
  label: {fontSize: 12.5, fontWeight: '700', color: T.textMid, marginBottom: 7},
  input: {backgroundColor: T.surface, borderWidth: 1.5, borderColor: T.borderStrong, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 13, fontSize: 15, color: T.text},

  // ---------- Choices & chips ----------
  row: {flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginVertical: 10},
  choice: {paddingHorizontal: 18, paddingVertical: 11, borderRadius: 20, backgroundColor: T.surface, borderWidth: 1.5, borderColor: T.borderStrong},
  choiceOn: {backgroundColor: T.primary, borderColor: T.primary},
  choiceText: {fontSize: 12.5, fontWeight: '700', color: T.textMid},
  choiceTextOn: {color: '#FFFFFF'},
  chips: {flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 10},
  chip: {paddingHorizontal: 14, paddingVertical: 9, borderRadius: 20, backgroundColor: T.surface, borderWidth: 1.5, borderColor: T.borderStrong},
  chipOn: {backgroundColor: T.primary, borderColor: T.primary},
  chipText: {fontSize: 12.5, fontWeight: '700', color: T.textMid},
  chipTextOn: {color: '#FFFFFF'},

  // ---------- Save / destructive ----------
  save: {backgroundColor: T.primary, padding: 17, borderRadius: 16, alignItems: 'center', marginTop: 18, ...shadowBrand},
  saveText: {fontSize: 15, fontWeight: '800', color: '#FFFFFF'},
  remove: {alignItems: 'center', padding: 16},
  removeText: {fontSize: 12, fontWeight: '800', color: T.red},
  iconAction: {minWidth: 36, height: 36, borderRadius: 11, backgroundColor: T.redSoft, alignItems: 'center', justifyContent: 'center', marginLeft: 6},
  iconActionText: {fontSize: 16, color: T.red, fontWeight: '800'},

  // ---------- Dropdown ----------
  dropdown: {borderWidth: 1, borderColor: T.borderStrong, borderRadius: 16, marginTop: 8, backgroundColor: T.surface, maxHeight: 240, overflow: 'hidden', ...shadowMd},
  dropdownItem: {padding: 14, borderBottomWidth: 1, borderBottomColor: T.border},
});

export default s;
