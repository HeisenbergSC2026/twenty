// sc: chat de caso (spec 062) — flag da funcionalidade.
// No servidor v2.50.1 o `window._env_` do HTML sai sempre `{}` (render-frontend-html.util.ts), então a flag
// precisa valer também em TEMPO DE BUILD: `REACT_APP_SC_CHAT_DE_CASO=true` no `nx build twenty-front`
// (o Vite expõe as variáveis com prefixo REACT_APP_). O `window._env_` continua aceito, para servidor que o preencha.
export const isScCaseChatEnabled = (): boolean =>
  import.meta.env.REACT_APP_SC_CHAT_DE_CASO === 'true' ||
  window._env_?.REACT_APP_SC_CHAT_DE_CASO === 'true';
