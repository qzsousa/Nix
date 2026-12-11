import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';

import { BrandColor } from '@/theme/palette';
import type { NoteWidgetProps } from '@/widgets/note-widget-props';

type NoteLike = { id: string; title: string; body: string; color: string; emoji: string };

type WidgetHandle = { updateSnapshot: (props: NoteWidgetProps) => void };

let handle: WidgetHandle | null | undefined;

/**
 * Carrega o widget sob demanda. O módulo nativo do expo-widgets não existe
 * no Expo Go nem na web, então nesses ambientes a sincronização é ignorada.
 */
function getWidget(): WidgetHandle | null {
  if (handle !== undefined) return handle;
  handle = null;
  const inExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
  if (Platform.OS === 'web' || inExpoGo) return handle;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    handle = require('@/widgets/NoteWidget').default as WidgetHandle;
  } catch {
    handle = null;
  }
  return handle;
}

/** Monta as props do widget a partir das notas. Função pura, testável. */
export function widgetPropsFor(notes: NoteLike[], widgetNoteId: string | null): NoteWidgetProps {
  const note = notes.find((n) => n.id === widgetNoteId) ?? notes[0];
  if (!note) {
    return { title: 'nix', body: 'Crie uma nota e ela aparece aqui.', color: BrandColor, emoji: '❦', count: 0 };
  }
  return {
    title: note.title.trim() || 'Sem título',
    body: note.body.trim().slice(0, 280),
    color: note.color,
    emoji: note.emoji,
    count: notes.length,
  };
}

export function syncNoteWidget(notes: NoteLike[], widgetNoteId: string | null): void {
  const widget = getWidget();
  if (!widget) return;
  try {
    widget.updateSnapshot(widgetPropsFor(notes, widgetNoteId));
  } catch {
    // Widget ainda não adicionado à tela inicial: nada a fazer.
  }
}
