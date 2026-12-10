import { act, renderHook } from '@testing-library/react';

import { useScReminders } from '@/sc/scheduled-tasks/hooks/useScReminders';

const mockDeleteOneRecord = jest.fn();
const mockRestoreManyRecords = jest.fn();
const mockRefetch = jest.fn();
let mockFindResult: {
  records: Array<Record<string, unknown>>;
  loading: boolean;
  error?: unknown;
  refetch: jest.Mock;
};

jest.mock('@/object-record/hooks/useFindManyRecords', () => ({
  useFindManyRecords: () => mockFindResult,
}));
jest.mock('@/object-record/hooks/useDeleteOneRecord', () => ({
  useDeleteOneRecord: () => ({ deleteOneRecord: mockDeleteOneRecord }),
}));
jest.mock('@/object-record/hooks/useRestoreManyRecords', () => ({
  useRestoreManyRecords: () => ({ restoreManyRecords: mockRestoreManyRecords }),
}));

const makeRecord = (id: string, deletedAt: string | null) => ({
  id,
  texto: `Lembrete ${id}`,
  quando: '2099-01-10T12:00:00.000Z',
  recorrencia: 'diario',
  deletedAt,
});

describe('useScReminders', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockDeleteOneRecord.mockResolvedValue(undefined);
    mockRestoreManyRecords.mockResolvedValue(undefined);
    mockFindResult = {
      records: [makeRecord('a', null), makeRecord('b', '2099-01-01T00:00:00Z')],
      loading: false,
      refetch: mockRefetch,
    };
  });

  it('desligar manda o lembrete para a lixeira', async () => {
    const { result } = renderHook(() => useScReminders());

    await act(async () => {
      await result.current.setActive('a', false);
    });

    expect(mockDeleteOneRecord).toHaveBeenCalledWith('a');
    expect(mockRestoreManyRecords).not.toHaveBeenCalled();
    expect(result.current.failedId).toBeNull();
  });

  it('ligar restaura o lembrete', async () => {
    const { result } = renderHook(() => useScReminders());

    await act(async () => {
      await result.current.setActive('b', true);
    });

    expect(mockRestoreManyRecords).toHaveBeenCalledWith({ idsToRestore: ['b'] });
    expect(mockDeleteOneRecord).not.toHaveBeenCalled();
  });

  it('em falha marca a linha com erro e mantém a lista como o servidor devolveu', async () => {
    mockDeleteOneRecord.mockRejectedValue(new Error('falhou'));
    const { result } = renderHook(() => useScReminders());
    const before = result.current.reminders.map((r) => [r.id, r.isActive]);

    await act(async () => {
      await result.current.setActive('a', false);
    });

    expect(result.current.failedId).toBe('a');
    expect(result.current.pendingId).toBeNull();
    expect(result.current.reminders.map((r) => [r.id, r.isActive])).toEqual(
      before,
    );
  });

  it('uma nova tentativa limpa o erro anterior', async () => {
    mockDeleteOneRecord.mockRejectedValueOnce(new Error('falhou'));
    const { result } = renderHook(() => useScReminders());

    await act(async () => {
      await result.current.setActive('a', false);
    });
    expect(result.current.failedId).toBe('a');

    await act(async () => {
      await result.current.setActive('a', false);
    });
    expect(result.current.failedId).toBeNull();
  });

  it('erro de permissão na leitura aparece como isForbidden', () => {
    mockFindResult = {
      records: [],
      loading: false,
      error: { graphQLErrors: [{ extensions: { code: 'FORBIDDEN' } }] },
      refetch: mockRefetch,
    };

    const { result } = renderHook(() => useScReminders());

    expect(result.current.isForbidden).toBe(true);
    expect(result.current.loadError).not.toBeNull();
  });

  it('falha de infraestrutura na leitura não vira permissão negada', () => {
    mockFindResult = {
      records: [],
      loading: false,
      error: { graphQLErrors: [{ extensions: { code: 'INTERNAL_SERVER_ERROR' } }] },
      refetch: mockRefetch,
    };

    const { result } = renderHook(() => useScReminders());

    expect(result.current.isForbidden).toBe(false);
    expect(result.current.loadError).not.toBeNull();
  });
});
