import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text, View } from 'react-native';

import type { BoardItem } from '@/store/boards';
import { Fonts, readableOn } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

/** Aparência de cada tipo de item do board. */
export function ItemContent({ item }: { item: BoardItem }) {
  const t = useNixTheme();
  switch (item.kind) {
    case 'sticky':
      return (
        <LinearGradient colors={[item.color, `${item.color}CC`]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.fill, styles.sticky]}>
          <View style={[styles.tape, { backgroundColor: t.surfaceStrong, borderColor: t.ornament }]} />
          <Text style={[styles.stickyText, { color: readableOn(item.color, t.ink, t.text) }]} numberOfLines={7}>
            {item.text}
          </Text>
        </LinearGradient>
      );
    case 'text':
      return (
        <View style={[styles.fill, { justifyContent: 'center' }]}>
          <Text style={[styles.bigText, { color: item.color, textShadowColor: item.color }]} adjustsFontSizeToFit numberOfLines={3}>
            {item.text}
          </Text>
        </View>
      );
    case 'goal':
      return (
        <View style={[styles.fill, styles.goal, { borderColor: `${item.color}88`, backgroundColor: t.surfaceSolid }]}>
          <View pointerEvents="none" style={[styles.goalTint, { backgroundColor: `${item.color}1F` }]} />
          <Ionicons name={item.done ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={item.done ? t.success : item.color} />
          <Text style={[styles.goalText, { color: t.text }, item.done && styles.done]} numberOfLines={2}>
            {item.text}
          </Text>
        </View>
      );
    case 'emoji':
      return (
        <View style={[styles.fill, styles.center]}>
          <Text style={{ fontSize: item.w * 0.72 }}>{item.text}</Text>
        </View>
      );
    case 'image':
      return (
        <View style={[styles.fill, styles.polaroid, { backgroundColor: t.paper }]}>
          {item.uri ? (
            <Image source={{ uri: item.uri }} style={styles.photo} contentFit="cover" transition={300} />
          ) : (
            <View style={[styles.photo, styles.center, { backgroundColor: t.surfaceSolid }]}>
              <Ionicons name="image-outline" size={40} color={t.textFaint} />
            </View>
          )}
          <Text style={[styles.caption, { color: t.ink }]} numberOfLines={1}>
            {item.text}
          </Text>
        </View>
      );
  }
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  center: { alignItems: 'center', justifyContent: 'center' },
  sticky: { borderRadius: 6, padding: 16, paddingTop: 22 },
  tape: { position: 'absolute', top: -8, alignSelf: 'center', width: 60, height: 18, borderWidth: StyleSheet.hairlineWidth, borderRadius: 2 },
  stickyText: { fontFamily: Fonts.displayItalic, fontSize: 19, lineHeight: 25 },
  bigText: { fontFamily: Fonts.display, fontSize: 34, lineHeight: 40, textShadowRadius: 14, textShadowOffset: { width: 0, height: 0 } },
  goal: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, borderRadius: 10, borderWidth: 1, overflow: 'hidden' },
  goalTint: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  goalText: { flex: 1, fontFamily: Fonts.bodyBold, fontSize: 15 },
  done: { textDecorationLine: 'line-through', opacity: 0.6 },
  polaroid: { padding: 10, paddingBottom: 0, borderRadius: 4 },
  photo: { flex: 1, borderRadius: 2 },
  caption: { fontFamily: Fonts.displayItalic, fontSize: 15, textAlign: 'center', paddingVertical: 10 },
});
