import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { useEffect, useState, type ComponentProps } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { Fonts } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

import { NixText } from './NixText';
import { PressableScale } from './PressableScale';

type IconName = ComponentProps<typeof Ionicons>['name'];

const TABS: Record<string, { label: string; icon: IconName; active: IconName }> = {
  index: { label: 'Hoje', icon: 'flame-outline', active: 'flame' },
  reminders: { label: 'Lembretes', icon: 'notifications-outline', active: 'notifications' },
  notes: { label: 'Notas', icon: 'document-text-outline', active: 'document-text' },
  boards: { label: 'Sonhos', icon: 'rose-outline', active: 'rose' },
};

/** Barra de abas flutuante, emoldurada por filete fino, com indicador que desliza com mola. */
export function TabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const t = useNixTheme();
  const [width, setWidth] = useState(0);
  const slot = width / state.routes.length;
  const x = useSharedValue(0);

  useEffect(() => {
    x.set(withSpring(state.index * slot, { damping: 16, stiffness: 180, mass: 0.8 }));
  }, [state.index, slot, x]);

  const indicator = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) }]}>
      <View style={[styles.bar, { borderColor: t.ornament, shadowColor: t.shadow }]} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {Platform.OS === 'ios' ? (
          <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
        ) : (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: t.surfaceSolid, opacity: 0.97 }]} />
        )}
        {width > 0 ? (
          <Animated.View style={[styles.indicator, { width: slot }, indicator]}>
            <View style={[styles.pill, { backgroundColor: t.accent.soft, borderColor: t.accent.glow }]} />
          </Animated.View>
        ) : null}
        {state.routes.map((route, index) => {
          const meta = TABS[route.name] ?? { label: route.name, icon: 'ellipse-outline', active: 'ellipse' };
          const focused = index === state.index;
          return (
            <PressableScale
              key={route.key}
              style={styles.item}
              scaleTo={0.88}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={meta.label}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}>
              <Ionicons name={focused ? meta.active : meta.icon} size={22} color={focused ? t.accent.main : t.textFaint} />
              <NixText
                style={{ fontSize: 10.5, fontFamily: Fonts.bodyBold, color: focused ? t.text : t.textFaint, marginTop: 2 }}>
                {meta.label}
              </NixText>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16 },
  bar: {
    flexDirection: 'row',
    height: 68,
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth * 2,
    shadowOpacity: 0.6,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 10 },
  },
  indicator: { position: 'absolute', top: 0, bottom: 0, padding: 7 },
  pill: { flex: 1, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth * 2 },
  item: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
