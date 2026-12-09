import { AiChatPageCloseSidePanelChatEffect } from '@/ai/components/AiChatPageCloseSidePanelChatEffect';
import { AiChatPageContinueInSidePanelEffect } from '@/ai/components/AiChatPageContinueInSidePanelEffect';
import { AiChatPageThreadUrlSyncEffect } from '@/ai/components/AiChatPageThreadUrlSyncEffect';
import { ScGeneralChatEffect } from '@/sc/components/ScGeneralChatEffect'; // sc: chat principal na conversa geral (spec 064)

// What a chat shown on the main page needs, full page or in the inbox
export const AiChatPageEffects = () => (
  <>
    <AiChatPageThreadUrlSyncEffect />
    <AiChatPageCloseSidePanelChatEffect />
    <AiChatPageContinueInSidePanelEffect />
    <ScGeneralChatEffect />
  </>
);
