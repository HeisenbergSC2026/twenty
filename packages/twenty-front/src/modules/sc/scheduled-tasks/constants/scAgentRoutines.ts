// sc: rotinas de relógio dos agentes, só leitura. O Twenty não conhece estes horários (vivem no compose e nos
// parâmetros do escritório), então a lista é fixa e versionada aqui. Se um horário mudar na casa, mude aqui também.
// Horários em Brasília (CLAUDE.md do ideal-train, tabela de agentes de relógio).
export type ScAgentRoutine = {
  id: string;
  name: string;
  description: string;
  time: string;
};

export const SC_AGENT_ROUTINES: ScAgentRoutine[] = [
  {
    id: 'monitor-prazos',
    name: 'Monitor de prazos',
    description: 'Busca publicações no DJEN e calcula os prazos',
    time: '05:00',
  },
  {
    id: 'revisa-prazos',
    name: 'Revisão de prazos',
    description: 'Relê o prazo nos autos e propõe ajuste',
    time: '01:00',
  },
  {
    id: 'resume-conversas',
    name: 'Resumo das conversas',
    description: 'Transforma as conversas do dia em memória',
    time: '03:00',
  },
  {
    id: 'baixa-autos',
    name: 'Download dos autos',
    description: 'Baixa os autos da fila por prazo',
    time: '23:00',
  },
];
