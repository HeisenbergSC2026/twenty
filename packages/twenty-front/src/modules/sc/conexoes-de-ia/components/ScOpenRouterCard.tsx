import { styled } from '@linaria/react';
import { isNonEmptyString } from '@sniptt/guards';
import { useState } from 'react';
import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';
import { Button } from 'twenty-ui/primitives/input';
import { Card } from 'twenty-ui/primitives/surfaces';
import { themeCssVariables } from 'twenty-ui/theme';

import { ScEstadoDaConexao } from '@/sc/conexoes-de-ia/components/ScEstadoDaConexao';
import { type ScEstadoConexao } from '@/sc/conexoes-de-ia/types/ConexoesDeIa';
import {
  assinaturasApi,
  mensagemDoErro,
} from '@/sc/conexoes-de-ia/utils/assinaturasApi';
import { SettingsTextInput } from '@/ui/input/components/SettingsTextInput';

const StyledBody = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[3]};
  padding: ${themeCssVariables.spacing[4]};
`;

const StyledRow = styled.div`
  align-items: flex-end;
  display: flex;
  gap: ${themeCssVariables.spacing[2]};
`;

const StyledError = styled.span`
  color: ${themeCssVariables.font.color.danger};
  font-size: ${themeCssVariables.font.size.sm};
`;

type ScOpenRouterCardProps = {
  estado: ScEstadoConexao;
  onEstadoMudou: (estado: ScEstadoConexao) => void;
};

export const ScOpenRouterCard = ({
  estado,
  onEstadoMudou,
}: ScOpenRouterCardProps) => {
  const [chave, setChave] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const executar = async (acao: () => Promise<ScEstadoConexao>) => {
    setErro(null);
    setOcupado(true);
    try {
      onEstadoMudou(await acao());
      setChave('');
    } catch (falha) {
      setErro(mensagemDoErro(falha));
    } finally {
      setOcupado(false);
    }
  };

  const conectada = estado.estado === 'conectado';

  return (
    <Card.Root>
      <StyledBody>
        <ScEstadoDaConexao estado={estado} />
        <StyledRow>
          <SettingsTextInput
            instanceId="sc-conexoes-de-ia-chave-openrouter"
            label={doNotTranslate('Chave do OpenRouter')}
            type="password"
            autoComplete="off"
            ignorePasswordManagers
            placeholder={
              conectada && isNonEmptyString(estado.chave_final)
                ? doNotTranslate(`••••••••${estado.chave_final}`)
                : doNotTranslate('sk-or-...')
            }
            value={chave}
            onChange={setChave}
            fullWidth
          />
          <Button
            variant="solid"
            color="accent"
            disabled={ocupado || chave.trim() === ''}
            onClick={() =>
              executar(() =>
                assinaturasApi.salvarChaveDoOpenRouter(chave.trim()),
              )
            }
          >
            {doNotTranslate('Salvar')}
          </Button>
          {conectada && (
            <Button
              variant="outline"
              color="danger"
              disabled={ocupado}
              onClick={() =>
                executar(() => assinaturasApi.desconectar('openrouter'))
              }
            >
              {doNotTranslate('Remover')}
            </Button>
          )}
        </StyledRow>
        {isDefined(erro) && <StyledError role="alert">{erro}</StyledError>}
      </StyledBody>
    </Card.Root>
  );
};
