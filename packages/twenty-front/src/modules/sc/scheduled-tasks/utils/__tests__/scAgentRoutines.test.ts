import { SC_AGENT_ROUTINES } from '@/sc/scheduled-tasks/constants/scAgentRoutines';

describe('SC_AGENT_ROUTINES', () => {
  it('tem identificador único e horário HH:MM válido em cada rotina', () => {
    const ids = SC_AGENT_ROUTINES.map((routine) => routine.id);
    expect(new Set(ids).size).toBe(ids.length);

    for (const routine of SC_AGENT_ROUTINES) {
      expect(routine.time).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
      expect(routine.name.length).toBeGreaterThan(0);
    }
  });
});
