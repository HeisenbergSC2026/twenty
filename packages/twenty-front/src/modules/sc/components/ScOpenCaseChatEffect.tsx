// sc: chat de caso (spec 062, F3) — abre o painel da Íris ao entrar num registro de caso.
// Atrás de flag (`REACT_APP_SC_CHAT_DE_CASO=true`); desligada, não faz nada.
import { useEffect, useRef } from 'react';
import { isDefined } from 'twenty-shared/utils';

import { useChatThreadsForRecord } from '@/ai/hooks/useChatThreadsForRecord';
import { useOpenAskAiThread } from '@/ai/hooks/useOpenAskAiThread';
import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { useOpenAskAiPageInSidePanel } from '@/side-panel/hooks/useOpenAskAiPageInSidePanel';

// sc: os cinco tipos do chat de caso; `task` é o objeto padrão do Twenty.
const SC_CASE_OBJECT_NAMES_SINGULAR = [
  'processo',
  'prazo',
  'pedido',
  'peca',
  'task',
];

type ScOpenCaseChatEffectProps = {
  objectNameSingular: string;
  objectRecordId: string;
};

export const ScOpenCaseChatEffect = ({
  objectNameSingular,
  objectRecordId,
}: ScOpenCaseChatEffectProps) => {
  const { openAskAiPage } = useOpenAskAiPageInSidePanel();
  const { openAskAiThread } = useOpenAskAiThread();
  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);
  const { threads, loading } = useChatThreadsForRecord({
    id: objectRecordId,
    targetObjectNameSingular: objectNameSingular,
  });
  const openedForRecordIdRef = useRef<string | null>(null);
  const isEnabled = window._env_?.REACT_APP_SC_CHAT_DE_CASO === 'true';
  const isCaseObject =
    SC_CASE_OBJECT_NAMES_SINGULAR.includes(objectNameSingular);

  useEffect(() => {
    if (
      !isEnabled ||
      !isCaseObject ||
      loading ||
      !isDefined(currentWorkspaceMember)
    ) {
      return;
    }

    // sc: uma vez por registro aberto; o painel já aberto não é fechado nem reiniciado.
    if (openedForRecordIdRef.current === objectRecordId) {
      return;
    }
    openedForRecordIdRef.current = objectRecordId;

    // sc: reuso (spec 062, T7) — a conversa MAIS RECENTE desta pessoa neste registro;
    // `threads` já vem ordenada por última atividade. Sem uma, abre conversa nova.
    // Limite: o vínculo é por registro (processo, prazo, pedido, peça ou tarefa), não pelo processo-pai.
    const ownThread = threads.find(
      (thread) => thread.workspaceMemberId === currentWorkspaceMember.id,
    );

    if (isDefined(ownThread)) {
      openAskAiThread(ownThread.id);
      return;
    }

    openAskAiPage({ resetNavigationStack: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isEnabled,
    isCaseObject,
    objectRecordId,
    loading,
    threads,
    currentWorkspaceMember,
  ]);

  return null;
};
