import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';
import { CASA_SECTION_LABEL } from '@/smartcompass/constants/CasaSectionLabel';
import { ScScheduledTasksPage } from '@/sc/scheduled-tasks/components/ScScheduledTasksPage';

// sc: página nativa de Configurações — "Tarefas agendadas" (lembretes da Íris e rotinas dos agentes).
export const SettingsScheduledTasks = () => (
  <SettingsPageLayout
    title="Tarefas agendadas"
    links={[{ children: CASA_SECTION_LABEL }, { children: 'Tarefas agendadas' }]}
  >
    <SettingsPageContainer>
      <ScScheduledTasksPage />
    </SettingsPageContainer>
  </SettingsPageLayout>
);
