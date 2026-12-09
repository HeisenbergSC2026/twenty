// sc: chat principal (spec 064) — ao abrir o chat principal, a conversa é a GERAL da pessoa, nunca a de um
// processo. O estado de conversa atual é um só (compartilhado com o painel lateral), e a inicialização do
// Twenty escolhe a conversa mais recente — que costuma ser a do último processo. Atrás da flag do chat de
// caso; com id de conversa na URL (a pessoa escolheu uma) não faz nada.
import { useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { isDefined } from 'twenty-shared/utils';

import { useSelectAiChatThread } from '@/ai/hooks/useSelectAiChatThread';
import { useSwitchToNewAiChat } from '@/ai/hooks/useSwitchToNewAiChat';
import { currentAiChatThreadState } from '@/ai/states/currentAiChatThreadState';
import { hasInitializedAgentChatThreadsState } from '@/ai/states/hasInitializedAgentChatThreadsState';
import { agentChatRecentThreadsSelector } from '@/ai/states/selectors/agentChatRecentThreadsSelector';
import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { useScLinkedChatThreadIds } from '@/sc/hooks/useScLinkedChatThreadIds';
import { isScCaseChatEnabled } from '@/sc/utils/isScCaseChatEnabled';
import { pickScGeneralThread } from '@/sc/utils/pickScGeneralThread';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';

export const ScGeneralChatEffect = () => {
  const { threadId } = useParams();
  const isEnabled = isScCaseChatEnabled();
  const currentAiChatThread = useAtomStateValue(currentAiChatThreadState);
  const hasInitialized = useAtomStateValue(hasInitializedAgentChatThreadsState);
  // Todas as conversas recentes, sem o filtro de status da caixa de entrada (que escondia a geral).
  const recentThreads = useAtomStateValue(agentChatRecentThreadsSelector);
  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);
  const { linkedThreadIds, loading } = useScLinkedChatThreadIds({
    skip: !isEnabled,
  });
  const { selectAiChatThread } = useSelectAiChatThread();
  const { switchToNewChat } = useSwitchToNewAiChat({
    shouldOpenInFullPage: true,
  });
  const handledRef = useRef(false);

  useEffect(() => {
    if (
      !isEnabled ||
      handledRef.current ||
      isDefined(threadId) ||
      loading ||
      !hasInitialized ||
      !isDefined(currentAiChatThread) ||
      !isDefined(currentWorkspaceMember)
    ) {
      return;
    }

    // sc: uma vez por abertura da página; depois disso a pessoa escolhe a conversa que quiser.
    handledRef.current = true;

    // Já é uma conversa geral (ou um chat novo): fica. Se a leitura das ligações falhou, o conjunto
    // vem vazio e a conversa atual também fica (falha aberta, sem trocar nada).
    if (!linkedThreadIds.has(currentAiChatThread)) {
      return;
    }

    const general = pickScGeneralThread({
      threads: recentThreads,
      linkedThreadIds,
      workspaceMemberId: currentWorkspaceMember.id,
    });

    if (isDefined(general)) {
      selectAiChatThread(general.id);
      return;
    }

    switchToNewChat();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isEnabled,
    threadId,
    loading,
    hasInitialized,
    currentAiChatThread,
    currentWorkspaceMember,
    linkedThreadIds,
    recentThreads,
  ]);

  return null;
};
