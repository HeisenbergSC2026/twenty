// sc: Conexões de IA (spec 076). Mesmo mecanismo do chat de caso: o `window._env_` do servidor 2.50.1 sai vazio,
// então a flag vale em tempo de build (`REACT_APP_IS_SC_CONEXOES_DE_IA_ENABLED=true` no `nx build twenty-front`).
export const isScConexoesDeIaEnabled = (): boolean =>
  import.meta.env.REACT_APP_IS_SC_CONEXOES_DE_IA_ENABLED === 'true' ||
  window._env_?.REACT_APP_IS_SC_CONEXOES_DE_IA_ENABLED === 'true';
