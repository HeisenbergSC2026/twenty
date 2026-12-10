import { type ScReminder } from '@/sc/scheduled-tasks/utils/sortScReminders';

// sc: registro cru do objeto `lembrete` (campos do esquema da casa) -> modelo da tela.
// Desligado = registro na lixeira (`deletedAt`), o mesmo efeito do "cancelar lembrete" da Íris.
export const toScReminder = (record: {
  id: string;
  texto?: string | null;
  quando?: string | null;
  recorrencia?: string | null;
  deletedAt?: string | null;
}): ScReminder => ({
  id: record.id,
  text: record.texto ?? '',
  when: record.quando ?? '',
  recurrence: record.recorrencia ?? '',
  isActive: record.deletedAt === null || record.deletedAt === undefined,
});
