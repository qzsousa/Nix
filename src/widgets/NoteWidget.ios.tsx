import { HStack, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, lineLimit } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

import type { NoteWidgetProps } from './note-widget-props';

const NoteWidget = (props: NoteWidgetProps, environment: WidgetEnvironment) => {
  'widget';
  const small = environment.widgetFamily === 'systemSmall';
  return (
    <VStack alignment="leading" spacing={6} modifiers={[containerBackground('#0B0A1A', 'widget')]}>
      <HStack>
        <Text modifiers={[font({ size: 13, weight: 'bold' }), foregroundStyle(props.color)]}>
          {props.emoji + '  nix'}
        </Text>
        <Spacer />
        {small ? null : (
          <Text modifiers={[font({ size: 12 }), foregroundStyle('#8E8AB0')]}>
            {props.count === 1 ? '1 nota' : props.count + ' notas'}
          </Text>
        )}
      </HStack>
      <Text modifiers={[font({ size: 17, weight: 'semibold', design: 'serif' }), foregroundStyle('#F2F0FF'), lineLimit(1)]}>
        {props.title}
      </Text>
      <Text modifiers={[font({ size: 13 }), foregroundStyle('#C9C5E6'), lineLimit(small ? 3 : 6)]}>
        {props.body}
      </Text>
      <Spacer />
    </VStack>
  );
};

export default createWidget('NoteWidget', NoteWidget, {
  title: 'nix',
  body: 'Crie uma nota e ela aparece aqui.',
  color: '#9B8CFF',
  emoji: '✦',
  count: 0,
});
