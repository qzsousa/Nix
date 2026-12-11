import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useNixTheme } from '@/theme/use-nix-theme';

/** Filete ornamental: linha fina — losango — linha fina. */
export function Ornament({ style, color }: { style?: StyleProp<ViewStyle>; color?: string }) {
  const t = useNixTheme();
  const c = color ?? t.ornament;
  return (
    <View style={[styles.row, style]} pointerEvents="none">
      <View style={[styles.line, { backgroundColor: c }]} />
      <View style={[styles.diamond, { borderColor: c }]} />
      <View style={[styles.dot, { backgroundColor: c }]} />
      <View style={[styles.diamond, { borderColor: c }]} />
      <View style={[styles.line, { backgroundColor: c }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  line: { flex: 1, height: StyleSheet.hairlineWidth },
  diamond: { width: 6, height: 6, borderWidth: 1, transform: [{ rotate: '45deg' }] },
  dot: { width: 3, height: 3, borderRadius: 2 },
});
