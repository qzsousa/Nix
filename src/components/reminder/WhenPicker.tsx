import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ScrollView, StyleSheet, TextInput, View } from 'react-native';

import { Chip } from '@/components/Controls';
import { NixText } from '@/components/NixText';
import { PressableScale } from '@/components/PressableScale';
import { parseTypedTime } from '@/lib/local-time';
import { Fonts } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

const fmtTime = (d: Date) => d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

/** Escolha de dia (próximos 14 dias) e hora digitada, com passos ou atalhos. */
export function WhenPicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const t = useNixTheme();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    return d;
  });

  const setDay = (d: Date) => {
    const next = new Date(value);
    next.setFullYear(d.getFullYear(), d.getMonth(), d.getDate());
    onChange(next);
  };
  const shift = (minutes: number) => onChange(new Date(value.getTime() + minutes * 60000));
  const setTime = (h: number, m: number) => {
    const next = new Date(value);
    next.setHours(h, m, 0, 0);
    onChange(next);
  };

  // Texto em edição; aplica a hora a cada digitação válida para não depender do blur
  // (tocar em "Salvar" com o teclado aberto não tira o foco do campo).
  const [typing, setTyping] = useState<string | null>(null);
  const onType = (text: string) => {
    setTyping(text);
    const parsed = parseTypedTime(text);
    if (parsed) setTime(parsed.h, parsed.m);
  };

  const label = (d: Date, i: number) =>
    i === 0 ? 'Hoje' : i === 1 ? 'Amanhã' : d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric' });

  return (
    <View style={{ gap: 14 }}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {days.map((d, i) => (
          <Chip key={i} label={label(d, i)} selected={d.toDateString() === value.toDateString()} onPress={() => setDay(d)} />
        ))}
      </ScrollView>

      <View style={styles.clock}>
        <Step icon="remove" onPress={() => shift(-15)} label="15 minutos antes" />
        <TextInput
          value={typing ?? fmtTime(value)}
          onFocus={() => setTyping('')}
          onChangeText={onType}
          onBlur={() => setTyping(null)}
          placeholder={fmtTime(value)}
          placeholderTextColor={t.textFaint}
          keyboardType="numbers-and-punctuation"
          returnKeyType="done"
          maxLength={5}
          accessibilityLabel="Hora do lembrete, digite no formato 21:30"
          style={[styles.time, { color: t.text, borderBottomColor: typing !== null ? t.accent.main : 'transparent' }]}
        />
        <Step icon="add" onPress={() => shift(15)} label="15 minutos depois" />
      </View>
      <NixText variant="soft" style={{ textAlign: 'center', color: t.textFaint }}>
        Toque na hora para digitar (ex.: 21:37)
      </NixText>

      <View style={styles.quick}>
        {[
          ['☀️ 08:00', 8, 0],
          ['🌤 12:30', 12, 30],
          ['🌇 18:00', 18, 0],
          ['🌙 21:30', 21, 30],
        ].map(([l, h, m]) => (
          <Chip key={String(l)} label={String(l)} selected={value.getHours() === h && value.getMinutes() === m} onPress={() => setTime(Number(h), Number(m))} />
        ))}
      </View>
    </View>
  );
}

function Step({ icon, onPress, label }: { icon: 'add' | 'remove'; onPress: () => void; label: string }) {
  const t = useNixTheme();
  return (
    <PressableScale onPress={onPress} style={[styles.step, { borderColor: t.border, backgroundColor: t.surface }]} accessibilityLabel={label}>
      <Ionicons name={icon} size={22} color={t.text} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  clock: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22 },
  time: { fontFamily: Fonts.display, fontSize: 48, lineHeight: 64, letterSpacing: -1, minWidth: 140, textAlign: 'center', includeFontPadding: false, borderBottomWidth: 2, paddingVertical: 0 },
  step: { width: 48, height: 48, borderRadius: 24, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  quick: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
});
