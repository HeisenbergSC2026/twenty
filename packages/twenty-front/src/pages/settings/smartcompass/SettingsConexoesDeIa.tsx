import { doNotTranslate } from 'twenty-shared/i18n';
import { SettingsPath } from 'twenty-shared/types';
import { getSettingsPath } from 'twenty-shared/utils';

import { ScConexoesDeIa } from '@/sc/conexoes-de-ia/components/ScConexoesDeIa';
import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';
import { useLingui } from '@lingui/react/macro';

// sc: Configurações → Conexões de IA (spec 076). Assinaturas, chave do OpenRouter e modelo por ferramenta.
export const SettingsConexoesDeIa = () => {
  const { t } = useLingui();
  const title = doNotTranslate('Conexões de IA');

  return (
    <SettingsPageLayout
      title={title}
      links={[
        {
          children: t`Workspace`,
          href: getSettingsPath(SettingsPath.General),
        },
        { children: title },
      ]}
    >
      <SettingsPageContainer>
        <ScConexoesDeIa />
      </SettingsPageContainer>
    </SettingsPageLayout>
  );
};
