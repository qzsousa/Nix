import { Column, Row, Spacer, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, fillMaxWidth, height, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget } from 'expo-widgets';

import type { NoteWidgetProps } from './note-widget-props';

const NoteWidget = (props: NoteWidgetProps) => {
  'widget';
  return (
    <Column modifiers={[fillMaxSize(), background('#0B0A1A'), cornerRadius(28), paddingAll(16)]}>
      <Row modifiers={[fillMaxWidth()]} horizontalArrangement="spaceBetween" verticalAlignment="center">
        <Text color={props.color} style={{ fontSize: 14, fontWeight: '700' }}>
          {props.emoji + '  nix'}
        </Text>
        <Text color="#8E8AB0" style={{ fontSize: 12 }}>
          {props.count === 1 ? '1 nota' : props.count + ' notas'}
        </Text>
      </Row>
      <Spacer modifiers={[height(8)]} />
      <Text color="#F2F0FF" maxLines={1} style={{ fontSize: 18, fontWeight: '700', fontFamily: 'serif' }}>
        {props.title}
      </Text>
      <Spacer modifiers={[height(4)]} />
      <Text color="#C9C5E6" maxLines={5} style={{ fontSize: 13, lineHeight: 18 }}>
        {props.body}
      </Text>
    </Column>
  );
};

export default createWidget('NoteWidget', NoteWidget, {
  title: 'nix',
  body: 'Crie uma nota e ela aparece aqui.',
  color: '#9B8CFF',
  emoji: '✦',
  count: 0,
});
