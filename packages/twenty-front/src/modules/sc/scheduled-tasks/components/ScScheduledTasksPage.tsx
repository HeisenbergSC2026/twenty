import { styled } from '@linaria/react';
import { useState } from 'react';
import { Switch } from 'twenty-ui/primitives/input';
import { IconClock } from 'twenty-ui/icon';
import { themeCssVariables } from 'twenty-ui/theme';

import { SC_AGENT_ROUTINES } from '@/sc/scheduled-tasks/constants/scAgentRoutines';
import { useScReminders } from '@/sc/scheduled-tasks/hooks/useScReminders';
import { limitScItems } from '@/sc/scheduled-tasks/utils/limitScItems';
import { SC_VISIBLE_ITEMS_LIMIT } from '@/sc/scheduled-tasks/utils/limitScItems';
import { describeScReminderSchedule } from '@/sc/scheduled-tasks/utils/describeScReminderSchedule';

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

const StyledCard = styled.div`
  background: ${themeCssVariables.background.secondary};
  border: 1px solid ${themeCssVariables.border.color.medium};
  border-radius: ${themeCssVariables.border.radius.md};
  display: flex;
  flex-direction: column;
`;

const StyledRow = styled.div`
  align-items: center;
  border-bottom: 1px solid ${themeCssVariables.border.color.light};
  display: flex;
  gap: ${themeCssVariables.spacing[3]};
  padding: ${themeCssVariables.spacing[3]} ${themeCssVariables.spacing[4]};

  &:last-child {
    border-bottom: none;
  }
`;

const StyledText = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
`;

const StyledTitle = styled.span<{ inactive?: boolean }>`
  color: ${({ inactive }) =>
    inactive
      ? themeCssVariables.font.color.tertiary
      : themeCssVariables.font.color.primary};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const StyledSchedule = styled.span`
  color: ${themeCssVariables.font.color.tertiary};
  font-size: ${themeCssVariables.font.size.sm};
`;

const StyledMoreButton = styled.button`
  background: none;
  border: none;
  color: ${themeCssVariables.font.color.secondary};
  cursor: pointer;
  min-height: 44px;
  padding: ${themeCssVariables.spacing[2]} ${themeCssVariables.spacing[4]};
  text-align: left;

  &:focus-visible {
    outline: 2px solid ${themeCssVariables.color.blue};
    outline-offset: -2px;
  }
`;

const StyledMessage = styled.div<{ isError?: boolean }>`
  color: ${({ isError }) =>
    isError
      ? themeCssVariables.color.red
      : themeCssVariables.font.color.tertiary};
  padding: ${themeCssVariables.spacing[3]} ${themeCssVariables.spacing[4]};
`;

// sc: página "Tarefas agendadas" — lembretes da Íris (com liga/desliga) e rotinas dos agentes (só leitura).
export const ScScheduledTasksPage = () => {
  const { reminders, loading, loadError, toggleError, pendingId, setActive } =
    useScReminders();
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <StyledSection>
        <StyledHeading>Lembretes da Íris</StyledHeading>
        <StyledCard>
          {loadError !== null ? (
            <StyledMessage isError>
              Não foi possível carregar os lembretes (talvez você não tenha
              permissão para vê-los).
            </StyledMessage>
          ) : loading ? (
            <StyledMessage>Carregando…</StyledMessage>
          ) : reminders.length === 0 ? (
            <StyledMessage>
              Nenhum lembrete agendado pela Íris até agora.
            </StyledMessage>
          ) : (
            limitScItems(reminders, expanded).map((reminder) => (
              <StyledRow key={reminder.id}>
                <IconClock size={16} />
                <StyledText>
                  <StyledTitle inactive={!reminder.isActive}>
                    {reminder.text}
                  </StyledTitle>
                  <StyledSchedule>
                    {describeScReminderSchedule({
                      when: reminder.when,
                      recurrence: reminder.recurrence,
                    })}
                  </StyledSchedule>
                </StyledText>
                <Switch
                  checked={reminder.isActive}
                  disabled={pendingId === reminder.id}
                  onCheckedChange={(checked: boolean) => {
                    const verb = checked ? 'ligar' : 'desligar';
                    if (
                      window.confirm(
                        `Deseja ${verb} este lembrete?\n\n${reminder.text}`,
                      )
                    ) {
                      void setActive(reminder.id, checked);
                    }
                  }}
                  size="sm"
                />
              </StyledRow>
            ))
          )}
          {reminders.length > SC_VISIBLE_ITEMS_LIMIT && (
            <StyledMoreButton
              type="button"
              onClick={() => setExpanded((value) => !value)}
            >
              {expanded ? 'Mostrar menos' : 'Mostrar mais'}
            </StyledMoreButton>
          )}
          {toggleError !== null && (
            <StyledMessage isError>{toggleError}</StyledMessage>
          )}
        </StyledCard>
      </StyledSection>

      <StyledSection>
        <StyledHeading>Rotinas dos agentes (horário de Brasília)</StyledHeading>
        <StyledCard>
          {SC_AGENT_ROUTINES.map((routine) => (
            <StyledRow key={routine.id}>
              <IconClock size={16} />
              <StyledText>
                <StyledTitle>{routine.name}</StyledTitle>
                <StyledSchedule>
                  {`Todos os dias às ${routine.time} · ${routine.description}`}
                </StyledSchedule>
              </StyledText>
            </StyledRow>
          ))}
        </StyledCard>
      </StyledSection>
    </>
  );
};
