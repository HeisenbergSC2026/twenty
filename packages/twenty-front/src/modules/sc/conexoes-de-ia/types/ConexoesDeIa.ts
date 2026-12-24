// sc: formas da API `/assinaturas-api` (spec 076, contrato.md).
export type ScProvedorId = 'codex' | 'claude' | 'openrouter';

export type ScProvedorDeAssinatura = Exclude<ScProvedorId, 'openrouter'>;

export type ScEstadoConexao = {
  estado: 'desconectado' | 'aguardando' | 'conectado' | 'erro';
  detalhe: string;
  atualizado_em: string;
  chave_final?: string | null;
};

export type ScConexoes = Record<ScProvedorId, ScEstadoConexao>;

export type ScInicioDeLogin = {
  url: string;
  codigo?: string;
  expira_em: string;
};

export type ScProvedorDoCatalogo = {
  id: ScProvedorId;
  rotulo: string;
  modelos: string[];
  suporta?: string[];
};

export type ScFerramenta = {
  id: string;
  rotulo: string;
  descricao: string;
  agente: string;
  padrao: { provedor: ScProvedorId; modelo: string };
  exige: string[];
};

export type ScCatalogo = {
  ferramentas: ScFerramenta[];
  provedores: ScProvedorDoCatalogo[];
};

export type ScItemDeRoteamento = {
  ferramenta: string;
  provedor: ScProvedorId;
  modelo: string;
  padrao: boolean;
};
