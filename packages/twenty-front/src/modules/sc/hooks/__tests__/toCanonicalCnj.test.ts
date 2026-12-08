import { toCanonicalCnj } from '@/sc/hooks/useScCaseProcessTarget';

describe('toCanonicalCnj', () => {
  it('normaliza 20 dígitos para a forma canônica', () => {
    expect(toCanonicalCnj('00000000020158260001')).toBe(
      '0000000-00.2015.8.26.0001',
    );
  });

  it('mantém a forma canônica', () => {
    expect(toCanonicalCnj('0000000-00.2015.8.26.0001')).toBe(
      '0000000-00.2015.8.26.0001',
    );
  });

  it.each(['', 'Carteira X · fechamento 2026-12', '123', null, undefined, 42])(
    'devolve null quando não é CNJ: %p',
    (raw) => {
      expect(toCanonicalCnj(raw)).toBeNull();
    },
  );
});
