// sc: ativos primeiro, cada grupo pela próxima ocorrência; data inválida vai para o fim do grupo.
export type ScReminder = {
  id: string;
  text: string;
  when: string;
  recurrence: string;
  isActive: boolean;
};

const timeOf = (when: string): number => {
  const value = new Date(when).getTime();

  return Number.isNaN(value) ? Number.POSITIVE_INFINITY : value;
};

export const sortScReminders = (reminders: ScReminder[]): ScReminder[] =>
  [...reminders].sort((a, b) => {
    if (a.isActive !== b.isActive) {
      return a.isActive ? -1 : 1;
    }

    const timeA = timeOf(a.when);
    const timeB = timeOf(b.when);

    if (timeA === timeB) {
      return 0;
    }

    return timeA < timeB ? -1 : 1;
  });
