import { sortScReminders } from '@/sc/scheduled-tasks/utils/sortScReminders';

const reminder = (id: string, when: string, isActive = true) => ({
  id,
  text: id,
  when,
  recurrence: '',
  isActive,
});

describe('sortScReminders', () => {
  it('põe os ativos antes dos desligados, e cada grupo pela próxima ocorrência', () => {
    const sorted = sortScReminders([
      reminder('desligado-cedo', '2026-12-01T10:00:00Z', false),
      reminder('ativo-tarde', '2026-12-20T10:00:00Z'),
      reminder('ativo-cedo', '2026-12-11T10:00:00Z'),
      reminder('desligado-tarde', '2026-12-30T10:00:00Z', false),
    ]);

    expect(sorted.map((item) => item.id)).toEqual([
      'ativo-cedo',
      'ativo-tarde',
      'desligado-cedo',
      'desligado-tarde',
    ]);
  });

  it('lista vazia continua vazia e não altera a entrada', () => {
    const input: ReturnType<typeof reminder>[] = [];
    expect(sortScReminders(input)).toEqual([]);
  });

  it('data inválida vai para o fim do seu grupo', () => {
    const sorted = sortScReminders([
      reminder('torto', 'lixo'),
      reminder('bom', '2026-12-11T10:00:00Z'),
    ]);
    expect(sorted.map((item) => item.id)).toEqual(['bom', 'torto']);
  });
});
