import { Alert, Pressable } from 'react-native';

import { api } from '@/lib/api';
import { useTask } from '@/lib/useTask';
import { Button, Card, ErrorText, ListCard, Pending, Row, T } from './ui';

type Props = {
  rows: { id: string; title: string; detail: string }[] | undefined;
  error: string | null;
  reload: () => Promise<void>;
  emptyText: string;
  /** Asked before deleting. */
  question: string;
  /** Where the rows live on the server. */
  path: string;
  onOpen: (id: string) => void;
};

/** Saved letters or interviews: tap one to open it, or delete it. */
export function DeletableList({ rows, error, reload, emptyText, question, path, onOpen }: Props) {
  const task = useTask<string>();

  function confirmDelete(id: string) {
    Alert.alert(question, "This can't be undone.", [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () =>
          void task.run(id, async () => {
            await api(`${path}/${id}`, { method: 'DELETE' });
            await reload();
          }),
      },
    ]);
  }

  if (!rows) return <Pending error={error} onRetry={() => void reload()} />;
  if (rows.length === 0) {
    return (
      <Card padding={40}>
        <T kind="base" color="muted" style={{ textAlign: 'center' }}>
          {emptyText}
        </T>
      </Card>
    );
  }
  return (
    <>
      <ErrorText>{task.error}</ErrorText>
      <ListCard>
        {rows.map((row) => (
          <Row key={row.id} gap={16} style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
            <Pressable accessibilityRole="button" onPress={() => onOpen(row.id)} style={{ flex: 1 }}>
              <T kind="base" weight="medium">
                {row.title}
              </T>
              <T kind="xs" color="muted">
                {row.detail}
              </T>
            </Pressable>
            <Button title="Delete" variant="ghost" onPress={() => confirmDelete(row.id)} disabled={task.busy === row.id} />
          </Row>
        ))}
      </ListCard>
    </>
  );
}
