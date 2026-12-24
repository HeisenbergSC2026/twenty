import { styled } from '@linaria/react';
import { useCallback, useEffect, useState } from 'react';
import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';
import { Section } from 'twenty-ui/components/layout';
import { themeCssVariables } from 'twenty-ui/theme';

import { ScAssinaturaCard } from '@/sc/conexoes-de-ia/components/ScAssinaturaCard';
import { ScModeloPorFerramentaTable } from '@/sc/conexoes-de-ia/components/ScModeloPorFerramentaTable';
import { ScOpenRouterCard } from '@/sc/conexoes-de-ia/components/ScOpenRouterCard';
import {
  type ScCatalogo,
  type ScConexoes,
  type ScEstadoConexao,
  type ScItemDeRoteamento,
  type ScProvedorId,
} from '@/sc/conexoes-de-ia/types/ConexoesDeIa';
import {
  assinaturasApi,
  mensagemDoErro,
} from '@/sc/conexoes-de-ia/utils/assinaturasApi';
import { SettingsSectionSkeletonLoader } from '@/settings/components/SettingsSectionSkeletonLoader';

const INTERVALO_DE_CONSULTA_MS = 3000;

const StyledCards = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[3]};
`;

const StyledError = styled.span`
  color: ${themeCssVariables.font.color.danger};
  font-size: ${themeCssVariables.font.size.sm};
`;

export const ScConexoesDeIa = () => {
  const [catalogo, setCatalogo] = useState<ScCatalogo | null>(null);
  const [conexoes, setConexoes] = useState<ScConexoes | null>(null);
  const [itens, setItens] = useState<ScItemDeRoteamento[]>([]);
  const [erroDeCarga, setErroDeCarga] = useState<string | null>(null);

  const recarregarRoteamento = useCallback(async () => {
    setItens((await assinaturasApi.lerRoteamento()).itens);
  }, []);

  const recarregarConexoes = useCallback(async () => {
    setConexoes(await assinaturasApi.lerConexoes());
  }, []);

  useEffect(() => {
    Promise.all([
      assinaturasApi.lerCatalogo().then(setCatalogo),
      recarregarConexoes(),
      recarregarRoteamento(),
    ]).catch((falha: unknown) => setErroDeCarga(mensagemDoErro(falha)));
  }, [recarregarConexoes, recarregarRoteamento]);

  const algumAguardando =
    conexoes?.codex.estado === 'aguardando' ||
    conexoes?.claude.estado === 'aguardando';

  // O Codex conclui sozinho no site da OpenAI; só a consulta periódica revela a mudança.
  useEffect(() => {
    if (!algumAguardando) {
      return;
    }

    const intervalo = setInterval(() => {
      recarregarConexoes().catch(() => undefined);
    }, INTERVALO_DE_CONSULTA_MS);

    return () => clearInterval(intervalo);
  }, [algumAguardando, recarregarConexoes]);

  const atualizarConexao =
    (provedor: ScProvedorId) => (estado: ScEstadoConexao) =>
      setConexoes((anteriores) =>
        isDefined(anteriores) ? { ...anteriores, [provedor]: estado } : null,
      );

  const handleLoginIniciado = () => {
    recarregarConexoes().catch(() => undefined);
  };

  const handleItemSalvo = (salvo: ScItemDeRoteamento) =>
    setItens((anteriores) => [
      ...anteriores.filter((item) => item.ferramenta !== salvo.ferramenta),
      salvo,
    ]);

  if (isDefined(erroDeCarga)) {
    return <StyledError role="alert">{erroDeCarga}</StyledError>;
  }

  if (!isDefined(catalogo) || !isDefined(conexoes)) {
    return <SettingsSectionSkeletonLoader />;
  }

  return (
    <>
      <Section.Root>
        <Section.Header
          title={doNotTranslate('Assinaturas')}
          description={doNotTranslate(
            'Entre com a sua assinatura do ChatGPT (Codex) ou do Claude pelo login oficial de cada um.',
          )}
        />
        <StyledCards>
          <ScAssinaturaCard
            provedor="codex"
            estado={conexoes.codex}
            onEstadoMudou={atualizarConexao('codex')}
            onLoginIniciado={handleLoginIniciado}
          />
          <ScAssinaturaCard
            provedor="claude"
            estado={conexoes.claude}
            onEstadoMudou={atualizarConexao('claude')}
            onLoginIniciado={handleLoginIniciado}
          />
        </StyledCards>
      </Section.Root>
      <Section.Root>
        <Section.Header
          title={doNotTranslate('OpenRouter')}
          description={doNotTranslate(
            'Opcional. A chave fica cifrada no servidor e nunca volta inteira para a tela.',
          )}
        />
        <ScOpenRouterCard
          estado={conexoes.openrouter}
          onEstadoMudou={atualizarConexao('openrouter')}
        />
      </Section.Root>
      <Section.Root>
        <Section.Header
          title={doNotTranslate('Modelo por ferramenta')}
          description={doNotTranslate(
            'Escolha o provedor e o modelo de cada ferramenta. Sem escolha, vale o padrão.',
          )}
        />
        <ScModeloPorFerramentaTable
          catalogo={catalogo}
          conexoes={conexoes}
          itens={itens}
          onItensMudaram={recarregarRoteamento}
          onItemSalvo={handleItemSalvo}
        />
      </Section.Root>
    </>
  );
};
