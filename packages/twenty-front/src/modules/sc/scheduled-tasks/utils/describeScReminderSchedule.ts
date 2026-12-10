// sc: texto legível da agenda de um lembrete da Íris, sempre no horário de Brasília (UTC-3, sem horário de verão).
const TIME_ZONE = 'America/Sao_Paulo';

const partsOf = (date: Date) => {
  const parts = new Intl.DateTimeFormat('pt-BR', {
    timeZone: TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    weekday: 'long',
    hourCycle: 'h23',
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? '';

  return {
    day: get('day'),
    month: get('month'),
    year: get('year'),
    time: `${get('hour')}:${get('minute')}`,
    weekday: get('weekday'),
  };
};

export const describeScReminderSchedule = ({
  when,
  recurrence,
}: {
  when: string;
  recurrence: string;
}): string => {
  const date = new Date(when);

  if (Number.isNaN(date.getTime())) {
    return 'Horário indisponível';
  }

  const { day, month, year, time, weekday } = partsOf(date);

  switch (recurrence) {
    case '':
      return `${day}/${month}/${year} às ${time}`;
    case 'diario':
      return `Todos os dias às ${time}`;
    case 'semanal':
      return `Toda ${weekday} às ${time}`;
    case 'mensal':
      return `Todo dia ${Number(day)} às ${time}`;
    default:
      return `Recorrência "${recurrence}" · ${time}`;
  }
};
