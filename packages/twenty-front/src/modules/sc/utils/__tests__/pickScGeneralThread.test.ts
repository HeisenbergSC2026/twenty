import { pickScGeneralThread } from '@/sc/utils/pickScGeneralThread';

const thread = (
  id: string,
  lastActivityAt: string,
  workspaceMemberId = 'eu',
) => ({
  id,
  lastActivityAt,
  updatedAt: lastActivityAt,
  workspaceMemberId,
});

describe('pickScGeneralThread', () => {
  it('escolhe a conversa MAIS RECENTE da pessoa que não está ligada a registro', () => {
    const picked = pickScGeneralThread({
      threads: [
        thread('processo', '2026-12-09T20:00:00Z'),
        thread('geral-nova', '2026-12-09T10:00:00Z'),
        thread('geral-velha', '2026-12-01T10:00:00Z'),
      ],
      linkedThreadIds: new Set(['processo']),
      workspaceMemberId: 'eu',
    });

    expect(picked?.id).toBe('geral-nova');
  });

  it('ignora a conversa de outra pessoa', () => {
    const picked = pickScGeneralThread({
      threads: [
        thread('dela', '2026-12-09T20:00:00Z', 'outra'),
        thread('minha', '2026-12-01T10:00:00Z'),
      ],
      linkedThreadIds: new Set(),
      workspaceMemberId: 'eu',
    });

    expect(picked?.id).toBe('minha');
  });

  it('devolve null quando todas as conversas são de registro', () => {
    expect(
      pickScGeneralThread({
        threads: [thread('a', '2026-12-09T20:00:00Z')],
        linkedThreadIds: new Set(['a']),
        workspaceMemberId: 'eu',
      }),
    ).toBeNull();
  });

  it('devolve null sem conversas', () => {
    expect(
      pickScGeneralThread({
        threads: [],
        linkedThreadIds: new Set(),
        workspaceMemberId: 'eu',
      }),
    ).toBeNull();
  });
});
