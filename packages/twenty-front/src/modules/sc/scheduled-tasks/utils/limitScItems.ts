// sc: "Mostrar mais" — mostra no máximo 5 itens até a pessoa expandir.
export const SC_VISIBLE_ITEMS_LIMIT = 5;

export const limitScItems = <T>(items: T[], expanded: boolean): T[] =>
  expanded ? items : items.slice(0, SC_VISIBLE_ITEMS_LIMIT);
