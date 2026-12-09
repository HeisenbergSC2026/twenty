// sc: chat de caso (spec 062) — balão "Ask AI" na linha de abas do registro de caso.
// Mesmo botão (CommandMenuButton, só ícone), mesmo ícone (IconMessageCirclePlus) e mesmo comando do balão nativo: abre o painel lateral
// "Ask AI". A conversa do caso já foi escolhida por `ScOpenCaseChatEffect` ao entrar no registro.
// Atrás da mesma flag do chat de caso; desligada, não renderiza nada.
import { t } from '@lingui/core/macro';
import { isDefined } from 'twenty-shared/utils';
import { IconMessageCirclePlus } from 'twenty-ui/icon';

import { CommandMenuButton } from '@/command-menu/components/CommandMenuButton';
import { SC_CASE_OBJECT_NAMES_SINGULAR } from '@/sc/components/ScOpenCaseChatEffect';
import { isScCaseChatEnabled } from '@/sc/utils/isScCaseChatEnabled';
import { useOpenAskAiPageInSidePanel } from '@/side-panel/hooks/useOpenAskAiPageInSidePanel';
import { useLayoutRenderingContext } from '@/ui/layout/contexts/LayoutRenderingContext';
import { PageLayoutType } from '~/generated-metadata/graphql';

export const ScAskAiTabButton = () => {
  const { layoutType, targetRecordIdentifier } = useLayoutRenderingContext();
  const { openAskAiPage } = useOpenAskAiPageInSidePanel();

  if (
    !isScCaseChatEnabled() ||
    layoutType !== PageLayoutType.RECORD_PAGE ||
    !isDefined(targetRecordIdentifier) ||
    !SC_CASE_OBJECT_NAMES_SINGULAR.includes(
      targetRecordIdentifier.targetObjectNameSingular,
    )
  ) {
    return null;
  }

  return (
    <CommandMenuButton
      command={{
        key: 'sc-ask-ai-tab-button',
        label: t`Ask AI`,
        Icon: IconMessageCirclePlus,
      }}
      onClick={() => openAskAiPage()}
    />
  );
};
