import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, type ComponentProps } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { Fonts, Radius } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

import { NixText } from './NixText';
import { PressableScale } from './PressableScale';

type IconName = ComponentProps<typeof Ionicons>['name'];

/** Botão flutuante com gradiente do acento e um halo que respira devagar. */
export function Fab({ onPress, icon = 'add', bottom = 110 }: { onPress: () => void; icon?: IconName; bottom?: number }) {
  const t = useNixTheme();
  const pulse = useSharedValue(0);
  useEffect(() => {
    pulse.set(withRepeat(withTiming(1, { duration: 2200, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [pulse]);
  const halo = useAnimatedStyle(() => ({ opacity: 0.25 + pulse.value * 0.35, transform: [{ scale: 1 + pulse.value * 0.25 }] }));
  return (
    <View style={[styles.fabWrap, { bottom }]} pointerEvents="box-none">
      <Animated.View style={[styles.halo, { backgroundColor: t.accent.glow }, halo]} />
      <PressableScale onPress={onPress} scaleTo={0.9} accessibilityRole="button" accessibilityLabel="Criar">
        <LinearGradient colors={t.accent.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.fab, { borderColor: t.ornament }]}>
          <Ionicons name={icon} size={30} color={t.accent.on} />
        </LinearGradient>
      </PressableScale>
    </View>
  );
}

/** Pílula selecionável (filtros, opções). */
export function Chip({ label, selected, onPress, color }: { label: string; selected: boolean; onPress: () => void; color?: string }) {
  const t = useNixTheme();
  const c = color ?? t.accent.main;
  return (
    <PressableScale
      onPress={onPress}
      style={[
        styles.chip,
        { borderColor: selected ? c : t.border, backgroundColor: selected ? `${c}22` : t.surface },
      ]}>
      <NixText variant="soft" style={{ color: selected ? t.text : t.textSoft, fontFamily: Fonts.bodyBold, fontSize: 13 }}>
        {label}
      </NixText>
    </PressableScale>
  );
}

/** Seletor de cor em bolinhas, com a escolhida crescendo. */
export function ColorDots({ colors, value, onChange }: { colors: readonly string[]; value: string; onChange: (c: string) => void }) {
  return (
    <View style={styles.dots}>
      {colors.map((c) => (
        <Dot key={c} color={c} selected={c === value} onPress={() => onChange(c)} />
      ))}
    </View>
  );
}

function Dot({ color, selected, onPress }: { color: string; selected: boolean; onPress: () => void }) {
  const s = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    s.set(withSpring(selected ? 1 : 0, { damping: 12 }));
  }, [selected, s]);
  const ring = useAnimatedStyle(() => ({ transform: [{ scale: 0.7 + s.value * 0.3 }], opacity: s.value }));
  return (
    <PressableScale onPress={onPress} style={styles.dotHit} accessibilityLabel={`Cor ${color}`}>
      <Animated.View style={[styles.ring, { borderColor: color }, ring]} />
      <View style={[styles.dot, { backgroundColor: color, shadowColor: color }]} />
    </PressableScale>
  );
}

/** Botão redondo de ícone (voltar, ajustes, apagar). */
export function IconButton({ icon, onPress, color, style, label }: { icon: IconName; onPress: () => void; color?: string; style?: StyleProp<ViewStyle>; label: string }) {
  const t = useNixTheme();
  return (
    <PressableScale onPress={onPress} style={[styles.iconBtn, { backgroundColor: t.surface, borderColor: t.border }, style]} accessibilityLabel={label} accessibilityRole="button">
      <Ionicons name={icon} size={20} color={color ?? t.text} />
    </PressableScale>
  );
}

/** Botão principal em gradiente. */
export function PrimaryButton({ label, onPress, icon, disabled }: { label: string; onPress: () => void; icon?: IconName; disabled?: boolean }) {
  const t = useNixTheme();
  return (
    <PressableScale onPress={disabled ? undefined : onPress} style={{ opacity: disabled ? 0.5 : 1 }} accessibilityRole="button">
      <LinearGradient colors={t.accent.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.primary}>
        {icon ? <Ionicons name={icon} size={18} color={t.accent.on} /> : null}
        <NixText style={{ color: t.accent.on, fontFamily: Fonts.bodyBold, fontSize: 15, letterSpacing: 0.4 }}>{label}</NixText>
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  fabWrap: { position: 'absolute', right: 22, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', width: 68, height: 68, borderRadius: 18 },
  fab: { width: 64, height: 64, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.sm, borderWidth: 1 },
  dots: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  dotHit: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  ring: { position: 'absolute', width: 36, height: 36, borderRadius: 18, borderWidth: 2 },
  dot: { width: 24, height: 24, borderRadius: 12, shadowOpacity: 0.8, shadowRadius: 8, shadowOffset: { width: 0, height: 0 } },
  iconBtn: { width: 42, height: 42, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  primary: { flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingVertical: 15, borderRadius: Radius.md },
});
