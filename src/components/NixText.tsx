import { Text, type TextProps, type TextStyle } from 'react-native';

import { Fonts } from '@/theme/palette';
import { useNixTheme } from '@/theme/use-nix-theme';

type Variant = 'hero' | 'title' | 'heading' | 'body' | 'soft' | 'caption' | 'label';

export type NixTextProps = TextProps & { variant?: Variant; color?: string };

export function NixText({ variant = 'body', color, style, ...rest }: NixTextProps) {
  const t = useNixTheme();
  const styles: Record<Variant, TextStyle> = {
    hero: { fontFamily: t.titleFont, fontSize: 40, lineHeight: 46, letterSpacing: -0.8, color: t.text },
    title: { fontFamily: t.titleFont, fontSize: 30, lineHeight: 36, letterSpacing: -0.5, color: t.text },
    heading: { fontFamily: Fonts.bodyBold, fontSize: 17, lineHeight: 22, color: t.text },
    body: { fontFamily: Fonts.body, fontSize: 15, lineHeight: 22, color: t.text },
    soft: { fontFamily: Fonts.body, fontSize: 14, lineHeight: 20, color: t.textSoft },
    caption: { fontFamily: Fonts.body, fontSize: 12, lineHeight: 16, color: t.textFaint },
    label: {
      fontFamily: Fonts.bodyBold,
      fontSize: 11,
      letterSpacing: 1.6,
      textTransform: 'uppercase',
      color: t.textFaint,
    },
  };
  return <Text style={[styles[variant], color ? { color } : null, style]} {...rest} />;
}
