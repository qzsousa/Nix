import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { NixText } from './NixText';
import { Ornament } from './Ornament';

/** Cabeçalho das abas: rótulo pequeno, título grande, ação à direita e filete. */
export function Header({ label, title, right }: { label: string; title: string; right?: ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.duration(500).springify()} style={styles.wrap}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <NixText variant="label">{label}</NixText>
          <NixText variant="title" style={{ marginTop: 4 }}>
            {title}
          </NixText>
        </View>
        {right}
      </View>
      <Ornament style={{ marginTop: 14 }} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: 18 },
  row: { flexDirection: 'row', alignItems: 'flex-end', gap: 12 },
});
