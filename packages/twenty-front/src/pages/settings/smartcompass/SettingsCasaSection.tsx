import { useParams } from 'react-router-dom';
import { isDefined } from 'twenty-shared/utils';

import { CurrentApplicationContext } from '@/applications/contexts/CurrentApplicationContext';
import { SettingsApplicationCustomSettingsSection } from '@/settings/applications/components/SettingsApplicationCustomSettingsSection';
import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SettingsSectionSkeletonLoader } from '@/settings/components/SettingsSectionSkeletonLoader';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';
import { CASA_SECTION_LABEL } from '@/smartcompass/constants/CasaSectionLabel';
import { useCasaSettingsMenuItems } from '@/smartcompass/hooks/useCasaSettingsMenuItems';

// sc: uma aba do app "Configurações da casa" como página própria de Settings
// (`/settings/casa/:settingsMenuItemUniversalIdentifier`). O conteúdo é o mesmo
// front component que Settings → Apps → [app] mostra; muda só a moldura.
export const SettingsCasaSection = () => {
  const { settingsMenuItemUniversalIdentifier = '' } = useParams<{
    settingsMenuItemUniversalIdentifier: string;
  }>();
  const { applicationId, settingsMenuItems } = useCasaSettingsMenuItems();

  const settingsMenuItem = settingsMenuItems.find(
    (item) => item.universalIdentifier === settingsMenuItemUniversalIdentifier,
  );

  const title = settingsMenuItem?.title ?? CASA_SECTION_LABEL;

  return (
    <CurrentApplicationContext.Provider value={applicationId}>
      <SettingsPageLayout
        title={title}
        links={[{ children: CASA_SECTION_LABEL }, { children: title }]}
      >
        <SettingsPageContainer overflow="visible">
          {isDefined(settingsMenuItem) ? (
            <SettingsApplicationCustomSettingsSection
              key={settingsMenuItem.frontComponentId}
              frontComponentId={settingsMenuItem.frontComponentId}
            />
          ) : (
            <SettingsSectionSkeletonLoader />
          )}
        </SettingsPageContainer>
      </SettingsPageLayout>
    </CurrentApplicationContext.Provider>
  );
};
