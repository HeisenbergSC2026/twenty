// sc: chat de caso (spec 062, T7) — registro ao qual a conversa deve ser vinculada.
// Preenchido pelo ScOpenCaseChatEffect com o PROCESSO-PAI do registro aberto; lido por useAgentChat.
import { createAtomState } from '@/ui/utilities/state/jotai/utils/createAtomState';

export type ScCaseThreadTarget = {
  // registro aberto na tela (o que o browsingContext informa)
  openedRecordId: string;
  // onde a conversa fica vinculada: o processo, ou o próprio registro se o processo não foi achado
  targetObjectNameSingular: string;
  targetRecordId: string;
};

export const scCaseThreadTargetState =
  createAtomState<ScCaseThreadTarget | null>({
    key: 'sc/scCaseThreadTargetState',
    defaultValue: null,
  });
