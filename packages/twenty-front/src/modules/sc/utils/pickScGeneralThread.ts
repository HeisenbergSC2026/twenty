// sc: chat principal (spec 064) — a conversa GERAL da pessoa é a mais recente dela que NÃO está ligada
// a um registro (`agentChatThreadTarget`). Função pura, para o chat principal não herdar a conversa de
// um processo (o estado de "conversa atual" é um só, compartilhado com o painel lateral).
type ScChatThreadLike = {
  id: string;
  lastActivityAt?: string | null;
  updatedAt: string;
  workspaceMemberId?: string | null;
};

const lastActivityMs = (thread: ScChatThreadLike): number =>
  new Date(thread.lastActivityAt ?? thread.updatedAt).getTime();

export const pickScGeneralThread = <T extends ScChatThreadLike>({
  threads,
  linkedThreadIds,
  workspaceMemberId,
}: {
  threads: T[];
  linkedThreadIds: ReadonlySet<string>;
  workspaceMemberId: string;
}): T | null => {
  const own = threads.filter(
    (thread) =>
      thread.workspaceMemberId === workspaceMemberId &&
      !linkedThreadIds.has(thread.id),
  );

  if (own.length === 0) {
    return null;
  }

  return own.reduce((latest, candidate) =>
    lastActivityMs(candidate) > lastActivityMs(latest) ? candidate : latest,
  );
};
