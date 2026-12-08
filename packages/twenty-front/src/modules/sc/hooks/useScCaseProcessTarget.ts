// sc: chat de caso (spec 062, T7) — resolve o PROCESSO-PAI de um registro de caso, para que prazo, pedido,
// peça e processo caiam na mesma conversa. A ligação é pelo texto do CNJ (`cnj` em prazo/peça, `caso` em
// pedido), a mesma que a Íris usa; sem processo achado, cai no próprio registro. Tarefa não tem campo de
// processo: fica no próprio registro (limite conhecido; a Íris resolve o processo da tarefa na conversa).
import { isDefined } from 'twenty-shared/utils';

import { useFindManyRecords } from '@/object-record/hooks/useFindManyRecords';
import { useFindOneRecord } from '@/object-record/hooks/useFindOneRecord';
import { type ObjectRecord } from '@/object-record/types/ObjectRecord';

const OBJECTS_WITH_CNJ_TEXT: Record<string, string> = {
  prazo: 'cnj',
  peca: 'cnj',
  pedido: 'caso',
};

// 20 dígitos -> forma canônica 0000000-00.0000.0.00.0000; qualquer outra coisa não é CNJ.
export const toCanonicalCnj = (raw: unknown): string | null => {
  const digits = typeof raw === 'string' ? raw.replace(/\D/g, '') : '';

  if (digits.length !== 20) {
    return null;
  }

  return `${digits.slice(0, 7)}-${digits.slice(7, 9)}.${digits.slice(9, 13)}.${digits.slice(13, 14)}.${digits.slice(14, 16)}.${digits.slice(16)}`;
};

export const useScCaseProcessTarget = ({
  objectNameSingular,
  objectRecordId,
}: {
  objectNameSingular: string;
  objectRecordId: string;
}) => {
  const cnjField = OBJECTS_WITH_CNJ_TEXT[objectNameSingular];
  const needsParent = isDefined(cnjField);

  const { record, loading: isRecordLoading } = useFindOneRecord<ObjectRecord>({
    objectNameSingular,
    objectRecordId,
    recordGqlFields: { id: true, ...(needsParent ? { [cnjField]: true } : {}) },
    skip: !needsParent,
  });

  const cnj = needsParent ? toCanonicalCnj(record?.[cnjField]) : null;

  const { records: processes, loading: isProcessLoading } =
    useFindManyRecords<ObjectRecord>({
      objectNameSingular: 'processo',
      skip: !isDefined(cnj),
      filter: { cnj: { eq: cnj ?? '' } },
      recordGqlFields: { id: true },
      limit: 1,
    });

  const isLoading = needsParent && (isRecordLoading || isProcessLoading);

  if (objectNameSingular === 'processo' || !needsParent) {
    return {
      isLoading: false,
      target: { objectNameSingular, recordId: objectRecordId },
    };
  }

  const process = processes[0];

  return {
    isLoading,
    target: isDefined(process)
      ? { objectNameSingular: 'processo', recordId: process.id }
      : { objectNameSingular, recordId: objectRecordId },
  };
};
