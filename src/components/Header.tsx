import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { NixText } from './NixText';

/** Cabeçalho das abas: rótulo pequeno, título grande e ação à direita. */
export function Header({ label, title, right }: { label: string; title: string; right?: ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.duration(500).springify()} style={styles.row}>
      <View style={{ flex: 1 }}>
        <NixText variant="label">{label}</NixText>
        <NixText variant="title" style={{ marginTop: 4 }}>
          {title}
        </NixText>
      </View>
      {right}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', marginBottom: 18, gap: 12 },
});
