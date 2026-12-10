// sc: a recusa de permissão se reconhece pelo CÓDIGO do erro GraphQL, nunca pelo texto da mensagem.
// Aceita `unknown` porque o erro vem do Apollo como `ErrorLike`, sem `graphQLErrors` no tipo.
export const isScForbiddenError = (error: unknown): boolean => {
  if (typeof error !== 'object' || error === null) {
    return false;
  }

  const graphQLErrors = (error as { graphQLErrors?: unknown }).graphQLErrors;

  if (!Array.isArray(graphQLErrors)) {
    return false;
  }

  return graphQLErrors.some((graphQLError: unknown) => {
    if (typeof graphQLError !== 'object' || graphQLError === null) {
      return false;
    }

    const extensions = (graphQLError as { extensions?: Record<string, unknown> })
      .extensions;

    return (
      extensions?.code === 'FORBIDDEN' ||
      extensions?.subCode === 'PERMISSION_DENIED'
    );
  });
};
