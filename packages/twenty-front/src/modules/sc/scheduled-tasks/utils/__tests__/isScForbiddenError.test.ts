import { isScForbiddenError } from '@/sc/scheduled-tasks/utils/isScForbiddenError';

describe('isScForbiddenError', () => {
  it('reconhece FORBIDDEN pelo código', () => {
    expect(
      isScForbiddenError({ graphQLErrors: [{ extensions: { code: 'FORBIDDEN' } }] }),
    ).toBe(true);
  });

  it('reconhece PERMISSION_DENIED pelo subCode', () => {
    expect(
      isScForbiddenError({
        graphQLErrors: [{ extensions: { subCode: 'PERMISSION_DENIED' } }],
      }),
    ).toBe(true);
  });

  it('não confunde falha de infraestrutura com permissão, mesmo se a mensagem falar em permissão', () => {
    expect(
      isScForbiddenError({
        graphQLErrors: [
          { extensions: { code: 'INTERNAL_SERVER_ERROR', message: 'permission' } },
        ],
      }),
    ).toBe(false);
  });

  it('sem erro ou sem erros GraphQL (rede) não é permissão', () => {
    expect(isScForbiddenError(null)).toBe(false);
    expect(isScForbiddenError(undefined)).toBe(false);
    expect(isScForbiddenError({ graphQLErrors: [] })).toBe(false);
    expect(isScForbiddenError({})).toBe(false);
  });
});
