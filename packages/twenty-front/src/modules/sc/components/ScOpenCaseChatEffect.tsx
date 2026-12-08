// sc: chat de caso (spec 062, F3) — abre o painel da Íris ao entrar num registro de caso.
// Atrás de flag (`REACT_APP_SC_CHAT_DE_CASO=true`); desligada, não faz nada.
import { useEffect } from 'react';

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
  const isEnabled = window._env_?.REACT_APP_SC_CHAT_DE_CASO === 'true';
  const isCaseObject =
    SC_CASE_OBJECT_NAMES_SINGULAR.includes(objectNameSingular);

  useEffect(() => {
    if (!isEnabled || !isCaseObject) {
      return;
    }

    // sc: uma vez por registro aberto; o painel já aberto não é fechado nem reiniciado.
    openAskAiPage({ resetNavigationStack: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEnabled, isCaseObject, objectRecordId]);

  return null;
};
