import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOut, LinearTransition } from 'react-native-reanimated';

import { Chip, Fab } from '@/components/Controls';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { ReminderRow } from '@/components/ReminderRow';
import { Screen } from '@/components/Screen';
import { isActive } from '@/lib/reminder-model';
import { useReminders } from '@/store/reminders';

type Filter = 'ativos' | 'concluidos' | 'todos';

export default function RemindersTab() {
  const items = useReminders((s) => s.items);
  const toggleDone = useReminders((s) => s.toggleDone);
  const remove = useReminders((s) => s.remove);
  const [filter, setFilter] = useState<Filter>('ativos');

  const now = new Date();
  const visible = items
    .filter((r) => (filter === 'todos' ? true : filter === 'ativos' ? isActive(r, now) : !isActive(r, now)))
    .sort((a, b) => a.date.localeCompare(b.date));

  const confirmRemove = (id: string, title: string) =>
    Alert.alert('Apagar lembrete?', title, [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Apagar', style: 'destructive', onPress: () => remove(id) },
    ]);

  return (
    <Screen>
      <Header label="Lembretes" title="O que importa" />
      <View style={styles.filters}>
        <Chip label="Ativos" selected={filter === 'ativos'} onPress={() => setFilter('ativos')} />
        <Chip label="Concluídos" selected={filter === 'concluidos'} onPress={() => setFilter('concluidos')} />
        <Chip label="Todos" selected={filter === 'todos'} onPress={() => setFilter('todos')} />
      </View>
      <ScrollView contentContainerStyle={{ gap: 10, paddingBottom: 200 }} showsVerticalScrollIndicator={false}>
        {visible.length === 0 ? (
          <EmptyState
            face={filter === 'concluidos' ? 'bravo' : 'triste'}
            title={filter === 'concluidos' ? 'Nada concluído ainda' : 'Nenhum lembrete por aqui'}
            hint="Toque em + e descreva do seu jeito. A IA cuida do resto."
          />
        ) : (
          visible.map((r, i) => (
            <Animated.View
              key={r.id}
              entering={FadeInDown.delay(i * 50).springify()}
              exiting={FadeOut.duration(200)}
              layout={LinearTransition.springify()}>
              <ReminderRow
                reminder={r}
                onPress={() => router.push({ pathname: '/reminder/[id]', params: { id: r.id } })}
                onToggle={() => toggleDone(r.id)}
                onLongPress={() => confirmRemove(r.id, r.title)}
              />
            </Animated.View>
          ))
        )}
      </ScrollView>
      <Fab onPress={() => router.push({ pathname: '/reminder/[id]', params: { id: 'new' } })} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', gap: 8, marginBottom: 16 },
});
