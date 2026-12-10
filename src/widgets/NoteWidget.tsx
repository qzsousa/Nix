import type { NoteWidgetProps } from './note-widget-props';

/** Web e ambientes sem widgets: implementação vazia com a mesma interface. */
const NoteWidget = {
  updateSnapshot: (_props: NoteWidgetProps) => {},
};

export default NoteWidget;
