import { useCallback, useMemo, useState } from 'react';

import { useDeleteOneRecord } from '@/object-record/hooks/useDeleteOneRecord';
import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import { useRestoreManyRecords } from '@/object-record/hooks/useRestoreManyRecords';
import { sortScReminders } from '@/sc/scheduled-tasks/utils/sortScReminders';
import { toScReminder } from '@/sc/scheduled-tasks/utils/toScReminder';

const OBJECT_NAME_SINGULAR = 'lembrete';

// sc: lembretes que a Íris agendou. Sem atualização otimista de propósito: se a escrita falha, a lista
// continua como o servidor a devolveu e o erro aparece na tela.
export const useScReminders = () => {
  const [failedId, setFailedId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const { records, loading, error, refetch } = useFindManyRecords({
    objectNameSingular: OBJECT_NAME_SINGULAR,
    withSoftDeleted: true,
    limit: 200,
  });

  const { deleteOneRecord } = useDeleteOneRecord({
    objectNameSingular: OBJECT_NAME_SINGULAR,
  });
  const { restoreManyRecords } = useRestoreManyRecords({
    objectNameSingular: OBJECT_NAME_SINGULAR,
  });

  const reminders = useMemo(
    () => sortScReminders((records ?? []).map(toScReminder)),
    [records],
  );

  const setActive = useCallback(
    async (id: string, active: boolean) => {
      if (pendingId !== null) {
        return;
      }
      setFailedId(null);
      setPendingId(id);

      try {
        if (active) {
          await restoreManyRecords({ idsToRestore: [id] });
        } else {
          await deleteOneRecord(id);
        }
      } catch {
        setFailedId(id);
      } finally {
        setPendingId(null);
      }
    },
    [deleteOneRecord, restoreManyRecords, pendingId],
  );

  // sc: a recusa de permissão se reconhece pelo CÓDIGO do erro, nunca pelo texto da mensagem.
  const isForbidden = (error?.graphQLErrors ?? []).some(
    (graphQLError) =>
      graphQLError.extensions?.code === 'FORBIDDEN' ||
      graphQLError.extensions?.subCode === 'PERMISSION_DENIED',
  );

  return {
    reminders,
    loading,
    loadError: error ?? null,
    isForbidden,
    refetch,
    failedId,
    pendingId,
    setActive,
  };
};
