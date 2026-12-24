import { i18n } from '@lingui/core';
import { isString } from '@sniptt/guards';
import { I18nProvider } from '@lingui/react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createStore, Provider } from 'jotai';

import { ScConexoesDeIa } from '@/sc/conexoes-de-ia/components/ScConexoesDeIa';
import {
  type ScConexoes,
  type ScEstadoConexao,
} from '@/sc/conexoes-de-ia/types/ConexoesDeIa';

const estado = (
  valor: ScEstadoConexao['estado'],
  extra: Partial<ScEstadoConexao> = {},
): ScEstadoConexao => ({
  estado: valor,
  detalhe: '',
  atualizado_em: '2026-12-24T12:00:00Z',
  ...extra,
});

const CATALOGO = {
  ferramentas: [
    {
      id: 'iris',
      rotulo: 'Íris',
      descricao: 'A assistente do escritório.',
      agente: 'iris',
      padrao: { provedor: 'openrouter', modelo: 'google/gemini-2.5-flash' },
      exige: ['ferramentas'],
    },
  ],
  provedores: [
    { id: 'codex', rotulo: 'Codex', modelos: ['gpt-5.3-codex'] },
    { id: 'claude', rotulo: 'Claude', modelos: [{ id: 'claude-sonnet-5' }] },
    {
      id: 'openrouter',
      rotulo: 'OpenRouter',
      modelos: ['google/gemini-2.5-flash'],
    },
  ],
};

type Chamada = { method: string; caminho: string; corpo?: unknown };

const simularApi = (
  rotas: Record<
    string,
    (corpo?: unknown) => { status?: number; json: unknown }
  >,
) => {
  const chamadas: Chamada[] = [];

  global.fetch = jest.fn(async (url: string, init?: RequestInit) => {
    const method = init?.method ?? 'GET';
    const caminho = url.replace('/assinaturas-api', '');
    const corpo = isString(init?.body) ? JSON.parse(init.body) : undefined;
    chamadas.push({ method, caminho, corpo });
    const resposta = rotas[`${method} ${caminho}`]?.(corpo) ?? {
      status: 404,
      json: {},
    };
    const status = resposta.status ?? 200;

    return {
      ok: status < 400,
      status,
      text: async () => JSON.stringify(resposta.json),
    } as Response;
  }) as unknown as typeof fetch;

  return chamadas;
};

const conexoesIniciais = (parciais: Partial<ScConexoes> = {}): ScConexoes => ({
  codex: estado('desconectado'),
  claude: estado('desconectado'),
  openrouter: estado('desconectado'),
  ...parciais,
});

const renderizar = () =>
  render(<ScConexoesDeIa />, {
    wrapper: ({ children }) => (
      <I18nProvider i18n={i18n}>
        <Provider store={createStore()}>{children}</Provider>
      </I18nProvider>
    ),
  });

describe('ScConexoesDeIa', () => {
  it('avisa em português quando a rota devolve a página do Twenty', async () => {
    global.fetch = jest.fn(async () => ({
      ok: true,
      status: 200,
      text: async () => '<!doctype html><html></html>',
    })) as unknown as typeof fetch;

    renderizar();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O serviço de conexões de IA não está disponível.',
    );
  });

  it('conecta o Codex mostrando link e código, e acompanha até concluir', async () => {
    const user = userEvent.setup();
    let conexoes = conexoesIniciais();
    const chamadas = simularApi({
      'GET /catalogo': () => ({ json: CATALOGO }),
      'GET /conexoes': () => ({ json: conexoes }),
      'GET /roteamento': () => ({ json: { itens: [] } }),
      'POST /conexoes/codex/iniciar': () => {
        conexoes = conexoesIniciais({ codex: estado('aguardando') });
        return {
          json: {
            url: 'https://auth.openai.com/codex/device',
            codigo: 'ABCD-1234',
            expira_em: '2026-12-24T12:15:00Z',
          },
        };
      },
    });

    renderizar();

    const cartao = (await screen.findByText('Codex (assinatura do ChatGPT)'))
      .parentElement?.parentElement as HTMLElement;
    await user.click(within(cartao).getByRole('button', { name: 'Conectar' }));

    expect(
      await within(cartao).findByRole('link', {
        name: 'https://auth.openai.com/codex/device',
      }),
    ).toBeInTheDocument();
    expect(within(cartao).getByLabelText('Código de login')).toHaveTextContent(
      'ABCD-1234',
    );
    expect(
      within(cartao).queryByPlaceholderText('Cole o código aqui'),
    ).not.toBeInTheDocument();

    conexoes = conexoesIniciais({ codex: estado('conectado') });

    await waitFor(
      () =>
        expect(
          within(cartao).getByRole('button', { name: 'Desconectar' }),
        ).toBeInTheDocument(),
      { timeout: 5000 },
    );
    expect(
      chamadas.filter(({ caminho }) => caminho === '/conexoes').length,
    ).toBeGreaterThanOrEqual(3);
  }, 10000);

  it('no Claude, entrega o código colado e não o guarda no campo', async () => {
    const user = userEvent.setup();
    let conexoes = conexoesIniciais();
    const chamadas = simularApi({
      'GET /catalogo': () => ({ json: CATALOGO }),
      'GET /conexoes': () => ({ json: conexoes }),
      'GET /roteamento': () => ({ json: { itens: [] } }),
      'POST /conexoes/claude/iniciar': () => {
        conexoes = conexoesIniciais({ claude: estado('aguardando') });
        return {
          json: {
            url: 'https://claude.ai/oauth/authorize?x=1',
            expira_em: '2026-12-24T12:15:00Z',
          },
        };
      },
      'POST /conexoes/claude/codigo': () => ({ json: estado('conectado') }),
    });

    renderizar();

    const cartao = (
      await screen.findByText('Claude Code (assinatura do Claude)')
    ).parentElement?.parentElement as HTMLElement;
    await user.click(within(cartao).getByRole('button', { name: 'Conectar' }));

    const campo =
      await within(cartao).findByPlaceholderText('Cole o código aqui');
    await user.type(campo, 'codigo-secreto');
    await user.click(
      within(cartao).getByRole('button', { name: 'Enviar código' }),
    );

    await within(cartao).findByRole('button', { name: 'Desconectar' });
    expect(chamadas).toContainEqual({
      method: 'POST',
      caminho: '/conexoes/claude/codigo',
      corpo: { codigo: 'codigo-secreto' },
    });
  });

  it('salva a chave do OpenRouter e mostra só o final dela', async () => {
    const user = userEvent.setup();
    const chamadas = simularApi({
      'GET /catalogo': () => ({ json: CATALOGO }),
      'GET /conexoes': () => ({ json: conexoesIniciais() }),
      'GET /roteamento': () => ({ json: { itens: [] } }),
      'PUT /conexoes/openrouter': () => ({
        json: estado('conectado', { chave_final: 'f00d' }),
      }),
    });

    renderizar();

    await user.type(
      await screen.findByPlaceholderText('sk-or-...'),
      'sk-or-v1-abcdef00d',
    );
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(await screen.findByPlaceholderText('••••••••f00d')).toHaveValue('');
    expect(screen.getByRole('button', { name: 'Remover' })).toBeInTheDocument();
    expect(chamadas).toContainEqual({
      method: 'PUT',
      caminho: '/conexoes/openrouter',
      corpo: { chave: 'sk-or-v1-abcdef00d' },
    });
  });

  it('oferece só provedor conectado, mostra o motivo do 422 e volta ao padrão pelo Limpar', async () => {
    const user = userEvent.setup();
    let itens = [
      {
        ferramenta: 'iris',
        provedor: 'openrouter',
        modelo: 'google/gemini-2.5-flash',
        padrao: false,
      },
    ];
    const chamadas = simularApi({
      'GET /catalogo': () => ({ json: CATALOGO }),
      'GET /conexoes': () => ({
        json: conexoesIniciais({ codex: estado('conectado') }),
      }),
      'GET /roteamento': () => ({ json: { itens } }),
      'PUT /roteamento/iris': () => ({
        status: 422,
        json: {
          erro: {
            tipo: 'nao_suportado',
            mensagem: 'O Codex não faz chamada de ferramentas.',
          },
        },
      }),
      'DELETE /roteamento/iris': () => {
        itens = [{ ...itens[0], padrao: true }];
        return { json: {} };
      },
    });

    renderizar();

    await user.click(
      await screen.findByText('OpenRouter', { selector: '*:not(h2):not(h3)' }),
    );
    const codex = await screen.findByRole('option', { name: 'Codex' });
    expect(
      screen.queryByRole('option', { name: 'Claude' }),
    ).not.toBeInTheDocument();
    await user.click(codex);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'O Codex não faz chamada de ferramentas.',
    );
    expect(chamadas).toContainEqual({
      method: 'PUT',
      caminho: '/roteamento/iris',
      corpo: { provedor: 'codex', modelo: 'gpt-5.3-codex' },
    });

    await user.click(screen.getByRole('button', { name: 'Limpar' }));

    expect(await screen.findByText('Padrão')).toBeInTheDocument();
    expect(chamadas).toContainEqual({
      method: 'DELETE',
      caminho: '/roteamento/iris',
      corpo: undefined,
    });
  });
});
