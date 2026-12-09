// sc: chat de caso (spec 062, F3) — abre o painel da Íris ao entrar num registro de caso.
// Atrás de flag (`REACT_APP_SC_CHAT_DE_CASO=true`); desligada, não faz nada.
import { useEffect, useRef } from 'react';
import { isDefined } from 'twenty-shared/utils';

import { isScCaseChatEnabled } from '@/sc/utils/isScCaseChatEnabled';
import { scCaseThreadTargetState } from '@/sc/states/scCaseThreadTargetState';
import { useScCaseProcessTarget } from '@/sc/hooks/useScCaseProcessTarget';
import { useSetAtomState } from '@/ui/utilities/state/jotai/hooks/useSetAtomState';
import { useChatThreadsForRecord } from '@/ai/hooks/useChatThreadsForRecord';
import { useOpenAskAiThread } from '@/ai/hooks/useOpenAskAiThread';
import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { useSwitchToNewAiChat } from '@/ai/hooks/useSwitchToNewAiChat';

// sc: os cinco tipos do chat de caso; `task` é o objeto padrão do Twenty.
export const SC_CASE_OBJECT_NAMES_SINGULAR = [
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
  const { switchToNewChat } = useSwitchToNewAiChat();
  const { openAskAiThread } = useOpenAskAiThread();
  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);
  const setCaseThreadTarget = useSetAtomState(scCaseThreadTargetState);
  // sc: o vínculo e o reuso são do PROCESSO-pai (spec 062, T7), não do registro aberto.
  const { target, isLoading: isTargetLoading } = useScCaseProcessTarget({
    objectNameSingular,
    objectRecordId,
  });
  const { threads, loading } = useChatThreadsForRecord({
    id: target.recordId,
    targetObjectNameSingular: target.objectNameSingular,
  });
  const openedTargetKeyRef = useRef<string | null>(null);
  const isEnabled = isScCaseChatEnabled();
  const isCaseObject =
    SC_CASE_OBJECT_NAMES_SINGULAR.includes(objectNameSingular);

  useEffect(() => {
    if (
      !isEnabled ||
      !isCaseObject ||
      loading ||
      isTargetLoading ||
      !isDefined(currentWorkspaceMember)
    ) {
      return;
    }

    // sc: quem envia a primeira mensagem vincula a conversa a este alvo (lido em useAgentChat).
    setCaseThreadTarget({
      openedRecordId: objectRecordId,
      targetObjectNameSingular: target.objectNameSingular,
      targetRecordId: target.recordId,
    });

    // sc: uma vez por processo aberto; abrir o prazo do mesmo processo não reinicia o painel.
    const targetKey = `${target.objectNameSingular}:${target.recordId}`;
    if (openedTargetKeyRef.current === targetKey) {
      return;
    }
    openedTargetKeyRef.current = targetKey;

    // sc: reuso (spec 062, T7) — a conversa MAIS RECENTE desta pessoa neste processo;
    // `threads` já vem ordenada por última atividade. Sem uma, abre conversa nova.
    // Limite: tarefa não tem campo de processo e fica no próprio registro.
    const ownThread = threads.find(
      (thread) => thread.workspaceMemberId === currentWorkspaceMember.id,
    );

    if (isDefined(ownThread)) {
      openAskAiThread(ownThread.id);
      return;
    }

    // sc: sem conversa própria neste processo → chat NOVO (não a última conversa aberta).
    switchToNewChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isEnabled,
    isCaseObject,
    objectRecordId,
    loading,
    isTargetLoading,
    target.objectNameSingular,
    target.recordId,
    threads,
    currentWorkspaceMember,
  ]);

  return null;
};
