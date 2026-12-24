import { styled } from '@linaria/react';
import { useState } from 'react';
import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';
import { IconExternalLink, IconPlug } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';
import { Card } from 'twenty-ui/primitives/surfaces';
import { themeCssVariables } from 'twenty-ui/theme';

import { ScEstadoDaConexao } from '@/sc/conexoes-de-ia/components/ScEstadoDaConexao';
import {
  type ScEstadoConexao,
  type ScInicioDeLogin,
  type ScProvedorDeAssinatura,
} from '@/sc/conexoes-de-ia/types/ConexoesDeIa';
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

const StyledHeader = styled.div`
  align-items: center;
  display: flex;
  justify-content: space-between;
`;

const StyledTitle = styled.span`
  color: ${themeCssVariables.font.color.primary};
  font-weight: ${themeCssVariables.font.weight.medium};
`;

const StyledRow = styled.div`
  align-items: center;
  display: flex;
  gap: ${themeCssVariables.spacing[2]};
`;

const StyledHint = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.sm};
`;

const StyledLink = styled.a`
  color: ${themeCssVariables.accent.primary};
  font-size: ${themeCssVariables.font.size.sm};
  overflow-wrap: anywhere;
`;

const StyledCode = styled.code`
  color: ${themeCssVariables.font.color.primary};
  font-size: ${themeCssVariables.font.size.lg};
  font-weight: ${themeCssVariables.font.weight.semiBold};
  letter-spacing: 0.1em;
`;

const StyledError = styled.span`
  color: ${themeCssVariables.font.color.danger};
  font-size: ${themeCssVariables.font.size.sm};
`;

const ROTULOS: Record<ScProvedorDeAssinatura, string> = {
  codex: doNotTranslate('Codex (assinatura do ChatGPT)'),
  claude: doNotTranslate('Claude Code (assinatura do Claude)'),
};

type ScAssinaturaCardProps = {
  provedor: ScProvedorDeAssinatura;
  estado: ScEstadoConexao;
  onEstadoMudou: (estado: ScEstadoConexao) => void;
  onLoginIniciado: () => void;
};

export const ScAssinaturaCard = ({
  provedor,
  estado,
  onEstadoMudou,
  onLoginIniciado,
}: ScAssinaturaCardProps) => {
  const [inicio, setInicio] = useState<ScInicioDeLogin | null>(null);
  const [codigoColado, setCodigoColado] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState(false);

  const executar = async (acao: () => Promise<void>) => {
    setErro(null);
    setOcupado(true);
    try {
      await acao();
    } catch (falha) {
      setErro(mensagemDoErro(falha));
    } finally {
      setOcupado(false);
    }
  };

  const handleConectar = () =>
    executar(async () => {
      setInicio(await assinaturasApi.iniciarLogin(provedor));
      onLoginIniciado();
    });

  const handleCancelar = () =>
    executar(async () => {
      onEstadoMudou(await assinaturasApi.cancelarLogin(provedor));
      setInicio(null);
    });

  const handleDesconectar = () =>
    executar(async () => {
      onEstadoMudou(await assinaturasApi.desconectar(provedor));
      setInicio(null);
    });

  // O código colado vai direto ao CLI pelo serviço; aqui só vive no campo até o envio.
  const handleEnviarCodigo = () =>
    executar(async () => {
      const codigo = codigoColado.trim();
      setCodigoColado('');
      onEstadoMudou(await assinaturasApi.enviarCodigoDoClaude(codigo));
    });

  const aguardando = estado.estado === 'aguardando';
  const conectado = estado.estado === 'conectado';

  return (
    <Card.Root>
      <StyledBody>
        <StyledHeader>
          <StyledTitle>{ROTULOS[provedor]}</StyledTitle>
          <ScEstadoDaConexao estado={estado} />
        </StyledHeader>

        {aguardando && isDefined(inicio) && (
          <>
            <StyledRow>
              <StyledHint>
                {provedor === 'codex'
                  ? doNotTranslate(
                      'Abra o link, entre na sua conta e digite o código abaixo. A conexão conclui sozinha.',
                    )
                  : doNotTranslate(
                      'Abra o link, autorize o acesso e cole aqui o código que o site mostrar.',
                    )}
              </StyledHint>
            </StyledRow>
            <StyledRow>
              <IconExternalLink size={16} />
              <StyledLink href={inicio.url} target="_blank" rel="noreferrer">
                {inicio.url}
              </StyledLink>
              {isDefined(inicio.codigo) && (
                <StyledCode aria-label={doNotTranslate('Código de login')}>
                  {inicio.codigo}
                </StyledCode>
              )}
            </StyledRow>
            {provedor === 'claude' && (
              <StyledRow>
                <SettingsTextInput
                  instanceId="sc-conexoes-de-ia-codigo-claude"
                  label={doNotTranslate('Código de autorização')}
                  placeholder={doNotTranslate('Cole o código aqui')}
                  value={codigoColado}
                  onChange={setCodigoColado}
                  autoComplete="off"
                  fullWidth
                />
                <Button
                  variant="solid"
                  color="accent"
                  disabled={ocupado || codigoColado.trim() === ''}
                  onClick={handleEnviarCodigo}
                >
                  {doNotTranslate('Enviar código')}
                </Button>
              </StyledRow>
            )}
          </>
        )}

        <StyledRow>
          {aguardando ? (
            <Button
              variant="outline"
              disabled={ocupado}
              onClick={handleCancelar}
            >
              {doNotTranslate('Cancelar')}
            </Button>
          ) : conectado ? (
            <Button
              variant="outline"
              color="danger"
              disabled={ocupado}
              onClick={handleDesconectar}
            >
              {doNotTranslate('Desconectar')}
            </Button>
          ) : (
            <Button
              variant="solid"
              color="accent"
              startIcon={<IconPlug />}
              disabled={ocupado}
              onClick={handleConectar}
            >
              {doNotTranslate('Conectar')}
            </Button>
          )}
        </StyledRow>

        {isDefined(erro) && <StyledError role="alert">{erro}</StyledError>}
      </StyledBody>
    </Card.Root>
  );
};
