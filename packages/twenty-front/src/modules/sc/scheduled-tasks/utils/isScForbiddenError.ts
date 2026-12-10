// sc: a recusa de permissão se reconhece pelo CÓDIGO do erro GraphQL, nunca pelo texto da mensagem.
export const isScForbiddenError = (
  error: { graphQLErrors?: ReadonlyArray<{ extensions?: Record<string, unknown> }> } | null | undefined,
): boolean =>
  (error?.graphQLErrors ?? []).some(
    (graphQLError) =>
      graphQLError.extensions?.code === 'FORBIDDEN' ||
      graphQLError.extensions?.subCode === 'PERMISSION_DENIED',
  );
