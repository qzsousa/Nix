import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ComponentProps } from 'react';
import { BackHandler, KeyboardAvoidingView, Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeInDown, FadeOutDown, useAnimatedStyle, useSharedValue, withSpring, ZoomIn } from 'react-native-reanimated';

import { NixText } from '@/components/NixText';
import { PressableScale } from '@/components/PressableScale';
import type { BoardItemKind } from '@/store/boards';
import { Fonts, Radius } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

const KINDS: { kind: BoardItemKind; icon: IconName; label: string }[] = [
  { kind: 'sticky', icon: 'square', label: 'Nota' },
  { kind: 'text', icon: 'text', label: 'Texto' },
  { kind: 'goal', icon: 'checkbox-outline', label: 'Meta' },
  { kind: 'image', icon: 'image-outline', label: 'Imagem' },
  { kind: 'emoji', icon: 'happy-outline', label: 'Emoji' },
];

/** Botão "+" que abre um leque de tipos de item com animação escalonada. */
export function AddMenu({ onAdd, bottom }: { onAdd: (kind: BoardItemKind) => void; bottom: number }) {
  const t = useNixTheme();
  const [open, setOpen] = useState(false);
  const rot = useSharedValue(0);
  useEffect(() => {
    rot.set(withSpring(open ? 1 : 0, { damping: 12 }));
  }, [open, rot]);
  const plus = useAnimatedStyle(() => ({ transform: [{ rotate: `${rot.value * 135}deg` }] }));

  return (
    <View style={[styles.addWrap, { bottom }]} pointerEvents="box-none">
      {open
        ? KINDS.map((k, i) => (
            <Animated.View key={k.kind} entering={FadeInDown.delay((KINDS.length - i) * 35).springify()} exiting={FadeOutDown.duration(120)}>
              <PressableScale
                onPress={() => {
                  setOpen(false);
                  onAdd(k.kind);
                }}
                style={[styles.kind, { backgroundColor: t.surfaceSolid, borderColor: t.border }]}>
                <Ionicons name={k.icon} size={18} color={t.accent.main} />
                <NixText style={{ fontFamily: Fonts.bodyBold, fontSize: 14, color: t.text }}>{k.label}</NixText>
              </PressableScale>
            </Animated.View>
          ))
        : null}
      <PressableScale onPress={() => setOpen((o) => !o)} scaleTo={0.9} accessibilityLabel="Adicionar ao quadro">
        <LinearGradient colors={t.accent.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.addBtn, { borderColor: t.ornament }]}>
          <Animated.View style={plus}>
            <Ionicons name="add" size={32} color={t.accent.on} />
          </Animated.View>
        </LinearGradient>
      </PressableScale>
    </View>
  );
}

export type ItemAction = 'edit' | 'color' | 'rotate' | 'bigger' | 'smaller' | 'front' | 'delete';

const ACTIONS: { action: ItemAction; icon: IconName; label: string }[] = [
  { action: 'edit', icon: 'create-outline', label: 'Editar' },
  { action: 'color', icon: 'color-palette-outline', label: 'Cor' },
  { action: 'rotate', icon: 'refresh-outline', label: 'Girar' },
  { action: 'bigger', icon: 'expand-outline', label: 'Maior' },
  { action: 'smaller', icon: 'contract-outline', label: 'Menor' },
  { action: 'front', icon: 'layers-outline', label: 'Frente' },
  { action: 'delete', icon: 'trash-outline', label: 'Apagar' },
];

/** Barra de ações do item selecionado. */
export function ItemToolbar({ onAction, bottom }: { onAction: (a: ItemAction) => void; bottom: number }) {
  const t = useNixTheme();
  return (
    <Animated.View entering={FadeInDown.springify()} exiting={FadeOutDown.duration(150)} style={[styles.toolbar, { bottom, borderColor: t.border, backgroundColor: t.surfaceSolid }]}>
      {ACTIONS.map((a) => (
        <PressableScale key={a.action} onPress={() => onAction(a.action)} style={styles.tool} accessibilityLabel={a.label}>
          <Ionicons name={a.icon} size={20} color={a.action === 'delete' ? t.danger : t.text} />
          <NixText style={{ fontSize: 9.5, fontFamily: Fonts.bodyBold, color: t.textSoft }}>{a.label}</NixText>
        </PressableScale>
      ))}
    </Animated.View>
  );
}

/**
 * Folha para editar o texto de um item. É uma camada sobre a tela (não um
 * Modal nativo), que se mostrou instável ao abrir e fechar várias vezes.
 */
export function TextEditSheet({ value, onClose, onSave, title }: { value: string; onClose: () => void; onSave: (v: string) => void; title: string }) {
  const t = useNixTheme();
  const [text, setText] = useState(value);
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [onClose]);
  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View entering={FadeIn.duration(180)} style={StyleSheet.absoluteFill}>
        <Pressable style={[styles.backdrop, { backgroundColor: t.scrim }]} onPress={onClose} accessibilityLabel="Fechar" />
      </Animated.View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.sheetWrap} pointerEvents="box-none">
        <Animated.View entering={ZoomIn.springify()} style={[styles.sheet, { borderColor: t.ornament, backgroundColor: t.surfaceSolid }]}>
          <NixText variant="label">{title}</NixText>
          <TextInput
            value={text}
            onChangeText={setText}
            autoFocus
            multiline
            placeholderTextColor={t.textFaint}
            style={[styles.sheetInput, { color: t.text, borderColor: t.border }]}
          />
          <PressableScale onPress={() => onSave(text)} style={[styles.save, { backgroundColor: t.accent.main }]}>
            <NixText style={{ fontFamily: Fonts.bodyBold, color: t.accent.on }}>Pronto</NixText>
          </PressableScale>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  addWrap: { position: 'absolute', right: 20, alignItems: 'flex-end', gap: 10 },
  addBtn: { width: 62, height: 62, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  kind: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 16, paddingVertical: 11, borderRadius: Radius.md, borderWidth: 1 },
  toolbar: {
    position: 'absolute',
    left: 12,
    right: 12,
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 10,
    borderRadius: Radius.lg,
    borderWidth: 1,
  },
  tool: { alignItems: 'center', gap: 3, paddingHorizontal: 4 },
  backdrop: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  sheetWrap: { flex: 1, justifyContent: 'center', padding: 20 },
  sheet: { borderRadius: Radius.lg, borderWidth: 1, padding: 18, gap: 12 },
  sheetInput: { fontFamily: Fonts.body, fontSize: 17, minHeight: 90, borderWidth: 1, borderRadius: Radius.md, padding: 12, textAlignVertical: 'top' },
  save: { borderRadius: Radius.md, paddingVertical: 13, alignItems: 'center' },
});
