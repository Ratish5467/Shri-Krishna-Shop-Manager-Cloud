import {StyleSheet, Platform, StatusBar} from 'react-native';
import {T, shadowSm, shadowMd, shadowBrand} from './theme';

const C = T.primary;
// Android draws the app under the status bar (battery / network), so push the bar below it.
const TOP = Platform.OS === 'ios' ? 10 : (StatusBar.currentHeight || 28) + 14;

const st = StyleSheet.create({
  // ---------- Login / setup screens ----------
  page: {flex: 1, backgroundColor: T.bg},
  wrap: {padding: 24, paddingTop: 54, flexGrow: 1, justifyContent: 'center'},
  brand: {fontSize: 11, fontWeight: '800', letterSpacing: 2.2, color: C},
  title: {fontSize: 32, fontWeight: '800', color: T.text, marginTop: 8, letterSpacing: -0.9},
  sub: {fontSize: 14.5, color: T.textMuted, marginTop: 8, marginBottom: 22, lineHeight: 21},
  card: {backgroundColor: T.surface, padding: 22, borderRadius: 24, borderWidth: 1, borderColor: T.border, borderTopWidth: 4, borderTopColor: C, marginTop: 18, ...shadowMd},
  heading: {fontSize: 18, fontWeight: '800', color: T.text, marginBottom: 12, letterSpacing: -0.3},
  heading2: {fontSize: 16, fontWeight: '800', color: T.text, marginTop: 26, marginBottom: 12},
  label: {fontSize: 12.5, fontWeight: '700', color: T.textMid, marginBottom: 7, marginTop: 12},
  input: {backgroundColor: T.surface, borderWidth: 1.5, borderColor: T.borderStrong, borderRadius: 14, paddingHorizontal: 15, paddingVertical: 13, fontSize: 15, color: T.text, marginBottom: 8},
  primary: {backgroundColor: C, padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 14, ...shadowBrand},
  primaryText: {color: '#FFFFFF', fontWeight: '800', fontSize: 15},
  secondary: {backgroundColor: T.primarySoft, padding: 16, borderRadius: 16, alignItems: 'center', marginTop: 10, borderWidth: 1, borderColor: T.primaryLine},
  secondaryText: {color: T.primaryDark, fontWeight: '800', fontSize: 14.5},
  note: {fontSize: 12.5, color: T.textMuted, lineHeight: 20, marginTop: 20, paddingHorizontal: 6},
  link: {color: C, fontWeight: '800', padding: 14, textAlign: 'center'},

  // ---------- Top shop bar (same maroon as the splash screen) ----------
  shopBar: {backgroundColor: T.header, paddingHorizontal: 18, paddingTop: TOP, paddingBottom: 16, flexDirection: 'row', alignItems: 'center', gap: 12, borderBottomWidth: 3, borderBottomColor: T.greenLogo},
  shopName: {fontSize: 18, fontWeight: '800', color: '#FFFFFF', letterSpacing: -0.3},
  profileButton: {backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 15, paddingVertical: 10, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.38)'},
  profileButtonText: {fontSize: 12.5, fontWeight: '800', color: '#FFFFFF'},

  // ---------- Profile modal ----------
  modalShade: {flex: 1, backgroundColor: 'rgba(32,10,16,.55)', justifyContent: 'center', padding: 20},
  profileCard: {backgroundColor: T.surface, borderRadius: 26, padding: 22, borderTopWidth: 4, borderTopColor: C, ...shadowMd},
  profileHead: {flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14},
  profileTitle: {fontSize: 22, fontWeight: '800', color: T.text, letterSpacing: -0.5},
  close: {fontSize: 18, color: T.textMuted, padding: 8, fontWeight: '800'},
  profileInfo: {fontSize: 14.5, color: T.text, paddingVertical: 9, fontWeight: '600'},
  inviteCode: {fontSize: 21, fontWeight: '800', letterSpacing: 4, color: T.primaryDark, backgroundColor: T.primarySoft, borderWidth: 1, borderColor: T.primaryLine, padding: 14, borderRadius: 16, marginTop: 6, textAlign: 'center', overflow: 'hidden'},
  profileStatus: {fontSize: 11.5, color: T.textMuted, marginTop: 14, lineHeight: 17},
  profileActions: {flexDirection: 'row', gap: 8},
  logoutButton: {backgroundColor: T.redSoft, padding: 15, borderRadius: 16, alignItems: 'center', marginTop: 16},
  logoutText: {fontWeight: '800', color: T.red},
  muted: {fontSize: 11, color: T.textMuted, marginTop: 4},
  sync: {backgroundColor: C, paddingHorizontal: 15, paddingVertical: 10, borderRadius: 12},
  logout: {paddingHorizontal: 5},
});

export default st;
