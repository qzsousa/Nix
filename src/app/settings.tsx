import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { Chip, IconButton } from '@/components/Controls';
import { GlassCard } from '@/components/GlassCard';
import { NixText } from '@/components/NixText';
import { PressableScale } from '@/components/PressableScale';
import { Screen } from '@/components/Screen';
import { Tones, useSettings } from '@/store/settings';
import { Accents, Fonts, type AccentKey } from '@/theme/palette';
import { useHaptic, useNixTheme } from '@/theme/use-nix-theme';

export default function Settings() {
  const t = useNixTheme();
  const vibrate = useHaptic();
  const s = useSettings();

  return (
    <Screen>
      <View style={styles.top}>
        <IconButton icon="close" label="Fechar" onPress={() => router.back()} />
        <NixText variant="heading">Personalizar</NixText>
        <View style={{ width: 42 }} />
      </View>

      <ScrollView contentContainerStyle={{ gap: 26, paddingBottom: 60 }} showsVerticalScrollIndicator={false}>
        <Section label="Como te chamo?" delay={0}>
          <TextInput
            value={s.name}
            onChangeText={(name) => s.set({ name })}
            placeholder="Seu nome"
            placeholderTextColor={t.textFaint}
            style={[styles.name, { color: t.text, borderColor: t.border, backgroundColor: t.surface }]}
          />
        </Section>

        <Section label="Cor da sua noite" delay={60}>
          <View style={styles.accents}>
            {(Object.keys(Accents) as AccentKey[]).map((key) => {
              const a = Accents[key];
              const selected = s.accent === key;
              return (
                <PressableScale
                  key={key}
                  onPress={() => {
                    vibrate('medium');
                    s.set({ accent: key });
                  }}
                  style={styles.accentCell}>
                  <LinearGradient
                    colors={a.gradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.swatch, selected && { borderColor: t.text, shadowColor: a.main, shadowOpacity: 0.9 }]}>
                    {selected ? <Ionicons name="checkmark" size={22} color="#07070F" /> : null}
                  </LinearGradient>
                  <NixText variant="caption" style={{ color: selected ? t.text : t.textFaint }}>
                    {a.name}
                  </NixText>
                </PressableScale>
              );
            })}
          </View>
        </Section>

        <Section label="Tom padrão da IA nos lembretes" delay={120}>
          <View style={styles.wrap}>
            {Tones.map((tone) => (
              <Chip key={tone.key} label={`${tone.emoji} ${tone.label}`} selected={s.tone === tone.key} onPress={() => s.set({ tone: tone.key })} />
            ))}
          </View>
        </Section>

        <Section label="Atmosfera" delay={180}>
          <GlassCard style={{ gap: 4, paddingVertical: 6 }}>
            <Toggle icon="sparkles-outline" label="Estrelas cintilando" value={s.stars} onChange={(stars) => s.set({ stars })} />
            <Toggle icon="pulse-outline" label="Vibração ao tocar" value={s.haptics} onChange={(haptics) => s.set({ haptics })} />
            <Toggle icon="text-outline" label="Títulos com serifa" value={s.serifTitles} onChange={(serifTitles) => s.set({ serifTitles })} />
          </GlassCard>
        </Section>

        <Section label="Widget" delay={240}>
          <GlassCard style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
            <Ionicons name="phone-portrait-outline" size={26} color={t.accent.main} />
            <NixText variant="soft" style={{ flex: 1 }}>
              Segure a tela inicial do celular, toque em Widgets e adicione o nix. Escolha qual nota aparece pelo ícone de celular no editor da nota.
            </NixText>
          </GlassCard>
        </Section>

        <NixText style={{ fontFamily: Fonts.displayItalic, textAlign: 'center', color: t.textFaint, marginTop: 10 }}>
          ✦ nix — feito para as suas noites
        </NixText>
      </ScrollView>
    </Screen>
  );
}

function Section({ label, delay, children }: { label: string; delay: number; children: React.ReactNode }) {
  return (
    <Animated.View entering={FadeInDown.delay(delay).springify()} style={{ gap: 10 }}>
      <NixText variant="label">{label}</NixText>
      {children}
    </Animated.View>
  );
}

function Toggle({ icon, label, value, onChange }: { icon: React.ComponentProps<typeof Ionicons>['name']; label: string; value: boolean; onChange: (v: boolean) => void }) {
  const t = useNixTheme();
  return (
    <View style={styles.toggle}>
      <Ionicons name={icon} size={20} color={t.textSoft} />
      <NixText style={{ flex: 1 }}>{label}</NixText>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: t.accent.main, false: t.surfaceStrong }} thumbColor="#F2F0FF" />
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  name: { fontFamily: Fonts.display, fontSize: 22, borderWidth: 1, borderRadius: 18, paddingHorizontal: 16, paddingVertical: 12 },
  accents: { flexDirection: 'row', justifyContent: 'space-between' },
  accentCell: { alignItems: 'center', gap: 6 },
  swatch: {
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    shadowRadius: 14,
    shadowOpacity: 0,
    shadowOffset: { width: 0, height: 0 },
  },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
});
