import { describeScReminderSchedule } from '@/sc/scheduled-tasks/utils/describeScReminderSchedule';

describe('describeScReminderSchedule', () => {
  it('descreve lembrete pontual com data e hora de Brasília', () => {
    // 2026-12-10T23:37Z = 20:37 em Brasília (UTC-3)
    expect(
      describeScReminderSchedule({
        when: '2026-12-10T23:37:00.000Z',
        recurrence: '',
      }),
    ).toBe('10/12/2026 às 20:37');
  });

  it('descreve recorrência diária', () => {
    expect(
      describeScReminderSchedule({
        when: '2026-12-10T23:37:00.000Z',
        recurrence: 'diario',
      }),
    ).toBe('Todos os dias às 20:37');
  });

  it('descreve recorrência semanal com o dia da semana de Brasília', () => {
    // quinta-feira em Brasília
    expect(
      describeScReminderSchedule({
        when: '2026-12-10T23:37:00.000Z',
        recurrence: 'semanal',
      }),
    ).toBe('Toda quinta-feira às 20:37');
  });

  it('descreve recorrência mensal com o dia do mês de Brasília', () => {
    expect(
      describeScReminderSchedule({
        when: '2026-12-10T23:37:00.000Z',
        recurrence: 'mensal',
      }),
    ).toBe('Todo dia 10 às 20:37');
  });

  it('usa o dia de Brasília quando o UTC já virou o dia', () => {
    // 2026-12-11T02:30Z = 10/12 23:30 em Brasília
    expect(
      describeScReminderSchedule({
        when: '2026-12-11T02:30:00.000Z',
        recurrence: 'mensal',
      }),
    ).toBe('Todo dia 10 às 23:30');
  });

  it('não inventa descrição para recorrência desconhecida', () => {
    expect(
      describeScReminderSchedule({
        when: '2026-12-10T23:37:00.000Z',
        recurrence: 'quinzenal',
      }),
    ).toBe('Recorrência "quinzenal" · 20:37');
  });

  it('devolve texto neutro para data inválida', () => {
    expect(
      describeScReminderSchedule({ when: 'lixo', recurrence: '' }),
    ).toBe('Horário indisponível');
  });
});
