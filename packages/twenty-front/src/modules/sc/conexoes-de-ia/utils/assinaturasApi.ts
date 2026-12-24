import { isNonEmptyString, isString } from '@sniptt/guards';
import { doNotTranslate } from 'twenty-shared/i18n';
import { isDefined } from 'twenty-shared/utils';

import { ScAssinaturasApiError } from '@/sc/conexoes-de-ia/errors/ScAssinaturasApiError';
import {
  type ScCatalogo,
  type ScConexoes,
  type ScEstadoConexao,
  type ScInicioDeLogin,
  type ScItemDeRoteamento,
  type ScProvedorDeAssinatura,
  type ScProvedorId,
} from '@/sc/conexoes-de-ia/types/ConexoesDeIa';

// sc: a sessão do Twenty é cookie httpOnly; mesma origem, o navegador o leva ao serviço `assinaturas` pelo Caddy.
const BASE = '/assinaturas-api';

const MENSAGEM_POR_STATUS: Record<number, string> = {
  401: doNotTranslate('Sessão sem permissão de administrador.'),
  403: doNotTranslate('Sessão sem permissão de administrador.'),
  422: doNotTranslate('O provedor escolhido não atende esta ferramenta.'),
};

const lerMensagemDeErro = async (resposta: Response): Promise<string> => {
  const corpo: unknown = await resposta
    .text()
    .then((texto) => JSON.parse(texto))
    .catch(() => undefined);
  const erro =
    isDefined(corpo) && typeof corpo === 'object'
      ? (corpo as { erro?: { mensagem?: unknown } }).erro
      : undefined;

  if (isNonEmptyString(erro?.mensagem)) {
    return erro.mensagem;
  }

  return (
    MENSAGEM_POR_STATUS[resposta.status] ??
    doNotTranslate(`O serviço de conexões respondeu ${resposta.status}.`)
  );
};

const pedir = async <TResposta>(
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  caminho: string,
  corpo?: Record<string, string>,
): Promise<TResposta> => {
  const resposta = await fetch(`${BASE}${caminho}`, {
    method,
    credentials: 'same-origin',
    headers: isDefined(corpo) ? { 'Content-Type': 'application/json' } : {},
    body: isDefined(corpo) ? JSON.stringify(corpo) : undefined,
  });

  if (!resposta.ok) {
    throw new ScAssinaturasApiError(
      resposta.status,
      await lerMensagemDeErro(resposta),
    );
  }

  const texto = await resposta.text();

  if (texto === '') {
    return undefined as TResposta;
  }

  try {
    return JSON.parse(texto) as TResposta;
  } catch {
    // Sem a rota no proxy, o Twenty devolve o HTML da aplicação com 200.
    throw new ScAssinaturasApiError(
      resposta.status,
      doNotTranslate('O serviço de conexões de IA não está disponível.'),
    );
  }
};

type ModeloBruto = string | { id: string };

type CatalogoBruto = Omit<ScCatalogo, 'ferramentas' | 'provedores'> & {
  ferramentas: (Omit<ScCatalogo['ferramentas'][number], 'exige'> & {
    exige: string | string[];
  })[];
  provedores: (Omit<ScCatalogo['provedores'][number], 'modelos'> & {
    modelos: ModeloBruto[];
  })[];
};

// `exige` e `modelos` aceitam as duas formas que o contrato deixa abertas.
const normalizarCatalogo = (bruto: CatalogoBruto): ScCatalogo => ({
  ferramentas: bruto.ferramentas.map((ferramenta) => ({
    ...ferramenta,
    exige: isString(ferramenta.exige) ? [ferramenta.exige] : ferramenta.exige,
  })),
  provedores: bruto.provedores.map((provedor) => ({
    ...provedor,
    modelos: provedor.modelos.map((modelo) =>
      isString(modelo) ? modelo : modelo.id,
    ),
  })),
});

export const assinaturasApi = {
  lerCatalogo: async () =>
    normalizarCatalogo(await pedir<CatalogoBruto>('GET', '/catalogo')),
  lerConexoes: () => pedir<ScConexoes>('GET', '/conexoes'),
  iniciarLogin: (provedor: ScProvedorDeAssinatura) =>
    pedir<ScInicioDeLogin>('POST', `/conexoes/${provedor}/iniciar`),
  enviarCodigoDoClaude: (codigo: string) =>
    pedir<ScEstadoConexao>('POST', '/conexoes/claude/codigo', { codigo }),
  cancelarLogin: (provedor: ScProvedorId) =>
    pedir<ScEstadoConexao>('POST', `/conexoes/${provedor}/cancelar`),
  desconectar: (provedor: ScProvedorId) =>
    pedir<ScEstadoConexao>('POST', `/conexoes/${provedor}/desconectar`),
  salvarChaveDoOpenRouter: (chave: string) =>
    pedir<ScEstadoConexao>('PUT', '/conexoes/openrouter', { chave }),
  lerRoteamento: () =>
    pedir<{ itens: ScItemDeRoteamento[] }>('GET', '/roteamento'),
  salvarRoteamento: (
    ferramenta: string,
    provedor: ScProvedorId,
    modelo: string,
  ) =>
    pedir<ScItemDeRoteamento>(
      'PUT',
      `/roteamento/${encodeURIComponent(ferramenta)}`,
      { provedor, modelo },
    ),
  voltarAoPadrao: (ferramenta: string) =>
    pedir<unknown>('DELETE', `/roteamento/${encodeURIComponent(ferramenta)}`),
};

export const mensagemDoErro = (erro: unknown): string =>
  erro instanceof Error && isNonEmptyString(erro.message)
    ? erro.message
    : doNotTranslate('Não foi possível falar com o serviço de conexões.');
