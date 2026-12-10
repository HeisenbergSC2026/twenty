import { styled } from '@linaria/react';
import { useState } from 'react';
import { IconAlertTriangle, IconClock } from 'twenty-ui/icon';
import { Switch } from 'twenty-ui/primitives/input';
import { themeCssVariables } from 'twenty-ui/theme';

import { SC_AGENT_ROUTINES } from '@/sc/scheduled-tasks/constants/scAgentRoutines';
import { useScReminders } from '@/sc/scheduled-tasks/hooks/useScReminders';
import { describeScReminderSchedule } from '@/sc/scheduled-tasks/utils/describeScReminderSchedule';
import {
  limitScItems,
  SC_VISIBLE_ITEMS_LIMIT,
} from '@/sc/scheduled-tasks/utils/limitScItems';
import { type ScReminder } from '@/sc/scheduled-tasks/utils/sortScReminders';
import { ConfirmationDialog } from '@/ui/layout/dialog/components/ConfirmationDialog';
import { useDialog } from '@/ui/layout/dialog/hooks/useDialog';

const DIALOG_ID = 'sc-confirmar-desligar-lembrete';
const LIST_ID = 'sc-lembretes-lista';

// sc: texto sempre em font.color.primary/secondary (o tertiary reprova 4,5:1 no tema claro); estado e erro
// nunca dependem só de cor.
const StyledSection = styled.section`
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[2]};
`;

const StyledHeading = styled.h2`
  color: ${themeCssVariables.font.color.primary};
  font-size: ${themeCssVariables.font.size.md};
  font-weight: ${themeCssVariables.font.weight.semiBold};
  margin: 0;
`;

const StyledHint = styled.p`
  color: ${themeCssVariables.font.color.secondary};
  font-size: ${themeCssVariables.font.size.sm};
  margin: 0;
`;

const StyledCard = styled.div`
  background: ${themeCssVariables.background.secondary};
  border: 1px solid ${themeCssVariables.border.color.medium};
  border-radius: ${themeCssVariables.border.radius.md};
  display: flex;
  flex-direction: column;
`;

const StyledRow = styled.div`
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  display: flex;
  flex-direction: column;
  padding: ${themeCssVariables.spacing[3]} ${themeCssVariables.spacing[4]};

  &:last-child {
    border-bottom: none;
  }
`;

const StyledRowMain = styled.div`
  align-items: center;
  display: flex;
  gap: ${themeCssVariables.spacing[3]};
  min-height: 44px;
`;

const StyledText = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
`;

const StyledTitle = styled.span<{ inactive?: boolean }>`
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  color: ${({ inactive }) =>
    inactive
      ? themeCssVariables.font.color.secondary
      : themeCssVariables.font.color.primary};
  display: -webkit-box;
  overflow: hidden;
  overflow-wrap: anywhere;
`;

const StyledSchedule = styled.span`
  color: ${themeCssVariables.font.color.secondary};
  font-size: ${themeCssVariables.font.size.sm};
`;

const StyledOffLabel = styled.span`
  color: ${themeCssVariables.font.color.primary};
  font-weight: ${themeCssVariables.font.weight.semiBold};
`;

// sc: estende a área de clique do Switch até 44 px sem tocar no componente do twenty-ui.
const StyledSwitchTarget = styled.span`
  align-items: center;
  display: inline-flex;
  min-height: 44px;
  min-width: 44px;
  justify-content: center;
`;

const StyledMessage = styled.div`
  color: ${themeCssVariables.font.color.secondary};
  padding: ${themeCssVariables.spacing[3]} ${themeCssVariables.spacing[4]};
`;

const StyledError = styled.div`
  align-items: flex-start;
  border-inline-start: 4px solid ${themeCssVariables.color.red};
  color: ${themeCssVariables.font.color.primary};
  display: flex;
  gap: ${themeCssVariables.spacing[2]};
  padding: ${themeCssVariables.spacing[2]} ${themeCssVariables.spacing[3]};
`;

const StyledTextButton = styled.button`
  background: none;
  border: none;
  color: ${themeCssVariables.font.color.secondary};
  cursor: pointer;
  min-height: 44px;
  padding: ${themeCssVariables.spacing[2]} ${themeCssVariables.spacing[4]};
  text-align: left;

  &:focus-visible {
    outline: 2px solid ${themeCssVariables.color.blue};
    outline-offset: 2px;
  }
`;

// sc: página "Tarefas agendadas" — lembretes da Íris (com liga/desliga) e rotinas dos agentes (só leitura).
export const ScScheduledTasksPage = () => {
  const {
    reminders,
    loading,
    loadError,
    isForbidden,
    refetch,
    failedId,
    pendingId,
    setActive,
  } = useScReminders();
  const [expanded, setExpanded] = useState(false);
  const [pending, setPending] = useState<ScReminder | null>(null);
  const { openDialog } = useDialog();

  return (
    <>
      <StyledSection>
        <StyledHeading>Lembretes da Íris (horário de Brasília)</StyledHeading>
        <StyledCard id={LIST_ID}>
          {loadError !== null ? (
            isForbidden ? (
              <StyledMessage role="status">
                Seu papel não permite ver os lembretes da Íris. Peça acesso a
                quem administra o quadro.
              </StyledMessage>
            ) : (
              <StyledMessage role="status">
                Não foi possível carregar os lembretes agora. Isso não quer
                dizer que não há lembretes.
                <StyledTextButton type="button" onClick={() => void refetch()}>
                  Tentar de novo
                </StyledTextButton>
              </StyledMessage>
            )
          ) : loading ? (
            <StyledMessage role="status">Carregando…</StyledMessage>
          ) : reminders.length === 0 ? (
            <StyledMessage>
              Nenhum lembrete agendado pela Íris até agora.
            </StyledMessage>
          ) : (
            limitScItems(reminders, expanded).map((reminder) => {
              const titleId = `sc-lembrete-${reminder.id}-titulo`;
              const scheduleId = `sc-lembrete-${reminder.id}-agenda`;

              return (
                <StyledRow key={reminder.id}>
                  <StyledRowMain>
                    <IconClock size={16} aria-hidden />
                    <StyledText>
                      <StyledTitle
                        id={titleId}
                        inactive={!reminder.isActive}
                        title={reminder.text}
                      >
                        {reminder.text}
                      </StyledTitle>
                      <StyledSchedule id={scheduleId}>
                        {!reminder.isActive && (
                          <StyledOffLabel>Desligado · </StyledOffLabel>
                        )}
                        {describeScReminderSchedule({
                          when: reminder.when,
                          recurrence: reminder.recurrence,
                        })}
                      </StyledSchedule>
                    </StyledText>
                    <StyledSwitchTarget>
                      <Switch
                        checked={reminder.isActive}
                        aria-labelledby={titleId}
                        aria-describedby={scheduleId}
                        aria-busy={pendingId === reminder.id}
                        onCheckedChange={(checked: boolean) => {
                          if (checked) {
                            void setActive(reminder.id, true);
                          } else {
                            setPending(reminder);
                            openDialog(DIALOG_ID);
                          }
                        }}
                        size="md"
                      />
                    </StyledSwitchTarget>
                  </StyledRowMain>
                  {failedId === reminder.id && (
                    <StyledError role="alert">
                      <IconAlertTriangle size={16} aria-hidden />
                      Não foi possível confirmar a alteração deste lembrete.
                      Recarregue para ver o estado atual.
                    </StyledError>
                  )}
                </StyledRow>
              );
            })
          )}
          {reminders.length > SC_VISIBLE_ITEMS_LIMIT && (
            <StyledTextButton
              type="button"
              aria-expanded={expanded}
              aria-controls={LIST_ID}
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded
                ? 'Mostrar menos'
                : `Mostrar mais (${reminders.length - SC_VISIBLE_ITEMS_LIMIT})`}
            </StyledTextButton>
          )}
        </StyledCard>
      </StyledSection>

      <StyledSection>
        <StyledHeading>Rotinas dos agentes (horário de Brasília)</StyledHeading>
        <StyledHint>
          Somente leitura — os horários são da casa e mudam pela configuração
          dos agentes.
        </StyledHint>
        <StyledCard>
          {SC_AGENT_ROUTINES.map((routine) => (
            <StyledRow key={routine.id}>
              <StyledRowMain>
                <IconClock size={16} aria-hidden />
                <StyledText>
                  <StyledTitle>{routine.name}</StyledTitle>
                  <StyledSchedule>
                    {`Todos os dias às ${routine.time} · ${routine.description}`}
                  </StyledSchedule>
                </StyledText>
              </StyledRowMain>
            </StyledRow>
          ))}
        </StyledCard>
      </StyledSection>

      <ConfirmationDialog
        dialogId={DIALOG_ID}
        title="Desligar este lembrete?"
        subtitle={`"${pending?.text ?? ''}" deixa de ser anunciado. Ele vai para a lixeira e pode ser religado por até 14 dias.`}
        confirmButtonText="Desligar"
        confirmButtonColor="danger"
        onConfirmClick={() => {
          if (pending !== null) {
            void setActive(pending.id, false);
          }
          setPending(null);
        }}
        onClose={() => setPending(null)}
      />
    </>
  );
};
