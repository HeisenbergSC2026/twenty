import { useQuery } from '@apollo/client/react';
import { isDefined } from 'twenty-shared/utils';

import { getSettingsMenuItemsForScope } from '@/settings/applications/utils/getSettingsMenuItemsForScope';
import { permissionFlagMapSelector } from '@/settings/roles/states/permissionFlagMapSelector';
import { CASA_APPLICATION_UNIVERSAL_IDENTIFIER } from '@/smartcompass/constants/CasaApplicationUniversalIdentifier';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import {
  FindManyApplicationsDocument,
  FindOneApplicationDocument,
  PermissionFlagType,
  SettingsMenuItemScope,
} from '~/generated-metadata/graphql';

// sc: as abas de escopo WORKSPACE do app "Configurações da casa", na ordem de
// `position`. A listagem só serve para achar o `id` do app nesta instância (e
// não dá erro se o app não estiver instalado); as abas vêm do
// `findOneApplication`, que é o que a página de detalhes do app já usa.
export const useCasaSettingsMenuItems = () => {
  const permissionFlagMap = useAtomStateValue(permissionFlagMapSelector);
  const canSeeApplications =
    permissionFlagMap[PermissionFlagType.APPLICATIONS] === true;

  const { data: applicationsData } = useQuery(FindManyApplicationsDocument, {
    skip: !canSeeApplications,
  });

  const applicationId = applicationsData?.findManyApplications.find(
    (application) =>
      application.universalIdentifier === CASA_APPLICATION_UNIVERSAL_IDENTIFIER,
  )?.id;

  const { data: applicationData, loading } = useQuery(
    FindOneApplicationDocument,
    {
      variables: { id: applicationId ?? '' },
      skip: !isDefined(applicationId),
    },
  );

  const application = applicationData?.findOneApplication;

  const settingsMenuItems = isDefined(application)
    ? getSettingsMenuItemsForScope({
        settingsMenuItems: application.settingsMenuItems,
        scope: SettingsMenuItemScope.WORKSPACE,
      })
    : [];

  return {
    applicationId: application?.id ?? null,
    settingsMenuItems,
    loading,
  };
};
