import { isDefined } from 'twenty-shared/utils';

import {
  type ScCatalogo,
  type ScConexoes,
  type ScFerramenta,
  type ScProvedorId,
} from '@/sc/conexoes-de-ia/types/ConexoesDeIa';

// Provedores oferecidos a uma ferramenta: conectados e, quando o catálogo diz o que cada um suporta, que atendam
// tudo o que ela `exige`. O provedor em uso entra sempre, para o seletor mostrar o valor atual.
export const opcoesDeRoteamento = ({
  ferramenta,
  catalogo,
  conexoes,
  provedorAtual,
}: {
  ferramenta: ScFerramenta;
  catalogo: ScCatalogo;
  conexoes: ScConexoes;
  provedorAtual: ScProvedorId;
}) =>
  catalogo.provedores.filter((provedor) => {
    if (provedor.id === provedorAtual) {
      return true;
    }

    const conectado = conexoes[provedor.id]?.estado === 'conectado';
    const atende =
      !isDefined(provedor.suporta) ||
      ferramenta.exige.every((requisito) =>
        provedor.suporta?.includes(requisito),
      );

    return conectado && atende;
  });
