import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { ActivityIndicator, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { Faces } from '@/components/EmptyState';
import { NixText } from '@/components/NixText';
import { PressableScale } from '@/components/PressableScale';
import { Fonts, Radius, readableOn } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

type Props = {
  emoji: string;
  color: string;
  title: string;
  body: string;
  onTitle: (v: string) => void;
  onBody: (v: string) => void;
  onPolish: () => void;
  onTest: () => void;
  polishing: boolean;
};

/** Prévia editável de como a notificação vai aparecer na tela de bloqueio. */
export function NotifPreview({ emoji, color, title, body, onTitle, onBody, onPolish, onTest, polishing }: Props) {
  const t = useNixTheme();
  return (
    <View style={[styles.card, { borderColor: `${color}66`, shadowColor: t.shadow, backgroundColor: t.surfaceSolid }]}>
      <View style={styles.head}>
        <View style={[styles.appIcon, { backgroundColor: color }]}>
          <Image source={Faces.neutro} tintColor={readableOn(color, t.ink, t.text)} contentFit="contain" style={styles.appGlyph} accessible={false} />
        </View>
        <NixText variant="caption" style={{ flex: 1 }}>
          NIX · agora
        </NixText>
        <PressableScale onPress={onTest} hitSlop={8} accessibilityLabel="Testar notificação">
          <Ionicons name="paper-plane-outline" size={18} color={t.textSoft} />
        </PressableScale>
      </View>
      <View style={styles.titleRow}>
        <NixText style={{ fontSize: 16 }}>{emoji}</NixText>
        <TextInput
          value={title}
          onChangeText={onTitle}
          placeholder="Título da notificação"
          placeholderTextColor={t.textFaint}
          style={[styles.title, { color: t.text }]}
        />
      </View>
      <TextInput
        value={body}
        onChangeText={onBody}
        placeholder="Mensagem (a IA pode escrever para você)"
        placeholderTextColor={t.textFaint}
        multiline
        style={[styles.body, { color: t.textSoft }]}
      />
      <PressableScale onPress={onPolish} style={[styles.polish, { backgroundColor: `${color}22` }]}>
        {polishing ? (
          <ActivityIndicator color={color} size="small" />
        ) : (
          <Animated.View entering={FadeIn} style={styles.polishInner}>
            <Ionicons name="sparkles" size={15} color={color} />
            <NixText style={{ fontFamily: Fonts.bodyBold, fontSize: 13, color }}>Reescrever com IA no meu tom</NixText>
          </Animated.View>
        )}
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: 14,
    shadowOpacity: 0.5,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 6 },
    gap: 6,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  appIcon: { width: 20, height: 20, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  appGlyph: { width: 15, height: 15 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flex: 1, fontFamily: Fonts.bodyBold, fontSize: 15, paddingVertical: 2 },
  body: { fontFamily: Fonts.body, fontSize: 14, paddingVertical: 2, minHeight: 22 },
  polish: { marginTop: 6, borderRadius: Radius.sm, paddingVertical: 10, alignItems: 'center' },
  polishInner: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
