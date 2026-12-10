import { Column, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, height, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

import type { NoteWidgetProps } from './note-widget-props';

const NoteWidget = (props: NoteWidgetProps) => {
  'widget';
  return (
    <Column modifiers={[fillMaxSize(), background('#0B0A0B'), cornerRadius(28), paddingAll(16)]}>
      <Text color={props.color} style={{ fontSize: 14, fontWeight: '700' }}>
        {props.emoji + '  nix  ·  ' + (props.count === 1 ? '1 nota' : props.count + ' notas')}
      </Text>
      <Spacer modifiers={[height(8)]} />
      <Text color="#E6DDCD" maxLines={1} style={{ fontSize: 18, fontWeight: '700', fontFamily: 'serif' }}>
        {props.title}
      </Text>
      <Spacer modifiers={[height(4)]} />
      <Text color="#B9AF9F" maxLines={5} style={{ fontSize: 13, lineHeight: 18 }}>
        {props.body}
      </Text>
    </Column>
  );
};

export default createWidget('NoteWidget', NoteWidget, {
  title: 'nix',
  body: 'Crie uma nota e ela aparece aqui.',
  color: '#B3203A',
  emoji: '❦',
  count: 0,
});
