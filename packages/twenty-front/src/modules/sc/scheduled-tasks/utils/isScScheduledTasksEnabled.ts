// sc: flag de BUILD da página "Tarefas agendadas" (mesmo motivo de `isScCaseChatEnabled`: o `window._env_`
// do servidor 2.50.1 sai vazio). Sem a flag, o Twenty se comporta como nas imagens sc anteriores.
export const isScScheduledTasksEnabled = (): boolean =>
  import.meta.env.REACT_APP_SC_TAREFAS_AGENDADAS === 'true' ||
  window._env_?.REACT_APP_SC_TAREFAS_AGENDADAS === 'true';
