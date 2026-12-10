import { limitScItems } from '@/sc/scheduled-tasks/utils/limitScItems';

describe('limitScItems', () => {
  const items = [1, 2, 3, 4, 5, 6, 7];

  it('mostra só 5 itens enquanto não expandido', () => {
    expect(limitScItems(items, false)).toEqual([1, 2, 3, 4, 5]);
  });

  it('mostra todos quando expandido', () => {
    expect(limitScItems(items, true)).toEqual(items);
  });

  it('não corta lista curta', () => {
    expect(limitScItems([1, 2], false)).toEqual([1, 2]);
  });
});
