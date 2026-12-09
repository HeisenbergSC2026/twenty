// sc: chat principal (spec 064) — os ids das conversas ligadas a algum registro (`agentChatThreadTarget`).
import { useMemo } from 'react';
import { CoreObjectNameSingular } from 'twenty-shared/types';

import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import { type ObjectRecord } from '@/object-record/types/ObjectRecord';

type ScThreadTargetRecord = ObjectRecord & { threadId: string };

// Teto da página: mais ligações que isto e uma conversa antiga de registro pode parecer geral.
const SC_LINKED_THREADS_PAGE_SIZE = 200;

export const useScLinkedChatThreadIds = ({ skip }: { skip: boolean }) => {
  const { records, loading } = useFindManyRecords<ScThreadTargetRecord>({
    objectNameSingular: CoreObjectNameSingular.AgentChatThreadTarget,
    recordGqlFields: { id: true, threadId: true },
    orderBy: [{ createdAt: 'DescNullsLast' }],
    limit: SC_LINKED_THREADS_PAGE_SIZE,
    skip,
  });

  const linkedThreadIds = useMemo(
    () => new Set(records.map(({ threadId }) => threadId)),
    [records],
  );

  return { linkedThreadIds, loading };
};
